<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Opportunity extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'eligible_grades' => 'array',
        'eligibility_summary' => 'array',
        'pipeline' => 'array',
        'intelligence_pack' => 'array',
        'tags' => 'array',
        'featured' => 'boolean',
        'is_verified' => 'boolean',
        'fee_amount' => 'integer',
        'registered_count' => 'integer',
        'view_count' => 'integer',
        'apply_click_count' => 'integer',
        'share_count' => 'integer',
    ];

    public function toFrontendArray(): array
    {
        return [
            'id' => $this->slug,
            'dbId' => $this->id,
            'title' => $this->title,
            'shortTitle' => $this->short_title,
            'category' => $this->category,
            'subCategory' => $this->sub_category,
            'organizer' => $this->organizer,
            'organizerType' => $this->organizer_type,
            'eligibleGrades' => $this->eligible_grades ?? [],
            'gradeRange' => $this->grade_range,
            'minAge' => $this->min_age,
            'maxAge' => $this->max_age,
            'eligibilitySummary' => $this->eligibility_summary ?? [],
            'registrationMode' => $this->registration_mode,
            'format' => $this->format,
            'location' => $this->location,
            'fee' => $this->fee,
            'feeAmount' => $this->fee_amount,
            'prize' => $this->prize,
            'prizeSummary' => $this->prize_summary,
            'deadline' => $this->deadline,
            'deadlineDate' => $this->deadline_date?->format('Y-m-d'),
            'eventDate' => $this->event_date,
            'pipeline' => $this->pipeline ?? [],
            'howToApply' => $this->how_to_apply,
            'officialUrl' => $this->official_url,
            'syllabusUrl' => $this->syllabus_url,
            'intelligencePack' => $this->intelligence_pack,
            'tags' => $this->tags ?? [],
            'featured' => $this->featured,
            'isVerified' => $this->is_verified,
            'registeredCount' => $this->registered_count,
            'viewCount' => $this->view_count,
            'applyClickCount' => $this->apply_click_count,
            'shareCount' => $this->share_count,
            'status' => $this->status,
        ];
    }
}
