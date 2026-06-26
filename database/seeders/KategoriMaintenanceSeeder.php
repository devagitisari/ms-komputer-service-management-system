<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\KategoriMaintenance;

class KategoriMaintenanceSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info('📋 Seeding Kategori Maintenance...');

        $categories = [
            [
                'nm_kategori' => 'Instalasi',
                'deskripsi' => 'Layanan instalasi perangkat dan sistem',
            ],
            [
                'nm_kategori' => 'Perbaikan',
                'deskripsi' => 'Layanan perbaikan perangkat yang mengalami kerusakan',
            ],
            [
                'nm_kategori' => 'Perawatan',
                'deskripsi' => 'Layanan maintenance dan perawatan berkala perangkat',
            ],
        ];

        foreach ($categories as $category) {
            KategoriMaintenance::create($category);
        }

        $this->command->info('✅ Kategori Maintenance seeded successfully');
    }
}