<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Update enum untuk menambahkan 'ditugaskan'
        DB::statement("ALTER TABLE service MODIFY COLUMN status ENUM('menunggu', 'disetujui', 'ditolak', 'ditugaskan', 'diproses', 'selesai', 'diambil') DEFAULT 'menunggu'");
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Kembalikan ke enum lama
        DB::statement("ALTER TABLE service MODIFY COLUMN status ENUM('menunggu', 'disetujui', 'ditolak', 'diproses', 'selesai', 'diambil') DEFAULT 'menunggu'");
    }
};
