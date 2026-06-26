<?php

namespace App\Http\Controllers\Api\Owner;

use App\Http\Controllers\Controller;
use App\Models\Review;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class EvaluasiController extends Controller
{
    /**
     * GET /owner/evaluasi/summary
     * Ringkasan statistik ulasan: rata-rata rating, total, persen puas/kecewa, tren vs bulan lalu
     */
    public function summary()
    {
        $total = Review::count();

        if ($total === 0) {
            return response()->json([
                'data' => [
                    'avg_rating'          => 0,
                    'total_ulasan'        => 0,
                    'persen_puas'         => 0,
                    'persen_kecewa'       => 0,
                    'tren_vs_bulan_lalu'  => null,
                ]
            ]);
        }

        $avgRating    = round(Review::avg('rating'), 2);
        $totalPositive = Review::where('is_positive', true)->count();
        $totalNegative = Review::where('is_negative', true)->count();

        $persenPuas   = round(($totalPositive / $total) * 100, 1);
        $persenKecewa = round(($totalNegative / $total) * 100, 1);

        // Tren vs bulan lalu
        $now          = Carbon::now();
        $avgBulanIni  = Review::whereYear('created_at', $now->year)
            ->whereMonth('created_at', $now->month)
            ->avg('rating');

        $lastMonth    = $now->copy()->subMonth();
        $avgBulanLalu = Review::whereYear('created_at', $lastMonth->year)
            ->whereMonth('created_at', $lastMonth->month)
            ->avg('rating');

        if ($avgBulanLalu === null || $avgBulanIni === null) {
            $tren = null;
        } else {
            $tren = round($avgBulanIni - $avgBulanLalu, 2);
        }

        return response()->json([
            'data' => [
                'avg_rating'         => $avgRating,
                'total_ulasan'       => $total,
                'persen_puas'        => $persenPuas,
                'persen_kecewa'      => $persenKecewa,
                'tren_vs_bulan_lalu' => $tren,
            ]
        ]);
    }

    /**
     * GET /owner/evaluasi/rating-trend
     * Tren rata-rata rating 6 bulan terakhir (inklusif bulan ini)
     */
    public function ratingTrend()
    {
        $now    = Carbon::now();
        $result = [];

        for ($i = 5; $i >= 0; $i--) {
            $month = $now->copy()->subMonths($i);
            $avg   = Review::whereYear('created_at', $month->year)
                ->whereMonth('created_at', $month->month)
                ->avg('rating');

            $result[] = [
                'bulan'      => $month->translatedFormat('M Y') ?: $month->format('M Y'),
                'avg_rating' => $avg !== null ? round($avg, 1) : null,
            ];
        }

        // Format bulan dalam bahasa Indonesia-ish: gunakan format Inggris lalu map
        $bulanMap = [
            'Jan' => 'Jan',
            'Feb' => 'Feb',
            'Mar' => 'Mar',
            'Apr' => 'Apr',
            'May' => 'Mei',
            'Jun' => 'Jun',
            'Jul' => 'Jul',
            'Aug' => 'Agu',
            'Sep' => 'Sep',
            'Oct' => 'Okt',
            'Nov' => 'Nov',
            'Dec' => 'Des',
        ];

        foreach ($result as &$item) {
            // Pastikan format bulan pakai Carbon default (English)
            $parts = explode(' ', $item['bulan']);
            if (count($parts) === 2 && isset($bulanMap[$parts[0]])) {
                $item['bulan'] = $bulanMap[$parts[0]] . ' ' . $parts[1];
            }
        }
        unset($item);

        return response()->json(['data' => $result]);
    }

    /**
     * GET /owner/evaluasi/technician-ratings
     * Rating rata-rata per teknisi (yang punya minimal 1 review), urut avg_rating DESC
     */
    public function technicianRatings()
    {
        $data = DB::table('review')
            ->join('service', 'review.id_service', '=', 'service.id_service')
            ->join('teknisi', 'service.id_teknisi', '=', 'teknisi.id_teknisi')
            ->select(
                'teknisi.nm_teknisi',
                DB::raw('ROUND(AVG(review.rating), 2) as avg_rating'),
                DB::raw('COUNT(review.id_review) as total_ulasan')
            )
            ->groupBy('teknisi.id_teknisi', 'teknisi.nm_teknisi')
            ->orderByDesc('avg_rating')
            ->get();

        return response()->json(['data' => $data]);
    }

    /**
     * GET /owner/evaluasi/top-issues
     * Keyword paling sering muncul di ulasan negatif (top 10)
     */
    public function topIssues()
    {
        $komentar = Review::where('is_negative', true)
            ->whereNotNull('komentar')
            ->pluck('komentar');

        if ($komentar->isEmpty()) {
            return response()->json(['data' => []]);
        }

        $stopwords = [
            'yang',
            'dan',
            'di',
            'ke',
            'dari',
            'dengan',
            'ini',
            'itu',
            'tidak',
            'ada',
            'untuk',
            'saya',
            'nya',
            'ya',
            'aja',
            'nih',
            'banget',
            'juga',
            'tapi',
            'bisa',
            'sudah',
            'belum',
            'lebih',
            'sangat',
            'punya',
            'akan',
            'atau',
            'pada',
            'jadi',
            'mau',
            'maka',
            'kami',
            'kita',
            'sih',
            'kok',
            'lho',
            'memang',
            'sekali',
            'kali',
            'buat',
            'kalau',
        ];

        $freq = [];

        foreach ($komentar as $text) {
            // Lowercase
            $text = mb_strtolower($text);
            // Pecah berdasarkan spasi dan tanda baca
            $words = preg_split('/[\s.,!?;:()"\'\\-]+/u', $text, -1, PREG_SPLIT_NO_EMPTY);

            foreach ($words as $word) {
                // Minimal 4 karakter
                if (mb_strlen($word) < 4) continue;
                // Hapus stopwords
                if (in_array($word, $stopwords)) continue;

                $freq[$word] = ($freq[$word] ?? 0) + 1;
            }
        }

        // Sort by frekuensi DESC, ambil top 10
        arsort($freq);
        $top10 = array_slice($freq, 0, 10, true);

        $result = [];
        foreach ($top10 as $keyword => $frekuensi) {
            $result[] = [
                'keyword'   => $keyword,
                'frekuensi' => $frekuensi,
            ];
        }

        return response()->json(['data' => $result]);
    }
}
