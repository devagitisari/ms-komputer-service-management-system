<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Payment;
use App\Models\Service;
use Carbon\Carbon;

class PaymentSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info('💳 Seeding Payments...');

        // Ambil service yang sudah selesai atau diambil untuk dibuat payment
        $completedServices = Service::whereIn('status', ['selesai', 'diambil', 'diproses'])->get();

        $paymentMethods = ['bank_transfer', 'credit_card', 'e_wallet', 'cash'];
        $paymentStatuses = ['paid', 'pending', 'expired', 'failed'];

        foreach ($completedServices as $service) {
            // Tentukan harga berdasarkan jenis layanan dan kompleksitas
            $basePrice = $this->calculateServicePrice($service);
            
            // Tentukan status payment berdasarkan status service
            $paymentStatus = $this->determinePaymentStatus($service->status);
            
            $payment = Payment::create([
                'id_service' => $service->id_service,
                'metode' => fake()->randomElement($paymentMethods),
                'total' => $basePrice,
                'status' => $paymentStatus,
                'snap_token' => $paymentStatus === 'paid' ? 'snap_' . uniqid() : null,
                'expired_at' => $paymentStatus === 'pending' ? Carbon::now()->addHours(24) : null,
                'paid_at' => $paymentStatus === 'paid' ? Carbon::now()->subDays(rand(1, 7)) : null,
            ]);

            $this->command->info("💰 Payment created for service {$service->kode_service}: Rp " . number_format($payment->total, 0, ',', '.'));
        }

        $this->command->info('✅ Payments seeded successfully');
    }

    private function calculateServicePrice($service): float
    {
        $basePrice = 150000; // Base price 150k

        // Adjust price based on device type
        $deviceMultiplier = match($service->device->nm_device ?? 'laptop') {
            'laptop' => 1.0,
            'pc' => 0.8,
            'printer' => 0.6,
            'server' => 2.0,
            default => 1.0
        };

        // Adjust price based on service complexity (keluhan)
        $complexityMultiplier = 1.0;
        $keluhan = strtolower($service->keluhan);
        
        if (str_contains($keluhan, 'mati total') || str_contains($keluhan, 'motherboard')) {
            $complexityMultiplier = 2.5;
        } elseif (str_contains($keluhan, 'layar') || str_contains($keluhan, 'keyboard')) {
            $complexityMultiplier = 1.8;
        } elseif (str_contains($keluhan, 'upgrade') || str_contains($keluhan, 'install')) {
            $complexityMultiplier = 1.3;
        } elseif (str_contains($keluhan, 'maintenance') || str_contains($keluhan, 'cleaning')) {
            $complexityMultiplier = 0.7;
        }

        // Maintenance services have different pricing
        if ($service->jenis_layanan === 'maintenance') {
            $basePrice = 300000; // Higher base for maintenance
            $complexityMultiplier *= $service->jumlah; // Multiply by quantity
        }

        return round($basePrice * $deviceMultiplier * $complexityMultiplier, -3); // Round to nearest thousand
    }

    private function determinePaymentStatus($serviceStatus): string
    {
        return match($serviceStatus) {
            'selesai', 'diambil' => 'paid',
            'diproses' => fake()->randomElement(['paid', 'pending']),
            default => 'pending'
        };
    }
}