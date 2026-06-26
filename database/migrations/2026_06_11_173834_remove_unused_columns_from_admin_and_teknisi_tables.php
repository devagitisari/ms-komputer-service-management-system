<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Hapus kolom yang tidak dipakai di tabel admin & teknisi:
     * admin    : no_telp_admin, almt_admin
     * teknisi  : almt_teknisi, status, keahlian
     */
    public function up(): void
    {
        // ── Tabel admin ──────────────────────────────────────
        Schema::table('admin', function (Blueprint $table) {
            if (Schema::hasColumn('admin', 'no_telp_admin')) {
                $table->dropColumn('no_telp_admin');
            }
            if (Schema::hasColumn('admin', 'almt_admin')) {
                $table->dropColumn('almt_admin');
            }
        });

        // ── Tabel teknisi ─────────────────────────────────────
        Schema::table('teknisi', function (Blueprint $table) {
            if (Schema::hasColumn('teknisi', 'almt_teknisi')) {
                $table->dropColumn('almt_teknisi');
            }
            if (Schema::hasColumn('teknisi', 'status')) {
                $table->dropColumn('status');
            }
            if (Schema::hasColumn('teknisi', 'keahlian')) {
                $table->dropColumn('keahlian');
            }
        });
    }

    /**
     * Rollback — kembalikan kolom jika dibutuhkan.
     */
    public function down(): void
    {
        Schema::table('admin', function (Blueprint $table) {
            $table->string('no_telp_admin')->nullable()->after('pw_admin');
            $table->text('almt_admin')->nullable()->after('no_telp_admin');
        });

        Schema::table('teknisi', function (Blueprint $table) {
            $table->text('almt_teknisi')->nullable()->after('no_telp_teknisi');
            $table->string('keahlian')->nullable()->after('almt_teknisi');
            $table->enum('status', ['available', 'busy', 'offline'])->default('available')->after('keahlian');
        });
    }
};
