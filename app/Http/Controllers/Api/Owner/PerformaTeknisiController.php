<?php

namespace App\Http\Controllers\Api\Owner;

use App\Http\Controllers\Controller;
use App\Models\Review;
use App\Models\Service;
use App\Models\Technician;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;

class PerformaTeknisiController extends Controller
{
    /**
     * GET /owner/teknisi/{id}/notes
     * Catatan teknisi untuk halaman detail performa owner.
     * Bisa difilter by kategori via query param ?kategori=Hardware
     */
    public function technicianNotes($id, \Illuminate\Http\Request $request)
    {
        // Pastikan teknisi ada
        Technician::findOrFail($id);

        $query = \App\Models\TechNote::with('service:id_service,kode_service')
            ->where('id_teknisi', $id);

        if ($request->kategori && $request->kategori !== 'Semua') {
            $query->where('kategori', $request->kategori);
        }

        $notes = $query->latest()->get()->map(fn($n) => [
            'id'           => $n->id,
            'judul'        => $n->judul,
            'kategori'     => $n->kategori,
            'solusi'       => $n->solusi,
            'kode_service' => $n->service?->kode_service ?? '-',
            'created_at'   => $n->created_at?->format('d M Y'),
        ]);

        return response()->json([
            'total' => $notes->count(),
            'data'  => $notes,
        ]);
    }
    /* Mengembalikan 3 teknisi dengan rata-rata rating tertinggi bulan ini.
     * Hanya teknisi yang memiliki minimal 1 review di bulan ini yang masuk.
     */
    public function top3()
    {
        $year  = Carbon::now()->year;
        $month = Carbon::now()->month;

        // Ambil semua teknisi yang punya review bulan ini, lalu hitung avg rating-nya
        $top3 = Technician::select('teknisi.id_teknisi', 'teknisi.nm_teknisi', 'teknisi.profile_picture', 'teknisi.spesialis_teknisi')
            ->join('service', 'service.id_teknisi', '=', 'teknisi.id_teknisi')
            ->join('review', 'review.id_service', '=', 'service.id_service')
            ->whereYear('review.created_at', $year)
            ->whereMonth('review.created_at', $month)
            ->groupBy('teknisi.id_teknisi', 'teknisi.nm_teknisi', 'teknisi.profile_picture', 'teknisi.spesialis_teknisi')
            ->selectRaw('AVG(review.rating) as avg_rating, COUNT(review.id_review) as total_review')
            ->orderByDesc('avg_rating')
            ->limit(3)
            ->get()
            ->map(fn($t) => [
                'id_teknisi'        => $t->id_teknisi,
                'nm_teknisi'        => $t->nm_teknisi,
                'spesialis_teknisi' => $t->spesialis_teknisi,
                'profile_picture'   => $t->profile_picture,
                'avg_rating'        => round((float) $t->avg_rating, 1),
                'total_review'      => (int) $t->total_review,
            ]);

        return response()->json([
            'bulan' => Carbon::now()->translatedFormat('F Y'),
            'data'  => $top3,
        ]);
    }

    /**
     * GET /owner/performa-teknisi/service-stats
     * Statistik service selesai bulan ini: total, SRV, MNT, dan persentasenya.
     */
    public function serviceStats()
    {
        $year  = Carbon::now()->year;
        $month = Carbon::now()->month;

        // Service dianggap "selesai" ketika status = selesai atau diambil
        $baseQuery = Service::whereIn('status', ['selesai', 'diambil'])
            ->whereYear('updated_at', $year)
            ->whereMonth('updated_at', $month);

        $totalSelesai = (clone $baseQuery)->count();
        $srvSelesai   = (clone $baseQuery)->where('kode_service', 'like', 'SRV%')->count();
        $mntSelesai   = (clone $baseQuery)->where('kode_service', 'like', 'MNT%')->count();

        // Total semua service yang masuk bulan ini (sebagai pembanding persentase)
        $totalMasuk = Service::whereYear('created_at', $year)
            ->whereMonth('created_at', $month)
            ->count();

        $persenSelesai = $totalMasuk > 0 ? round(($totalSelesai / $totalMasuk) * 100) : 0;
        $persenSrv     = $totalSelesai > 0 ? round(($srvSelesai  / $totalSelesai) * 100) : 0;
        $persenMnt     = $totalSelesai > 0 ? round(($mntSelesai  / $totalSelesai) * 100) : 0;

        return response()->json([
            'bulan'          => Carbon::now()->translatedFormat('F Y'),
            'total_masuk'    => $totalMasuk,
            'total_selesai'  => $totalSelesai,
            'persen_selesai' => $persenSelesai,
            'srv_selesai'    => $srvSelesai,
            'persen_srv'     => $persenSrv,
            'mnt_selesai'    => $mntSelesai,
            'persen_mnt'     => $persenMnt,
        ]);
    }
}
