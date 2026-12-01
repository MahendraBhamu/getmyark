<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('opportunities', function (Blueprint $table) {
            $table->id();
            $table->string('slug', 120)->unique();
            $table->string('title');
            $table->string('short_title', 100)->nullable();
            $table->string('category', 64)->index();
            $table->string('sub_category', 120)->nullable();
            $table->string('organizer');
            $table->string('organizer_type', 64)->default('Government')->index();
            $table->json('eligible_grades');
            $table->string('grade_range', 64);
            $table->unsignedTinyInteger('min_age')->nullable();
            $table->unsignedTinyInteger('max_age')->nullable();
            $table->json('eligibility_summary')->nullable();
            $table->string('registration_mode', 100)->nullable();
            $table->string('format', 100)->nullable();
            $table->string('location', 150)->nullable();
            $table->string('fee', 64)->default('Free');
            $table->unsignedInteger('fee_amount')->default(0);
            $table->text('prize')->nullable();
            $table->text('prize_summary')->nullable();
            $table->string('deadline', 150)->nullable();
            $table->date('deadline_date')->nullable()->index();
            $table->string('event_date', 150)->nullable();
            $table->json('pipeline')->nullable();
            $table->text('how_to_apply')->nullable();
            $table->string('official_url', 500);
            $table->string('syllabus_url', 500)->nullable();
            $table->json('intelligence_pack')->nullable();
            $table->json('tags')->nullable();
            $table->boolean('featured')->default(false);
            $table->boolean('is_verified')->default(true);
            $table->unsignedInteger('registered_count')->default(0);
            $table->enum('status', ['draft', 'published', 'expired'])->default('published')->index();
            $table->timestamps();
        });

        Schema::create('submissions', function (Blueprint $table) {
            $table->id();
            $table->string('external_id', 120)->unique();
            $table->string('title');
            $table->string('category', 64);
            $table->string('organizer');
            $table->string('organizer_type', 64)->default('Private/Foundation');
            $table->string('official_url', 500);
            $table->enum('source_type', ['community', 'scraper'])->default('community');
            $table->string('source_hub', 100)->nullable();
            $table->json('payload');
            $table->enum('status', ['pending', 'approved', 'rejected'])->default('pending')->index();
            $table->text('reviewer_notes')->nullable();
            $table->unsignedBigInteger('reviewed_by')->nullable();
            $table->timestamp('reviewed_at')->nullable();
            $table->timestamps();
        });

        Schema::create('scraper_runs', function (Blueprint $table) {
            $table->id();
            $table->string('run_id', 80)->unique();
            $table->timestamp('started_at')->index();
            $table->timestamp('completed_at');
            $table->unsignedInteger('duration_sec')->default(0);
            $table->enum('status', ['success', 'warning', 'failed'])->default('success');
            $table->string('trigger_source', 100)->default('GitHub Actions Cron');
            $table->unsignedSmallInteger('sources_checked')->default(0);
            $table->unsignedInteger('found_count')->default(0);
            $table->unsignedInteger('updated_count')->default(0);
            $table->unsignedInteger('broken_links_count')->default(0);
            $table->json('findings')->nullable();
            $table->json('logs')->nullable();
            $table->timestamp('created_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('scraper_runs');
        Schema::dropIfExists('submissions');
        Schema::dropIfExists('opportunities');
    }
};
