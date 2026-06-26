<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Device;

class DeviceSeeder extends Seeder
{
    public function run(): void
    {
        $devices = [
            ['nama_device' => 'Laptop'],
            ['nama_device' => 'Printer'],
            ['nama_device' => 'Komputer'],
        ];

        foreach ($devices as $device) {
            Device::firstOrCreate($device);
        }
    }
}