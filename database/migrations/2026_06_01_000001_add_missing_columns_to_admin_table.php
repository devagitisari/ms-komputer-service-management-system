<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('admin', function (Blueprint $table) {
            $table->string('no_telp_admin')->nullable()->after('pw_admin');
            $table->text('almt_admin')->nullable()->after('no_telp_admin');
        });
    }

    public function down(): void
    {
        Schema::table('admin', function (Blueprint $table) {
            $table->dropColumn(['no_telp_admin', 'almt_admin']);
        });
    }
};
