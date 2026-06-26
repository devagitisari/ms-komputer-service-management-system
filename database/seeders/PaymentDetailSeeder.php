<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\PaymentDetail;
use App\Models\Payment;

class PaymentDetailSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info('🧾 Seeding Payment Details...');

        $payments = Payment::with('service')->get();

        foreach ($payments as $payment) {
            $service = $payment->service;
            
            // Create main service charge
            PaymentDetail::create([
                'id_payment' => $payment->id_payment,
                'id_service' => $service->id_service,
                'keterangan' => $this->generateServiceDescription($service),
                'price' => $this->calculateMainServicePrice($payment->total),
                'qty' => $service->jumlah,
                'subtotal' => $this->calculateMainServicePrice($payment->total) * $service->jumlah,
            ]);

            // Add additional charges based on service complexity
            $additionalCharges = $this->generateAdditionalCharges($service, $payment->total);
            
            foreach ($additionalCharges as $charge) {
                PaymentDetail::create([
                    'id_payment' => $payment->id_payment,
                    'id_service' => $service->id_service,
                    'keterangan' => $charge['deskripsi'],
                    'price' => $charge['harga'],
                    'qty' => $charge['qty'],
                    'subtotal' => $charge['harga'] * $charge['qty'],
                ]);
            }

            $this->command->info("📋 Payment details created for payment ID: {$payment->id_payment}");
        }

        $this->command->info('✅ Payment Details seeded successfully');
    }

    private function generateServiceDescription($service): string
    {
        $deviceName = $service->device->nm_device ?? 'Device';
        $brand = $service->merek;
        $type = $service->tipe;
        
        if ($service->jenis_layanan === 'maintenance') {
            return "Maintenance {$deviceName} - {$brand} {$type}";
        }
        
        return "Service {$deviceName} - {$brand} {$type}";
    }

    private function calculateMainServicePrice($totalPrice): float
    {
        // Main service is usually 60-70% of total price
        return round($totalPrice * 0.65, -3);
    }

    private function generateAdditionalCharges($service, $totalPrice): array
    {
        $charges = [];
        $keluhan = strtolower($service->keluhan);
        $remainingAmount = $totalPrice - $this->calculateMainServicePrice($totalPrice);

        // Sparepart charges based on complaint
        if (str_contains($keluhan, 'keyboard')) {
            $charges[] = [
                'deskripsi' => 'Keyboard Replacement',
                'harga' => round($remainingAmount * 0.6, -3),
                'qty' => 1,
            ];
        }

        if (str_contains($keluhan, 'layar') || str_contains($keluhan, 'screen')) {
            $charges[] = [
                'deskripsi' => 'LCD Screen Replacement',
                'harga' => round($remainingAmount * 0.7, -3),
                'qty' => 1,
            ];
        }

        if (str_contains($keluhan, 'ram') || str_contains($keluhan, 'upgrade')) {
            $charges[] = [
                'deskripsi' => 'RAM Upgrade 8GB',
                'harga' => round($remainingAmount * 0.5, -3),
                'qty' => 1,
            ];
        }

        if (str_contains($keluhan, 'ssd') || str_contains($keluhan, 'storage')) {
            $charges[] = [
                'deskripsi' => 'SSD 256GB Installation',
                'harga' => round($remainingAmount * 0.6, -3),
                'qty' => 1,
            ];
        }

        if (str_contains($keluhan, 'baterai') || str_contains($keluhan, 'battery')) {
            $charges[] = [
                'deskripsi' => 'Battery Replacement',
                'harga' => round($remainingAmount * 0.8, -3),
                'qty' => 1,
            ];
        }

        // If no specific sparepart, add general charges
        if (empty($charges)) {
            $charges[] = [
                'deskripsi' => 'Diagnostic & Repair',
                'harga' => round($remainingAmount * 0.4, -3),
                'qty' => 1,
            ];
            
            $charges[] = [
                'deskripsi' => 'Cleaning & Maintenance',
                'harga' => round($remainingAmount * 0.3, -3),
                'qty' => 1,
            ];
        }

        // Always add service fee
        $charges[] = [
            'deskripsi' => 'Service Fee & Handling',
            'harga' => round($remainingAmount * 0.2, -3),
            'qty' => 1,
        ];

        return $charges;
    }
}