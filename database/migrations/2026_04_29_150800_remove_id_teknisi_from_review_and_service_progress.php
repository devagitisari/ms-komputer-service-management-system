<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('review', function (Blueprint $table) {
            $table->dropForeign(['id_teknisi']);
            $table->dropColumn('id_teknisi');
        });

        Schema::table('service_progress', function (Blueprint $table) {
            $table->dropForeign(['id_teknisi']);
            $table->dropColumn('id_teknisi');
        });
    }

    public function down(): void
    {
        Schema::table('review', function (Blueprint $table) {
            $table->unsignedBigInteger('id_teknisi')->nullable()->after('id_user');
            $table->foreign('id_teknisi')->references('id_teknisi')->on('teknisi')->nullOnDelete();
        });

        Schema::table('service_progress', function (Blueprint $table) {
            $table->unsignedBigInteger('id_teknisi')->nullable()->after('deskripsi');
            $table->foreign('id_teknisi')->references('id_teknisi')->on('teknisi')->onDelete('cascade');
        });
    }
};
