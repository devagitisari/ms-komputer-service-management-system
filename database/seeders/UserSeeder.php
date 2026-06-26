<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info('👥 Seeding Users...');

        $users = [
            [
                'nm_user' => 'Ahmad Rizki',
                'email_user' => 'ahmad.rizki@gmail.com',
                'pw_user' => Hash::make('password123'),
                'no_telp_user' => '081234567890',
                'almt_user' => 'Jl. Merdeka No. 123, Jakarta Pusat',
                'email_verified_at' => now(),
            ],
            [
                'nm_user' => 'Siti Nurhaliza',
                'email_user' => 'siti.nurhaliza@gmail.com',
                'pw_user' => Hash::make('password123'),
                'no_telp_user' => '081234567891',
                'almt_user' => 'Jl. Sudirman No. 456, Jakarta Selatan',
                'email_verified_at' => now(),
            ],
            [
                'nm_user' => 'Budi Santoso',
                'email_user' => 'budi.santoso@gmail.com',
                'pw_user' => Hash::make('password123'),
                'no_telp_user' => '081234567892',
                'almt_user' => 'Jl. Thamrin No. 789, Jakarta Pusat',
                'email_verified_at' => now(),
            ],
            [
                'nm_user' => 'Dewi Lestari',
                'email_user' => 'dewi.lestari@gmail.com',
                'pw_user' => Hash::make('password123'),
                'no_telp_user' => '081234567893',
                'almt_user' => 'Jl. Gatot Subroto No. 321, Jakarta Selatan',
                'email_verified_at' => now(),
            ],
            [
                'nm_user' => 'Eko Prasetyo',
                'email_user' => 'eko.prasetyo@gmail.com',
                'pw_user' => Hash::make('password123'),
                'no_telp_user' => '081234567894',
                'almt_user' => 'Jl. Kuningan No. 654, Jakarta Selatan',
                'email_verified_at' => now(),
            ],
            [
                'nm_user' => 'Fitri Handayani',
                'email_user' => 'fitri.handayani@gmail.com',
                'pw_user' => Hash::make('password123'),
                'no_telp_user' => '081234567895',
                'almt_user' => 'Jl. Kemang No. 987, Jakarta Selatan',
                'email_verified_at' => now(),
            ],
            [
                'nm_user' => 'Hendra Wijaya',
                'email_user' => 'hendra.wijaya@gmail.com',
                'pw_user' => Hash::make('password123'),
                'no_telp_user' => '081234567896',
                'almt_user' => 'Jl. Menteng No. 147, Jakarta Pusat',
                'email_verified_at' => now(),
            ],
            [
                'nm_user' => 'Indira Sari',
                'email_user' => 'indira.sari@gmail.com',
                'pw_user' => Hash::make('password123'),
                'no_telp_user' => '081234567897',
                'almt_user' => 'Jl. Cikini No. 258, Jakarta Pusat',
                'email_verified_at' => now(),
            ],
            [
                'nm_user' => 'Joko Susilo',
                'email_user' => 'joko.susilo@gmail.com',
                'pw_user' => Hash::make('password123'),
                'no_telp_user' => '081234567898',
                'almt_user' => 'Jl. Tebet No. 369, Jakarta Selatan',
                'email_verified_at' => now(),
            ],
            [
                'nm_user' => 'Kartika Putri',
                'email_user' => 'kartika.putri@gmail.com',
                'pw_user' => Hash::make('password123'),
                'no_telp_user' => '081234567899',
                'almt_user' => 'Jl. Pancoran No. 741, Jakarta Selatan',
                'email_verified_at' => now(),
            ],
        ];

        foreach ($users as $userData) {
            User::create($userData);
        }

        $this->command->info('✅ Users seeded successfully');
    }
}