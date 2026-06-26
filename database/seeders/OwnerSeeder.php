<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Owner;
use Illuminate\Support\Facades\Hash;

class OwnerSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info('🏢 Seeding Owners...');

        $owners = [
            [
                'nm_owner' => 'Pak Mualif',
                'email_owner' => 'mualif@servicetech.com',
                'pw_owner' => Hash::make('password123'),
            ]
        ];

        foreach ($owners as $owner) {
            Owner::create($owner);
        }

        $this->command->info('✅ Owners seeded successfully');
    }
}