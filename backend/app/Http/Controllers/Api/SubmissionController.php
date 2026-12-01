<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Opportunity;
use App\Models\Submission;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class SubmissionController extends Controller
{
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'category' => 'required|string|max:64',
            'organizer' => 'required|string|max:255',
            'officialUrl' => 'required|url|max:500',
        ]);

        $sub = Submission::create([
            'external_id' => $request->input('id', 'community-' . Str::uuid()),
            'title' => $data['title'],
            'category' => $data['category'],
            'organizer' => $data['organizer'],
            'organizer_type' => $request->input('organizerType', 'Private/Foundation'),
            'official_url' => $data['officialUrl'],
            'source_type' => 'community',
            'payload' => $request->all(),
            'status' => 'pending',
        ]);

        return response()->json(['data' => $sub], 201);
    }

    public function index(): JsonResponse
    {
        $items = Submission::where('status', 'pending')
            ->orderByDesc('created_at')
            ->get();

        return response()->json(['data' => $items]);
    }

    public function approve(int $id, Request $request): JsonResponse
    {
        $sub = Submission::findOrFail($id);
        $payload = $sub->payload ?? [];

        $opp = DB::transaction(function () use ($sub, $payload, $request) {
            $grades = $payload['eligibleGrades'] ?? [6, 7, 8, 9, 10, 11, 12];
            $feeAmt = (int) ($payload['feeAmount'] ?? 0);

            $opp = Opportunity::create([
                'slug' => Str::slug($sub->title) . '-' . Str::random(5),
                'title' => $sub->title,
                'short_title' => $payload['shortTitle'] ?? Str::limit($sub->title, 28, ''),
                'category' => $sub->category,
                'organizer' => $sub->organizer,
                'organizer_type' => $sub->organizer_type,
                'eligible_grades' => $grades,
                'grade_range' => $payload['gradeRange'] ?? ('Class ' . $grades[0] . ' - ' . end($grades)),
                'eligibility_summary' => $payload['eligibilitySummary'] ?? ['Verified by MyArk Moderation'],
                'format' => $payload['format'] ?? 'Online',
                'fee' => $feeAmt === 0 ? 'Free' : '₹' . $feeAmt,
                'fee_amount' => $feeAmt,
                'prize' => $payload['prize'] ?? 'Certificates & Awards',
                'prize_summary' => $payload['prizeSummary'] ?? null,
                'deadline' => $payload['deadline'] ?? 'Check Official Portal',
                'pipeline' => $payload['pipeline'] ?? [],
                'how_to_apply' => $payload['howToApply'] ?? null,
                'official_url' => $sub->official_url,
                'is_verified' => true,
                'status' => 'published',
            ]);

            $sub->update([
                'status' => 'approved',
                'reviewed_by' => $request->user()?->id,
                'reviewed_at' => now(),
            ]);

            return $opp;
        });

        return response()->json(['data' => $opp->toFrontendArray()]);
    }

    public function reject(int $id, Request $request): JsonResponse
    {
        $sub = Submission::findOrFail($id);
        $sub->update([
            'status' => 'rejected',
            'reviewer_notes' => $request->input('reason'),
            'reviewed_by' => $request->user()?->id,
            'reviewed_at' => now(),
        ]);

        return response()->json(['rejected' => true]);
    }
}
