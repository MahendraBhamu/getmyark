<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\OpportunityController;
use App\Http\Controllers\Api\ScraperController;
use App\Http\Controllers\Api\SubmissionController;
use Illuminate\Support\Facades\Route;

// Public Endpoints
Route::get('/opportunities', [OpportunityController::class, 'index']);
Route::post('/opportunities/{slug}/track', [OpportunityController::class, 'track'])
    ->middleware('throttle:60,1');
Route::post('/submissions', [SubmissionController::class, 'store']);

// Python Scraper Ingest & Catalog Sync (protected by X-Scraper-Token header)
Route::post('/scraper/ingest', [ScraperController::class, 'ingest']);
Route::post('/scraper/sync-catalog', [ScraperController::class, 'syncCatalog']);

// Admin Auth
Route::post('/admin/login', [AuthController::class, 'login']);

// Protected Admin Endpoints (Laravel Sanctum)
Route::middleware('auth:sanctum')->prefix('admin')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);

    // Opportunities CRUD
    Route::post('/opportunities', [OpportunityController::class, 'store']);
    Route::put('/opportunities/{slug}', [OpportunityController::class, 'update']);
    Route::delete('/opportunities/{slug}', [OpportunityController::class, 'destroy']);

    // Moderation Queue
    Route::get('/submissions', [SubmissionController::class, 'index']);
    Route::post('/submissions/{id}/approve', [SubmissionController::class, 'approve']);
    Route::post('/submissions/{id}/reject', [SubmissionController::class, 'reject']);

    // Scraper Run History & Logs
    Route::get('/scraper-runs', [ScraperController::class, 'runs']);
});
