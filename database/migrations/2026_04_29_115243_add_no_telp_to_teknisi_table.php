<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('teknisi', function (Blueprint $table) {
            $table->string('no_telp_teknisi')->nullable()->after('spesialis_teknisi');
        });
    }

    public function down(): void
    {
        Schema::table('teknisi', function (Blueprint $table) {
            $table->dropColumn('no_telp_teknisi');
        });
    }
};
