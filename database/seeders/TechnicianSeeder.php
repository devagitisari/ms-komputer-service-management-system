<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Technician;
use Illuminate\Support\Facades\Hash;

class TechnicianSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info('🔧 Seeding Technicians...');

        $technicians = [
            [
                'nm_teknisi' => 'Agus Setiawan',
                'email_teknisi' => 'agus.setiawan@servicetech.com',
                'pw_teknisi' => Hash::make('tech123'),
                'no_telp_teknisi' => '087787186517',
                'spesialis_teknisi' => 'Laptop Repair, Hardware Troubleshooting',
            ],
            [
                'nm_teknisi' => 'Bambang Prasetyo',
                'email_teknisi' => 'bambang.prasetyo@servicetech.com',
                'pw_teknisi' => Hash::make('tech123'),
                'no_telp_teknisi' => '085715862860',
                'spesialis_teknisi' => 'PC Assembly, Gaming Setup',
            ],
            [
                'nm_teknisi' => 'Candra Wijaya',
                'email_teknisi' => 'candra.wijaya@servicetech.com',
                'pw_teknisi' => Hash::make('tech123'),
                'no_telp_teknisi' => '085694497094',
                'spesialis_teknisi' => 'Printer Repair, Network Setup',
            ],
            [
                'nm_teknisi' => 'Feri Saputro',
                'email_teknisi' => 'feri.saputro@servicetech.com',
                'pw_teknisi' => Hash::make('tech123'),
                'no_telp_teknisi' => '085230702100',
                'spesialis_teknisi' => 'MacBook Specialist, iOS Troubleshooting',
            ],
            [
                'nm_teknisi' => 'Eko Susanto',
                'email_teknisi' => 'eko.susanto@servicetech.com',
                'pw_teknisi' => Hash::make('tech123'),
                'no_telp_teknisi' => '081234567814',
                'spesialis_teknisi' => 'Data Recovery, SSD/HDD Repair',
            ],
        ];

        foreach ($technicians as $techData) {
            Technician::create($techData);
        }

        $this->command->info('✅ Technicians seeded successfully');
    }
}