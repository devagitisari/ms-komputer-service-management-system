<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('teknisi', function (Blueprint $table) {
            $table->text('almt_teknisi')->nullable()->after('no_telp_teknisi');
            $table->string('keahlian')->nullable()->after('almt_teknisi');
            $table->enum('status', ['available', 'busy', 'offline'])->default('available')->after('keahlian');
        });
    }

    public function down(): void
    {
        Schema::table('teknisi', function (Blueprint $table) {
            $table->dropColumn(['almt_teknisi', 'keahlian', 'status']);
        });
    }
};
