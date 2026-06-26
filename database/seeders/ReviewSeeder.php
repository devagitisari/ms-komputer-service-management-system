<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Review;
use App\Models\Service;

class ReviewSeeder extends Seeder
{
    public function run(): void
    {
        $this->command->info('⭐ Seeding Reviews...');

        // Ambil service yang sudah selesai atau diambil untuk dibuat review
        $completedServices = Service::whereIn('status', ['selesai', 'diambil'])
                                  ->whereNotNull('id_user')
                                  ->get();

        $positiveReviews = [
            'Pelayanan sangat memuaskan, laptop saya kembali normal seperti baru!',
            'Teknisi sangat profesional dan menjelaskan masalah dengan detail.',
            'Harga terjangkau dan hasil perbaikan sangat bagus. Recommended!',
            'Proses cepat dan hasilnya memuaskan. Terima kasih!',
            'Service center terpercaya, laptop gaming saya kembali lancar.',
            'Pelayanan ramah dan teknisi berpengalaman. Sangat puas!',
            'Masalah keyboard teratasi dengan sempurna. Excellent service!',
            'Laptop yang tadinya lemot sekarang kencang lagi. Top!',
            'Penanganan cepat dan profesional. Akan kembali lagi jika ada masalah.',
            'Teknisi menjelaskan dengan sabar dan hasil perbaikan memuaskan.',
        ];

        $neutralReviews = [
            'Pelayanan cukup baik, tapi waktu pengerjaan agak lama.',
            'Hasil perbaikan bagus, namun harga sedikit mahal.',
            'Service oke, tapi komunikasi bisa diperbaiki lagi.',
            'Laptop sudah normal, tapi proses agak lama dari estimasi.',
            'Pelayanan standar, tidak ada yang istimewa tapi tidak mengecewakan.',
            'Hasil perbaikan sesuai harapan, waktu pengerjaan normal.',
        ];

        $negativeReviews = [
            'Waktu pengerjaan terlalu lama dari yang dijanjikan.',
            'Harga terlalu mahal untuk jenis perbaikan yang dilakukan.',
            'Komunikasi kurang baik, tidak ada update progress.',
            'Masalah belum sepenuhnya teratasi, masih ada kendala.',
            'Pelayanan kurang ramah dan kurang informatif.',
        ];

        foreach ($completedServices as $service) {
            // 70% chance untuk membuat review (tidak semua customer memberikan review)
            if (fake()->boolean(70)) {
                // Tentukan rating dan sentiment
                $rating = $this->generateRating();
                $sentiment = $this->determineSentiment($rating);
                
                $review = Review::create([
                    'id_service' => $service->id_service,
                    'id_user' => $service->id_user,
                    'rating' => $rating,
                    'komentar' => $this->selectComment($sentiment, $positiveReviews, $neutralReviews, $negativeReviews),
                    'is_positive' => $sentiment === 'positive',
                    'is_negative' => $sentiment === 'negative',
                    'created_at' => fake()->dateTimeBetween($service->updated_at, 'now'),
                ]);

                $this->command->info("⭐ Review created for service {$service->kode_service}: {$rating}/5 stars ({$sentiment})");
            }
        }

        $this->command->info('✅ Reviews seeded successfully');
    }

    private function generateRating(): int
    {
        // Distribusi rating yang realistis (lebih banyak rating tinggi)
        $weights = [
            5 => 40, // 40% rating 5
            4 => 30, // 30% rating 4
            3 => 20, // 20% rating 3
            2 => 7,  // 7% rating 2
            1 => 3,  // 3% rating 1
        ];

        $random = fake()->numberBetween(1, 100);
        $cumulative = 0;

        foreach ($weights as $rating => $weight) {
            $cumulative += $weight;
            if ($random <= $cumulative) {
                return $rating;
            }
        }

        return 5; // fallback
    }

    private function determineSentiment(int $rating): string
    {
        return match($rating) {
            5, 4 => 'positive',
            3 => 'neutral',
            2, 1 => 'negative',
        };
    }

    private function selectComment(string $sentiment, array $positive, array $neutral, array $negative): string
    {
        return match($sentiment) {
            'positive' => fake()->randomElement($positive),
            'neutral' => fake()->randomElement($neutral),
            'negative' => fake()->randomElement($negative),
        };
    }
}