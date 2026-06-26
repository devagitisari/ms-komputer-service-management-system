<?php

namespace App\Http\Controllers\Api\Technician;

use App\Http\Controllers\Controller;
use App\Models\Review;
use App\Models\Technician;
use Carbon\Carbon;

class RankingController extends Controller
{
    /**
     * GET /technician/ranking
     * Mengembalikan posisi ranking teknisi yang sedang login di bulan ini
     * berdasarkan rata-rata rating. Tidak menampilkan nama/data teknisi lain.
     */
    public function myRanking()
    {
        $technicianId = auth('technician')->id();
        $year  = Carbon::now()->year;
        $month = Carbon::now()->month;

        // Ambil semua teknisi beserta avg rating bulan ini
        // Teknisi tanpa review bulan ini tetap masuk tapi avg = 0
        $allTechnicians = Technician::select('teknisi.id_teknisi')
            ->leftJoin('service', 'service.id_teknisi', '=', 'teknisi.id_teknisi')
            ->leftJoin('review', function ($join) use ($year, $month) {
                $join->on('review.id_service', '=', 'service.id_service')
                    ->whereYear('review.created_at', $year)
                    ->whereMonth('review.created_at', $month);
            })
            ->groupBy('teknisi.id_teknisi')
            ->selectRaw('AVG(review.rating) as avg_rating')
            ->orderByRaw('AVG(review.rating) IS NULL ASC, AVG(review.rating) DESC')
            ->get();

        $totalTeknisi = $allTechnicians->count();

        // Cari posisi teknisi yang login
        $posisi = null;
        $myRating = 0;
        foreach ($allTechnicians as $index => $tech) {
            if ($tech->id_teknisi == $technicianId) {
                $posisi   = $index + 1; // 1-based
                $myRating = round((float) $tech->avg_rating, 1);
                break;
            }
        }

        // Kalau teknisi sama sekali belum punya review bulan ini
        if ($posisi === null) {
            $posisi   = $totalTeknisi;
            $myRating = 0;
        }

        // Label motivasi sederhana
        $label = match (true) {
            $posisi === 1                       => 'Teknisi Terbaik Bulan Ini 🏆',
            $posisi === 2                       => 'Peringkat 2 Bulan Ini 🥈',
            $posisi === 3                       => 'Peringkat 3 Bulan Ini 🥉',
            $posisi <= ceil($totalTeknisi / 2)  => 'Kamu Masuk Top 50%! 💪',
            default                             => 'Tetap Semangat! 🌟',
        };

        return response()->json([
            'bulan'         => Carbon::now()->translatedFormat('F Y'),
            'posisi'        => $posisi,
            'total_teknisi' => $totalTeknisi,
            'avg_rating'    => $myRating,
            'label'         => $label,
        ]);
    }
}
