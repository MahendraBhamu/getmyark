<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Opportunity;
use App\Models\ScraperRun;
use App\Models\Submission;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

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

    public function syncCatalog(Request $request): JsonResponse
    {
        $expected = (string) env('MYARK_SCRAPER_TOKEN', '');
        $provided = (string) $request->header('X-Scraper-Token', '');

        if ($expected === '' || !hash_equals($expected, $provided)) {
            return response()->json(['error' => 'Unauthorized scraper token'], 401);
        }

        $items = $request->input('opportunities', []);
        if (!is_array($items)) {
            return response()->json(['error' => 'Invalid opportunities payload'], 422);
        }

        $created = 0;
        $updated = 0;

        foreach ($items as $item) {
            if (empty($item['id']) || empty($item['title']) || empty($item['officialUrl'])) {
                continue;
            }

            $slug = (string) $item['id'];
            $grades = array_values(array_unique(array_map('intval', $item['eligibleGrades'] ?? [6, 7, 8, 9, 10, 11, 12])));
            sort($grades);
            $feeAmount = max(0, (int) ($item['feeAmount'] ?? 0));

            $deadlineDate = null;
            if (!empty($item['deadline'])) {
                try {
                    $deadlineDate = Carbon::parse((string) $item['deadline'])->format('Y-m-d');
                } catch (\Throwable) {
                    $deadlineDate = null;
                }
            }

            $attributes = [
                'title' => (string) $item['title'],
                'short_title' => $item['shortTitle'] ?? mb_substr((string) $item['title'], 0, 28),
                'category' => (string) ($item['category'] ?? 'tech_science'),
                'sub_category' => $item['subCategory'] ?? null,
                'organizer' => (string) ($item['organizer'] ?? 'Official Portal'),
                'organizer_type' => (string) ($item['organizerType'] ?? 'Government'),
                'eligible_grades' => $grades,
                'grade_range' => (string) ($item['gradeRange'] ?? ('Class ' . $grades[0] . ' - ' . end($grades))),
                'eligibility_summary' => $item['eligibilitySummary'] ?? [],
                'registration_mode' => $item['registrationMode'] ?? null,
                'format' => $item['format'] ?? null,
                'location' => $item['location'] ?? null,
                'fee' => (string) ($item['fee'] ?? ($feeAmount === 0 ? 'Free' : '₹' . $feeAmount)),
                'fee_amount' => $feeAmount,
                'prize' => $item['prize'] ?? null,
                'prize_summary' => $item['prizeSummary'] ?? null,
                'deadline' => $item['deadline'] ?? null,
                'deadline_date' => $deadlineDate,
                'event_date' => $item['eventDate'] ?? null,
                'pipeline' => $item['pipeline'] ?? [],
                'how_to_apply' => $item['howToApply'] ?? null,
                'official_url' => (string) $item['officialUrl'],
                'syllabus_url' => $item['syllabusUrl'] ?? null,
                'intelligence_pack' => $item['intelligencePack'] ?? null,
                'tags' => $item['tags'] ?? [],
                'featured' => (bool) ($item['featured'] ?? false),
                'is_verified' => array_key_exists('isVerified', $item) ? (bool) $item['isVerified'] : true,
                'status' => ($deadlineDate && Carbon::parse($deadlineDate)->lt(Carbon::today())) ? 'expired' : 'published',
            ];

            $existing = Opportunity::where('slug', $slug)->first();
            if (!$existing) {
                Opportunity::create(array_merge($attributes, [
                    'slug' => $slug,
                    'registered_count' => (int) ($item['registeredCount'] ?? 0),
                ]));
                $created++;
                continue;
            }

            $existing->fill($attributes);
            if ($existing->isDirty()) {
                $existing->save();
                $updated++;
            }
        }

        $expired = Opportunity::where('status', 'published')
            ->whereNotNull('deadline_date')
            ->where('deadline_date', '<', Carbon::today())
            ->update(['status' => 'expired']);

        return response()->json([
            'status' => 'ok',
            'created' => $created,
            'updated' => $updated,
            'expired' => $expired,
        ]);
    }

    public function runs(): JsonResponse
    {
        $runs = ScraperRun::orderByDesc('started_at')->limit(30)->get();
        return response()->json(['data' => $runs]);
    }
}
