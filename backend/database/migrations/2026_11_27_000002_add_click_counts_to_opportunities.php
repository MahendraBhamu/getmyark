<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('opportunities', function (Blueprint $table) {
            $table->unsignedInteger('view_count')->default(0)->after('registered_count');
            $table->unsignedInteger('apply_click_count')->default(0)->after('view_count');
            $table->unsignedInteger('share_count')->default(0)->after('apply_click_count');
        });
    }

    public function down(): void
    {
        Schema::table('opportunities', function (Blueprint $table) {
            $table->dropColumn(['view_count', 'apply_click_count', 'share_count']);
        });
    }
};
