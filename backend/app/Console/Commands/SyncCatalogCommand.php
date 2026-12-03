<?php

namespace App\Console\Commands;

use App\Models\Opportunity;
use Illuminate\Console\Command;
use Illuminate\Support\Carbon;

class SyncCatalogCommand extends Command
{
    protected $signature = 'myark:sync-catalog
                            {--path= : Path to opportunities.json (defaults to ../src/data/opportunities.json)}
                            {--prune : Mark opportunities missing from JSON as expired}';

    protected $description = 'Create or update MySQL opportunities from opportunities.json without overwriting live analytics';

    public function handle(): int
    {
        $path = $this->option('path')
            ?: env('MYARK_CATALOG_PATH')
            ?: base_path('../src/data/opportunities.json');

        if (!is_file($path)) {
            $this->error("Catalog file not found: {$path}");
            return self::FAILURE;
        }

        $items = json_decode((string) file_get_contents($path), true);
        if (!is_array($items)) {
            $this->error('Invalid JSON in opportunities catalog.');
            return self::FAILURE;
        }

        $created = 0;
        $updated = 0;
        $unchanged = 0;
        $seenSlugs = [];

        foreach ($items as $item) {
            if (empty($item['id']) || empty($item['title']) || empty($item['officialUrl'])) {
                continue;
            }

            $slug = (string) $item['id'];
            $seenSlugs[] = $slug;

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

            $isExpired = $deadlineDate && Carbon::parse($deadlineDate)->lt(Carbon::today());
            $attributes = [
                'title' => (string) $item['title'],
                'short_title' => $item['shortTitle'] ?? mb_substr((string) $item['title'], 0, 28),
                'category' => (string) ($item['category'] ?? 'tech_science'),
                'sub_category' => $item['subCategory'] ?? null,
                'organizer' => (string) ($item['organizer'] ?? 'Official Portal'),
                'organizer_type' => (string) ($item['organizerType'] ?? 'Government'),
                'eligible_grades' => $grades,
                'grade_range' => (string) ($item['gradeRange'] ?? ('Class ' . $grades[0] . ' - ' . end($grades))),
                'min_age' => isset($item['minAge']) ? (int) $item['minAge'] : null,
                'max_age' => isset($item['maxAge']) ? (int) $item['maxAge'] : null,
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
                'status' => $isExpired ? 'expired' : 'published',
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
            } else {
                $unchanged++;
            }
        }

        if ($this->option('prune') && count($seenSlugs) > 0) {
            Opportunity::whereNotIn('slug', $seenSlugs)
                ->where('status', 'published')
                ->update(['status' => 'expired']);
        }

        $expiredCount = Opportunity::where('status', 'published')
            ->whereNotNull('deadline_date')
            ->where('deadline_date', '<', Carbon::today())
            ->update(['status' => 'expired']);

        $this->info("MySQL catalog sync complete: {$created} created, {$updated} updated, {$unchanged} unchanged, {$expiredCount} expired.");
        return self::SUCCESS;
    }
}
