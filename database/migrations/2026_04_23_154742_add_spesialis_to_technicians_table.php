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
        Schema::table('teknisi', function (Blueprint $table) {
            $table->string('spesialis_teknisi')->nullable()->after('pw_teknisi');
        });
    }

    public function down(): void
    {
        Schema::table('teknisi', function (Blueprint $table) {
            $table->dropColumn('spesialis_teknisi');
        });
    }
};
