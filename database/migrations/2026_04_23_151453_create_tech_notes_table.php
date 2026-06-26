<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tech_notes', function (Blueprint $table) {
            $table->id();

            $table->unsignedBigInteger('id_service');
            $table->foreign('id_service')->references('id_service')->on('service')->cascadeOnDelete();

            $table->unsignedBigInteger('id_teknisi');
            $table->foreign('id_teknisi')->references('id_teknisi')->on('teknisi')->cascadeOnDelete();

            $table->string('judul')->nullable();
            $table->string('kategori')->nullable();
            $table->text('solusi')->nullable();
            $table->text('catatan')->nullable();

            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tech_notes');
    }
};
