<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Opportunity;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Str;

class OpportunityController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Opportunity::query()->where('status', 'published');

        if (!$request->boolean('include_expired')) {
            $query->where(function ($sub) {
                $sub->whereNull('deadline_date')
                    ->orWhere('deadline_date', '>=', Carbon::today());
            });
        }

        if ($cat = $request->query('category')) {
            if ($cat !== 'all') {
                $query->where('category', $cat);
            }
        }

        if ($grade = $request->query('grade')) {
            if ($grade !== 'all') {
                $query->whereJsonContains('eligible_grades', (int) $grade);
            }
        }

        if ($q = trim((string) $request->query('search', ''))) {
            $query->where(function ($sub) use ($q) {
                $sub->where('title', 'like', "%{$q}%")
                    ->orWhere('organizer', 'like', "%{$q}%");
            });
        }

        $items = $query->orderByDesc('featured')
            ->orderByDesc('registered_count')
            ->get()
            ->map(fn (Opportunity $opp) => $opp->toFrontendArray());

        return response()->json(['data' => $items]);
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'category' => 'required|string|max:64',
            'organizer' => 'required|string|max:255',
            'organizerType' => 'nullable|string|max:64',
            'eligibleGrades' => 'required|array|min:1',
            'feeAmount' => 'nullable|integer|min:0',
            'officialUrl' => 'required|url|max:500',
            'deadline' => 'nullable|string|max:150',
            'prize' => 'nullable|string',
            'format' => 'nullable|string|max:100',
            'featured' => 'nullable|boolean',
        ]);

        $grades = array_map('intval', $data['eligibleGrades']);
        sort($grades);
        $feeAmt = (int) ($data['feeAmount'] ?? 0);

        $opp = Opportunity::create([
            'slug' => Str::slug($data['title']) . '-' . Str::random(5),
            'title' => $data['title'],
            'short_title' => $request->input('shortTitle', Str::limit($data['title'], 28, '')),
            'category' => $data['category'],
            'organizer' => $data['organizer'],
            'organizer_type' => $data['organizerType'] ?? 'Government',
            'eligible_grades' => $grades,
            'grade_range' => 'Class ' . $grades[0] . ' - ' . end($grades),
            'fee' => $feeAmt === 0 ? 'Free' : '₹' . $feeAmt,
            'fee_amount' => $feeAmt,
            'official_url' => $data['officialUrl'],
            'deadline' => $data['deadline'] ?? 'Announced soon',
            'prize' => $data['prize'] ?? 'Certificates & Awards',
            'format' => $data['format'] ?? 'Online',
            'featured' => (bool) ($data['featured'] ?? false),
            'status' => 'published',
        ]);

        return response()->json(['data' => $opp->toFrontendArray()], 201);
    }

    public function update(Request $request, string $slug): JsonResponse
    {
        $opp = Opportunity::where('slug', $slug)->firstOrFail();
        $opp->update([
            'title' => $request->input('title', $opp->title),
            'category' => $request->input('category', $opp->category),
            'organizer' => $request->input('organizer', $opp->organizer),
            'organizer_type' => $request->input('organizerType', $opp->organizer_type),
            'deadline' => $request->input('deadline', $opp->deadline),
            'fee_amount' => (int) $request->input('feeAmount', $opp->fee_amount),
            'fee' => ((int) $request->input('feeAmount', $opp->fee_amount)) === 0 ? 'Free' : '₹' . $request->input('feeAmount'),
            'prize' => $request->input('prize', $opp->prize),
            'official_url' => $request->input('officialUrl', $opp->official_url),
            'featured' => $request->has('featured') ? (bool) $request->input('featured') : $opp->featured,
        ]);

        return response()->json(['data' => $opp->toFrontendArray()]);
    }

    public function destroy(string $slug): JsonResponse
    {
        Opportunity::where('slug', $slug)->delete();
        return response()->json(['deleted' => true]);
    }

    public function track(Request $request, string $slug): JsonResponse
    {
        $data = $request->validate([
            'type' => 'required|in:view,apply,share',
        ]);

        $columnMap = [
            'view' => 'view_count',
            'apply' => 'apply_click_count',
            'share' => 'share_count',
        ];

        $opp = Opportunity::where('slug', $slug)
            ->where('status', 'published')
            ->firstOrFail();

        $column = $columnMap[$data['type']];
        $opp->increment($column);

        return response()->json([
            'tracked' => true,
            'type' => $data['type'],
        ]);
    }
}
