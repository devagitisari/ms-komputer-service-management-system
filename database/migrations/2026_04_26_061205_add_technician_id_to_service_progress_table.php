<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('service_progress', function (Blueprint $table) {
            $table->unsignedBigInteger('id_teknisi')->nullable();
            $table->foreign('id_teknisi')->references('id_teknisi')->on('teknisi')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::table('service_progress', function (Blueprint $table) {
            if (Schema::hasColumn('service_progress', 'id_teknisi')) {
                $table->dropColumn('id_teknisi');
            }
        });
    }
};
