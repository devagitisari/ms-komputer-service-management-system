<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $this->command->info('🚀 Starting comprehensive seeding process...');
        
        $this->call([
            // 1. Master Data (Independent tables)
            OwnerSeeder::class,
            AdminSeeder::class,
            TechnicianSeeder::class,
            UserSeeder::class,
            DeviceSeeder::class,
            KategoriMaintenanceSeeder::class,
            
            // 2. Core Business Data (Dependent on master data)
            ServiceSeeder::class,
            ServiceProgressSeeder::class,
            
            // 3. Financial & Review Data (Dependent on services)
            PaymentSeeder::class,
            PaymentDetailSeeder::class,
            ReviewSeeder::class,
        ]);
        
        $this->command->info('✅ All seeders completed successfully!');
        $this->command->info('📊 Database populated with realistic interconnected data');
    }
}