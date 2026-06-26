<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Admin;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info('👨‍💼 Seeding Admins...');

        $admins = [
            [
                'nm_admin' => 'Super Admin',
                'email_admin' => 'admin@servicetech.com',
                'pw_admin' => Hash::make('admin123'),
            ],
            [
                'nm_admin' => 'Admin Operasional',
                'email_admin' => 'operasional@servicetech.com',
                'pw_admin' => Hash::make('admin123'),
            ],
            [
                'nm_admin' => 'Admin Customer Service',
                'email_admin' => 'cs@servicetech.com',
                'pw_admin' => Hash::make('admin123'),
            ],
        ];

        foreach ($admins as $adminData) {
            Admin::create($adminData);
        }

        $this->command->info('✅ Admins seeded successfully');
    }
}