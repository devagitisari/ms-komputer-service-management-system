<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('review', function (Blueprint $table) {
            $table->boolean('is_positive')->default(false)->after('komentar')->comment('Tandai positif');
            $table->boolean('is_negative')->default(false)->after('is_positive')->comment('Tandai negatif');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('review', function (Blueprint $table) {
            $table->dropColumn(['is_positive', 'is_negative']);
        });
    }
};
