<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Service;
use App\Models\User;
use App\Models\Device;
use App\Models\KategoriMaintenance;
use App\Models\Admin;
use App\Models\Technician;
use Carbon\Carbon;

class ServiceSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info('🔧 Seeding Services...');
        
        $users = User::all();
        $devices = Device::all();
        $kategoris = KategoriMaintenance::all();
        $admins = Admin::all();
        $technicians = Technician::all();

        if ($users->isEmpty() || $devices->isEmpty()) {
            $this->command->error('❌ Users or Devices not found. Please run UserSeeder and DeviceSeeder first.');
            return;
        }

        $now = Carbon::now();

        // Data service yang realistis dan beragam
        $serviceData = [
            // === LAPTOP SERVICES ===
            [
                'merek' => 'Asus',
                'tipe' => 'ROG Strix G15',
                'keluhan' => 'Laptop lemot dan sering hang saat gaming, perlu optimasi performa',
                'jenis_layanan' => 'service',
                'status' => 'selesai',
                'priority' => 'medium',
            ],
            [
                'merek' => 'HP',
                'tipe' => 'Pavilion 14',
                'keluhan' => 'Keyboard beberapa tombol tidak berfungsi, terutama huruf A, S, D',
                'jenis_layanan' => 'service',
                'status' => 'selesai',
                'priority' => 'high',
            ],
            [
                'merek' => 'Dell',
                'tipe' => 'Inspiron 15 3000',
                'keluhan' => 'Layar berkedip dan bergaris vertikal, kemungkinan LCD rusak',
                'jenis_layanan' => 'service',
                'status' => 'diambil',
                'priority' => 'high',
            ],
            [
                'merek' => 'Lenovo',
                'tipe' => 'ThinkPad X1 Carbon',
                'keluhan' => 'Laptop cepat panas dan fan berisik, thermal paste perlu diganti',
                'jenis_layanan' => 'service',
                'status' => 'selesai',
                'priority' => 'medium',
            ],
            [
                'merek' => 'MSI',
                'tipe' => 'GF63 Thin',
                'keluhan' => 'Laptop mati total tidak bisa dinyalakan, kemungkinan motherboard',
                'jenis_layanan' => 'service',
                'status' => 'diproses',
                'priority' => 'urgent',
            ],
            [
                'merek' => 'Acer',
                'tipe' => 'Aspire 5 A514',
                'keluhan' => 'Port charging rusak, tidak bisa charge baterai',
                'jenis_layanan' => 'service',
                'status' => 'selesai',
                'priority' => 'high',
            ],
            [
                'merek' => 'Apple',
                'tipe' => 'MacBook Pro M1',
                'keluhan' => 'Baterai kembung dan cepat habis, perlu penggantian baterai',
                'jenis_layanan' => 'service',
                'status' => 'diproses',
                'priority' => 'urgent',
            ],
            [
                'merek' => 'Asus',
                'tipe' => 'VivoBook 14',
                'keluhan' => 'Perlu upgrade RAM 8GB dan SSD 512GB untuk performa lebih baik',
                'jenis_layanan' => 'service',
                'status' => 'selesai',
                'priority' => 'low',
            ],
            [
                'merek' => 'HP',
                'tipe' => 'EliteBook 840',
                'keluhan' => 'Blue screen sering muncul saat bekerja, kemungkinan driver atau RAM',
                'jenis_layanan' => 'service',
                'status' => 'disetujui',
                'priority' => 'high',
            ],
            [
                'merek' => 'Dell',
                'tipe' => 'Latitude 7420',
                'keluhan' => 'Touchpad tidak responsif, cursor tidak bergerak',
                'jenis_layanan' => 'service',
                'status' => 'menunggu',
                'priority' => 'medium',
            ],
            [
                'merek' => 'Lenovo',
                'tipe' => 'IdeaPad Gaming 3',
                'keluhan' => 'Laptop restart sendiri saat gaming, overheating issue',
                'jenis_layanan' => 'service',
                'status' => 'diproses',
                'priority' => 'high',
            ],
            [
                'merek' => 'Asus',
                'tipe' => 'ZenBook 14',
                'keluhan' => 'Wifi tidak bisa connect, driver wireless bermasalah',
                'jenis_layanan' => 'service',
                'status' => 'menunggu',
                'priority' => 'medium',
            ],
            
            // === PC DESKTOP SERVICES ===
            [
                'merek' => 'Custom Build',
                'tipe' => 'Gaming PC i7',
                'keluhan' => 'PC tidak bisa booting, stuck di logo BIOS',
                'jenis_layanan' => 'service',
                'status' => 'diproses',
                'priority' => 'high',
            ],
            [
                'merek' => 'HP',
                'tipe' => 'Pavilion Desktop',
                'keluhan' => 'Suara berisik dari casing, kemungkinan fan rusak',
                'jenis_layanan' => 'service',
                'status' => 'selesai',
                'priority' => 'low',
            ],
            [
                'merek' => 'Dell',
                'tipe' => 'OptiPlex 7090',
                'keluhan' => 'Performa lambat, perlu cleaning dan optimasi sistem',
                'jenis_layanan' => 'service',
                'status' => 'selesai',
                'priority' => 'medium',
            ],
            
            // === MAINTENANCE SERVICES ===
            [
                'nama_instansi' => 'PT. Tech Solutions Indonesia',
                'alamat_instansi' => 'Jl. Sudirman No. 100, Senayan, Jakarta Selatan',
                'no_telp_instansi' => '021-12345678',
                'email_instansi' => 'it@techsolutions.co.id',
                'merek' => 'Various Brands',
                'tipe' => 'Office Computers (25 units)',
                'keluhan' => 'Maintenance rutin komputer kantor, cleaning dan update sistem',
                'jenis_layanan' => 'maintenance',
                'status' => 'selesai',
                'priority' => 'medium',
                'tanggal_maintenance' => $now->copy()->addDays(7),
            ],
            [
                'nama_instansi' => 'CV. Digital Media Creative',
                'alamat_instansi' => 'Jl. Thamrin No. 50, Menteng, Jakarta Pusat',
                'no_telp_instansi' => '021-87654321',
                'email_instansi' => 'admin@digitalmedia.co.id',
                'merek' => 'HP',
                'tipe' => 'ProDesk Series (15 units)',
                'keluhan' => 'Cleaning hardware dan update sistem operasi semua komputer',
                'jenis_layanan' => 'maintenance',
                'status' => 'disetujui',
                'priority' => 'low',
                'tanggal_maintenance' => $now->copy()->addDays(14),
            ],
            [
                'nama_instansi' => 'Sekolah Menengah Atas Negeri 1',
                'alamat_instansi' => 'Jl. Pendidikan No. 25, Cibubur, Jakarta Timur',
                'no_telp_instansi' => '021-11223344',
                'email_instansi' => 'lab.komputer@sman1.sch.id',
                'merek' => 'Lenovo',
                'tipe' => 'ThinkCentre Lab (40 units)',
                'keluhan' => 'Maintenance lab komputer sekolah, instalasi software pembelajaran',
                'jenis_layanan' => 'maintenance',
                'status' => 'diproses',
                'priority' => 'medium',
                'tanggal_maintenance' => $now->copy()->addDays(21),
            ],
            
            // === PRINTER SERVICES ===
            [
                'merek' => 'Canon',
                'tipe' => 'PIXMA G2010',
                'keluhan' => 'Printer tidak bisa print, tinta tidak keluar meski sudah diisi',
                'jenis_layanan' => 'service',
                'status' => 'selesai',
                'priority' => 'medium',
            ],
            [
                'merek' => 'Epson',
                'tipe' => 'L3210',
                'keluhan' => 'Print hasil bergaris dan warna tidak akurat',
                'jenis_layanan' => 'service',
                'status' => 'menunggu',
                'priority' => 'low',
            ],
            [
                'merek' => 'HP',
                'tipe' => 'LaserJet Pro M404n',
                'keluhan' => 'Paper jam terus menerus, roller perlu dibersihkan',
                'jenis_layanan' => 'service',
                'status' => 'disetujui',
                'priority' => 'medium',
            ],
            
            // === ADDITIONAL COMPLEX CASES ===
            [
                'merek' => 'Asus',
                'tipe' => 'TUF Gaming A15',
                'keluhan' => 'Laptop mati mendadak saat gaming, kemungkinan VGA overheating',
                'jenis_layanan' => 'service',
                'status' => 'ditolak',
                'priority' => 'high',
                'rejection_reason' => 'Kerusakan terlalu parah, biaya repair melebihi harga laptop baru',
            ],
            [
                'merek' => 'Dell',
                'tipe' => 'XPS 13',
                'keluhan' => 'Layar flickering dan ada dead pixel di pojok kanan atas',
                'jenis_layanan' => 'service',
                'status' => 'menunggu',
                'priority' => 'medium',
            ],
        ];

        foreach ($serviceData as $index => $data) {
            $user = $users->random();
            $device = $this->getDeviceByType($devices, $data);
            
            $service = Service::create([
                'id_user' => $data['jenis_layanan'] === 'service' ? $user->id_user : null,
                'kode_service' => 'SRV-' . str_pad($index + 1, 4, '0', STR_PAD_LEFT),
                'nama' => $data['nama_instansi'] ?? $user->nm_user,
                'email' => $data['email_instansi'] ?? $user->email_user,
                'no_telp' => $data['no_telp_instansi'] ?? $user->no_telp_user,
                'alamat' => $data['alamat_instansi'] ?? $user->almt_user,
                'jenis_layanan' => $data['jenis_layanan'],
                'id_kategori' => $data['jenis_layanan'] === 'maintenance' && $kategoris->isNotEmpty() 
                    ? $kategoris->random()->id_kategori 
                    : null,
                'id_device' => $device->id_device,
                'merek' => $data['merek'],
                'tipe' => $data['tipe'],
                'keluhan' => $data['keluhan'],
                'jumlah' => $data['jenis_layanan'] === 'maintenance' 
                    ? fake()->numberBetween(10, 50) 
                    : fake()->numberBetween(1, 3),
                'tanggal_kunjungan' => $data['tanggal_maintenance'] ?? fake()->dateTimeBetween('now', '+2 weeks'),
                'status' => $data['status'],
                'catatan' => $this->generateCatatan($data['status'], $data['rejection_reason'] ?? null),
                'pickup_token' => in_array($data['status'], ['selesai', 'diambil']) 
                    ? 'PICK' . str_pad($index + 1, 4, '0', STR_PAD_LEFT) 
                    : null,
                
                // Assign admin dan teknisi berdasarkan status
                'id_admin' => in_array($data['status'], ['disetujui', 'diproses', 'selesai', 'diambil', 'ditolak']) && $admins->isNotEmpty() 
                    ? $admins->random()->id_admin 
                    : null,
                'id_teknisi' => in_array($data['status'], ['diproses', 'selesai', 'diambil']) && $technicians->isNotEmpty() 
                    ? $technicians->random()->id_teknisi 
                    : null,
                
                // Timestamps berdasarkan status
                'approved_at' => in_array($data['status'], ['disetujui', 'diproses', 'selesai', 'diambil']) 
                    ? $now->copy()->subDays(rand(1, 10)) 
                    : null,
                'assigned_at' => in_array($data['status'], ['diproses', 'selesai', 'diambil']) 
                    ? $now->copy()->subDays(rand(1, 8)) 
                    : null,
                
                // Maintenance specific fields
                'nama_instansi' => $data['nama_instansi'] ?? null,
                'alamat_instansi' => $data['alamat_instansi'] ?? null,
                'no_telp_instansi' => $data['no_telp_instansi'] ?? null,
                'email_instansi' => $data['email_instansi'] ?? null,
                'tanggal_maintenance' => $data['tanggal_maintenance'] ?? null,
            ]);

            $this->command->info("🔧 Service created: {$service->kode_service} - {$service->merek} {$service->tipe} ({$service->status})");
        }

        $this->command->info('✅ Services seeded successfully');
    }

    private function getDeviceByType($devices, $data): object
    {
        $merek = strtolower($data['merek']);
        $tipe = strtolower($data['tipe']);
        
        // Determine device type based on brand and type
        if (str_contains($tipe, 'macbook') || str_contains($tipe, 'laptop') || 
            str_contains($tipe, 'notebook') || str_contains($tipe, 'thinkpad') ||
            str_contains($tipe, 'pavilion') || str_contains($tipe, 'inspiron') ||
            str_contains($tipe, 'vivobook') || str_contains($tipe, 'zenbook')) {
            return $devices->where('nama_device', 'Laptop')->first() ?? $devices->random();
        }
        
        if (str_contains($tipe, 'desktop') || str_contains($tipe, 'optiplex') ||
            str_contains($tipe, 'prodesk') || str_contains($tipe, 'thinkcentre') ||
            str_contains($merek, 'custom')) {
            return $devices->where('nama_device', 'Komputer')->first() ?? $devices->random();
        }
        
        if (str_contains($tipe, 'pixma') || str_contains($tipe, 'laserjet') ||
            str_contains($merek, 'canon') || str_contains($merek, 'epson')) {
            return $devices->where('nama_device', 'Printer')->first() ?? $devices->random();
        }
        
        // Default to laptop for most cases
        return $devices->where('nama_device', 'Laptop')->first() ?? $devices->random();
    }

    private function generateCatatan($status, $rejectionReason = null): ?string
    {
        return match($status) {
            'menunggu' => 'Menunggu persetujuan dari admin untuk proses lebih lanjut.',
            'disetujui' => 'Service telah disetujui dan menunggu assignment teknisi.',
            'ditolak' => $rejectionReason ?? 'Service ditolak karena tidak memenuhi kriteria atau biaya terlalu tinggi.',
            'diproses' => 'Sedang dalam proses perbaikan oleh teknisi.',
            'selesai' => 'Perbaikan telah selesai dan menunggu pengambilan customer.',
            'diambil' => 'Device telah diambil oleh customer. Service completed.',
            default => null
        };
    }
}
