<?php

namespace App\Http\Controllers\Api\Owner;

use App\Http\Controllers\Controller;
use App\Models\Service;
use App\Models\User;
use App\Models\Technician;
use App\Models\Payment;
use App\Models\Review;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class DashboardController extends Controller
{
    public function index()
    {
        // ── Total counts ────────────────────────────────────────────────────
        $totalServices    = Service::count();
        $totalCustomers   = User::count();
        $totalTechnicians = Technician::count();
        $totalRevenue     = Payment::where('status', 'paid')->sum('total');

        // ── Pendapatan bulan ini ─────────────────────────────────────────────
        $revenueThisMonth = Payment::where('status', 'paid')
            ->whereYear('paid_at', now()->year)
            ->whereMonth('paid_at', now()->month)
            ->sum('total');

        // ── Pendapatan bulan lalu & persen kenaikan ──────────────────────────
        $revenueLastMonth = Payment::where('status', 'paid')
            ->whereYear('paid_at', now()->subMonth()->year)
            ->whereMonth('paid_at', now()->subMonth()->month)
            ->sum('total');

        $persenKenaikan = $revenueLastMonth > 0
            ? round((($revenueThisMonth - $revenueLastMonth) / $revenueLastMonth) * 100, 1)
            : null;

        // ── Rata-rata nilai service (AOV) ─────────────────────────────────────
        $avgNilaiService = Payment::where('status', 'paid')->avg('total') ?? 0;

        // ── Service status counts (pakai nilai status dari model Service) ────
        $pendingServices    = Service::where('status', 'menunggu')->count();
        $approvedServices   = Service::where('status', 'disetujui')->count();
        $inProgressServices = Service::where('status', 'diproses')->count();
        $completedServices  = Service::where('status', 'selesai')->count();
        $pickedServices     = Service::where('status', 'diambil')->count();

        // ── Antrean bulan ini (sesuai bulan saat owner login) ────────────────
        // "Sedang dikerjakan" = status diproses, masuk di bulan ini
        $sedangDikerjakan = Service::where('status', 'diproses')
            ->whereYear('created_at', now()->year)
            ->whereMonth('created_at', now()->month)
            ->count();

        // "Selesai servis" = status selesai, masuk di bulan ini
        $selesaiHariIni = Service::where('status', 'selesai')
            ->whereYear('created_at', now()->year)
            ->whereMonth('created_at', now()->month)
            ->count();

        // Total antrean = semua service yang masuk bulan ini (apapun statusnya kecuali ditolak)
        $totalAntrean = Service::whereYear('created_at', now()->year)
            ->whereMonth('created_at', now()->month)
            ->where('status', '!=', 'ditolak')
            ->count();

        // ── Monthly trend: revenue + jumlah servis masuk (12 bulan terakhir) ─
        // Dipakai untuk chart dual axis di frontend
        $monthlyTrend = [];
        for ($i = 11; $i >= 0; $i--) {
            $month = Carbon::now()->subMonths($i);

            $revenue = Payment::where('status', 'paid')
                ->whereYear('paid_at', $month->year)
                ->whereMonth('paid_at', $month->month)
                ->sum('total');

            $jumlahServis = Service::whereYear('created_at', $month->year)
                ->whereMonth('created_at', $month->month)
                ->count();

            $monthlyTrend[] = [
                'month'   => $month->format('M'),
                'revenue' => (int) $revenue,
                'jumlah'  => $jumlahServis,
            ];
        }

        // ── Pendapatan bulanan (7 bulan terakhir, untuk bar chart kanan bawah) ─
        $monthlyRevenue = [];
        for ($i = 6; $i >= 0; $i--) {
            $month = Carbon::now()->subMonths($i);

            $revenue = Payment::where('status', 'paid')
                ->whereYear('paid_at', $month->year)
                ->whereMonth('paid_at', $month->month)
                ->sum('total');

            $monthlyRevenue[] = [
                'month'   => $month->format('M'),
                'income'  => (int) $revenue,
            ];
        }

        // ── Jenis servis terbanyak (top 5 berdasarkan kategori maintenance) ──
        $jenisTerbanyak = Service::select('id_kategori', DB::raw('count(*) as total'))
            ->with('kategoriMaintenance:id_kategori,nm_kategori')
            ->whereNotNull('id_kategori')
            ->groupBy('id_kategori')
            ->orderByDesc('total')
            ->limit(5)
            ->get()
            ->map(fn($s) => [
                'name'  => $s->kategoriMaintenance->nm_kategori ?? 'Lainnya',
                'value' => (int) $s->total,
            ]);

        // ── Recent services ──────────────────────────────────────────────────
        $recentServices = Service::with(['user', 'technician'])
            ->orderBy('created_at', 'desc')
            ->limit(5)
            ->get();

        // ── Average rating ───────────────────────────────────────────────────
        $averageRating = Review::avg('rating') ?? 0;

        // ── Total reviews (semua, untuk label "Berdasarkan X ulasan") ──────────
        $totalReviews = Review::count();

        // ── Recent reviews (untuk scroller ulasan di dashboard) ──────────────
        $recentReviews = Review::with(['user', 'service'])
            ->orderBy('created_at', 'desc')
            ->limit(6)
            ->get()
            ->map(fn($r) => [
                'nama'   => $r->user->nm_user ?? 'Pelanggan',
                'device' => trim(($r->service->merek ?? '') . ' ' . ($r->service->tipe ?? '')),
                'ulasan' => $r->komentar,
                'rating' => $r->rating,
            ]);

        return response()->json([
            'totals' => [
                'services'    => $totalServices,
                'customers'   => $totalCustomers,
                'technicians' => $totalTechnicians,
                'revenue'     => $totalRevenue,
            ],
            'revenue_bulan_ini'  => $revenueThisMonth,
            'revenue_bulan_lalu' => $revenueLastMonth,
            'persen_kenaikan'    => $persenKenaikan,
            'avg_nilai_service'  => round($avgNilaiService, 0),
            'service_status' => [
                'menunggu'  => $pendingServices,
                'disetujui' => $approvedServices,
                'diproses'  => $inProgressServices,
                'selesai'   => $completedServices,
                'diambil'   => $pickedServices,
            ],
            'antrean_bulan_ini' => [
                'total'             => $totalAntrean,
                'sedang_dikerjakan' => $sedangDikerjakan,
                'selesai'           => $selesaiHariIni,
            ],
            'monthly_trend'   => $monthlyTrend,
            'monthly_revenue' => $monthlyRevenue,
            'jenis_terbanyak' => $jenisTerbanyak,
            'recent_services' => $recentServices,
            'average_rating'  => round($averageRating, 2),
            'total_reviews'   => $totalReviews,
            'recent_reviews'  => $recentReviews,
        ]);
    }
}
