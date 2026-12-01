<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ScraperRun;
use App\Models\Submission;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ScraperController extends Controller
{
    public function ingest(Request $request): JsonResponse
    {
        $expected = (string) env('MYARK_SCRAPER_TOKEN', '');
        $provided = (string) $request->header('X-Scraper-Token', '');

        if ($expected === '' || !hash_equals($expected, $provided)) {
            return response()->json(['error' => 'Unauthorized scraper token'], 401);
        }

        $candidates = $request->input('candidates', []);
        $run = $request->input('run', []);
        $inserted = 0;

        foreach ($candidates as $item) {
            if (empty($item['id']) || empty($item['title']) || empty($item['officialUrl'])) {
                continue;
            }
            $exists = Submission::where('external_id', $item['id'])->exists();
            if ($exists) {
                continue;
            }

            Submission::create([
                'external_id' => $item['id'],
                'title' => $item['title'],
                'category' => $item['category'] ?? 'tech_science',
                'organizer' => $item['organizer'] ?? 'Official Portal',
                'organizer_type' => $item['organizerType'] ?? 'Government',
                'official_url' => $item['officialUrl'],
                'source_type' => 'scraper',
                'source_hub' => $item['sourceHub'] ?? null,
                'payload' => $item,
                'status' => 'pending',
            ]);
            $inserted++;
        }

        if (!empty($run['id'])) {
            ScraperRun::updateOrCreate(
                ['run_id' => $run['id']],
                [
                    'started_at' => $run['startedAt'] ?? now(),
                    'completed_at' => $run['completedAt'] ?? now(),
                    'duration_sec' => (int) ($run['durationSec'] ?? 0),
                    'status' => $run['status'] ?? 'success',
                    'trigger_source' => $run['trigger'] ?? 'GitHub Actions Cron',
                    'sources_checked' => (int) ($run['sourcesChecked'] ?? 0),
                    'found_count' => $inserted,
                    'updated_count' => (int) ($run['updatedCount'] ?? 0),
                    'broken_links_count' => (int) ($run['brokenLinksCount'] ?? 0),
                    'logs' => $run['logs'] ?? [],
                ]
            );
        }

        return response()->json(['inserted' => $inserted, 'status' => 'ok']);
    }

    public function runs(): JsonResponse
    {
        $runs = ScraperRun::orderByDesc('started_at')->limit(30)->get();
        return response()->json(['data' => $runs]);
    }
}
