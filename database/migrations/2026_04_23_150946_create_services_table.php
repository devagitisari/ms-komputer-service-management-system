<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up()
    {
        Schema::create('service', function (Blueprint $table) {
            $table->id('id_service');
            $table->unsignedBigInteger('id_user')->nullable();
            $table->foreign('id_user')->references('id_user')->on('user')->cascadeOnDelete();
            $table->string('kode_service')->nullable()->unique();
            
            // Customer info
            $table->string('nama');
            $table->string('email');
            $table->string('no_telp');
            $table->text('alamat');
            
            $table->enum('jenis_layanan', ['service', 'maintenance']);
            
            // Kategori maintenance (untuk jenis maintenance)
            $table->unsignedBigInteger('id_kategori')->nullable();
            $table->foreign('id_kategori')->references('id_kategori')->on('kategori_maintenance')->nullOnDelete();
            
            $table->unsignedBigInteger('id_device');
            $table->foreign('id_device')->references('id_device')->on('device');
            $table->string('merek');
            $table->string('tipe');
            $table->text('keluhan');
            $table->integer('jumlah')->default(1);
            $table->date('tanggal_kunjungan')->nullable();
            
            // Maintenance specific fields
            $table->string('nama_instansi')->nullable();
            $table->text('alamat_instansi')->nullable();
            $table->string('no_telp_instansi')->nullable();
            $table->string('email_instansi')->nullable();
            $table->date('tanggal_maintenance')->nullable();
            
            $table->enum('status', ['menunggu', 'disetujui', 'ditolak', 'diproses', 'selesai', 'diambil'])->default('menunggu');
            
            // Admin & Technician
            $table->unsignedBigInteger('id_admin')->nullable();
            $table->foreign('id_admin')->references('id_admin')->on('admin')->nullOnDelete();
            $table->unsignedBigInteger('id_teknisi')->nullable();
            $table->foreign('id_teknisi')->references('id_teknisi')->on('teknisi')->nullOnDelete();
            
            // Additional fields
            $table->text('catatan')->nullable();
            $table->string('pickup_token')->nullable();
            $table->timestamp('approved_at')->nullable();
            $table->timestamp('assigned_at')->nullable();
            
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('service');
    }
};
