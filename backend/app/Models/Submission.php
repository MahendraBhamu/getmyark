<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Submission extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'payload' => 'array',
        'reviewed_at' => 'datetime',
    ];
}
