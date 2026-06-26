<?php

namespace Database\Seeders;

use App\Models\ServiceProgress;
use App\Models\Service;
use Illuminate\Database\Seeder;

class ServiceProgressSeeder extends Seeder
{
    public function run(): void
    {
        // Ambil semua service yang sedang diproses atau sudah selesai
        $services = Service::whereIn('status', ['diproses', 'selesai', 'diambil'])->get();

        foreach ($services as $service) {
            // Progress awal - service dimulai
            ServiceProgress::create([
                'id_service' => $service->id_service,
                'status' => 'Mulai Pengerjaan',
                'catatan' => 'Teknisi mulai mengerjakan service untuk ' . $service->merek . ' ' . $service->tipe,
                'created_at' => fake()->dateTimeBetween($service->created_at, 'now'),
            ]);

            // Progress tengah - diagnosa
            ServiceProgress::create([
                'id_service' => $service->id_service,
                'status' => 'Diagnosa Selesai',
                'catatan' => fake()->randomElement([
                    'Masalah ditemukan pada komponen hardware',
                    'Perlu penggantian spare part',
                    'Software perlu diupdate',
                    'Cleaning dan maintenance rutin diperlukan'
                ]),
                'created_at' => fake()->dateTimeBetween($service->created_at, 'now'),
            ]);

            // Progress lanjutan jika service sudah selesai
            if (in_array($service->status, ['selesai', 'diambil'])) {
                ServiceProgress::create([
                    'id_service' => $service->id_service,
                    'status' => 'Perbaikan Selesai',
                    'catatan' => fake()->randomElement([
                        'Semua komponen telah diperbaiki dan berfungsi normal',
                        'Spare part telah diganti dan sistem berjalan lancar',
                        'Software telah diupdate dan dioptimasi',
                        'Maintenance selesai, perangkat siap digunakan'
                    ]),
                    'created_at' => fake()->dateTimeBetween($service->created_at, 'now'),
                ]);

                // Progress final - quality check
                ServiceProgress::create([
                    'id_service' => $service->id_service,
                    'status' => 'Quality Check',
                    'catatan' => 'Perangkat telah melalui quality check dan siap untuk diambil customer',
                    'created_at' => fake()->dateTimeBetween($service->created_at, 'now'),
                ]);
            }
        }

        $this->command->info('ServiceProgress seeder berhasil dijalankan!');
    }
}