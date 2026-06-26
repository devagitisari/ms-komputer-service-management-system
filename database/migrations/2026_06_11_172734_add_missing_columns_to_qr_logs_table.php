<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * Tambah kolom id_admin & status yang dipakai QrController@pickup
     * tapi belum ada di migration awal.
     */
    public function up(): void
    {
        Schema::table('qr_logs', function (Blueprint $table) {
            // Kolom id_admin mungkin sudah ada jika migration sebelumnya gagal di tengah
            if (!Schema::hasColumn('qr_logs', 'id_admin')) {
                $table->unsignedBigInteger('id_admin')->nullable()->after('id_service');
            }
            $table->foreign('id_admin')->references('id_admin')->on('admin')->nullOnDelete();

            // Status log: 'pickup', 'scan', dst.
            if (!Schema::hasColumn('qr_logs', 'status')) {
                $table->string('status')->nullable()->after('scan_time');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('qr_logs', function (Blueprint $table) {
            $table->dropForeign(['id_admin']);
            $table->dropColumn(['id_admin', 'status']);
        });
    }
};
