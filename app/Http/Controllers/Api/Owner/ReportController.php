<?php

namespace App\Http\Controllers\Api\Owner;

use App\Http\Controllers\Controller;
use App\Models\Service;
use App\Models\Payment;
use Illuminate\Http\Request;
use Carbon\Carbon;

class ReportController extends Controller
{
    // ── Helper: ambil bulan/tahun aktif dari request atau default bulan ini ──
    private function getPeriod(Request $request): array
    {
        $month = $request->month ?? now()->month;
        $year  = $request->year  ?? now()->year;

        $start = Carbon::create($year, $month, 1)->startOfMonth();
        $end   = Carbon::create($year, $month, 1)->endOfMonth();

        return [$start, $end, (int)$month, (int)$year];
    }

    // ── 1. Ringkasan Finansial ────────────────────────────────────────────────
    public function summary(Request $request)
    {
        [$start, $end] = $this->getPeriod($request);

        // Total omzet bulan ini: payment.total WHERE status='paid' AND paid_at dalam bulan
        $omzetBulanIni = Payment::where('status', 'paid')
            ->whereBetween('paid_at', [$start, $end])
            ->sum('total');

        // Total nota lunas bulan ini
        $totalNota = Payment::where('status', 'paid')
            ->whereBetween('paid_at', [$start, $end])
            ->count();

        // AOV = omzet / nota
        $aov = $totalNota > 0 ? round($omzetBulanIni / $totalNota) : 0;

        // Target bulanan (hardcode, bisa diubah nanti)
        $targetBulanan = 20000000;

        return response()->json([
            'data' => [
                'omzet_bulan_ini'  => (float) $omzetBulanIni,
                'total_nota'       => $totalNota,
                'aov'              => (float) $aov,
                'target_bulanan'   => $targetBulanan,
                'persen_target'    => $targetBulanan > 0
                    ? round(($omzetBulanIni / $targetBulanan) * 100, 1)
                    : 0,
            ]
        ]);
    }

    // ── 2. Omzet per Bulan (Bar Chart) ───────────────────────────────────────
    public function omzetPerBulan(Request $request)
    {
        $year = $request->year ?? now()->year;

        $rows = Payment::where('status', 'paid')
            ->whereYear('paid_at', $year)
            ->selectRaw('MONTH(paid_at) as bulan, SUM(total) as total')
            ->groupBy('bulan')
            ->orderBy('bulan')
            ->get()
            ->keyBy('bulan');

        $bulanLabel = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];

        $data = [];
        for ($m = 1; $m <= 12; $m++) {
            $data[] = [
                'month' => $bulanLabel[$m - 1],
                'total' => isset($rows[$m]) ? (float) $rows[$m]->total : 0,
            ];
        }

        return response()->json(['data' => $data]);
    }

    // ── 3. Breakdown Jenis Layanan (Pie/Donut Chart) ─────────────────────────
    public function breakdownJenis(Request $request)
    {
        [$start, $end] = $this->getPeriod($request);

        // Ambil dari service yang punya payment lunas di bulan ini
        $rows = Service::whereHas('payment', function ($q) use ($start, $end) {
                $q->where('status', 'paid')->whereBetween('paid_at', [$start, $end]);
            })
            ->with('payment')
            ->get()
            ->groupBy('jenis_layanan');

        $result = [];
        foreach ($rows as $jenis => $services) {
            $total = $services->sum(fn($s) => $s->payment ? (float)$s->payment->total : 0);
            $result[] = [
                'name'  => $jenis === 'service' ? 'Servis' : 'Maintenance',
                'value' => $total,
                'count' => $services->count(),
            ];
        }

        return response()->json(['data' => $result]);
    }

    // ── 4. Breakdown Metode Pembayaran (Bar Horizontal) ──────────────────────
    public function breakdownMetode(Request $request)
    {
        [$start, $end] = $this->getPeriod($request);

        $rows = Payment::where('status', 'paid')
            ->whereBetween('paid_at', [$start, $end])
            ->selectRaw('metode, SUM(total) as total, COUNT(*) as jumlah')
            ->groupBy('metode')
            ->orderByDesc('total')
            ->get();

        $data = $rows->map(fn($r) => [
            'metode' => $r->metode ?: 'Lainnya',
            'total'  => (float) $r->total,
            'jumlah' => (int) $r->jumlah,
        ]);

        return response()->json(['data' => $data]);
    }

    // ── 5. Tabel Riwayat Transaksi Lunas ─────────────────────────────────────
    public function riwayatTransaksi(Request $request)
    {
        [$start, $end] = $this->getPeriod($request);

        $payments = Payment::with(['service'])
            ->where('status', 'paid')
            ->whereBetween('paid_at', [$start, $end])
            ->orderByDesc('paid_at')
            ->get()
            ->map(fn($p) => [
                'kode_service'   => $p->service->kode_service ?? '-',
                'paid_at'        => $p->paid_at?->format('d M Y'),
                'nama_pelanggan' => $p->service->nama ?? '-',
                'jenis_layanan'  => $p->service->jenis_layanan ?? '-',
                'metode'         => $p->metode ?? '-',
                'total'          => (float) $p->total,
            ]);

        return response()->json(['data' => $payments]);
    }

    public function exportPdf(Request $request)
    {
        return response()->json(['message' => 'PDF export belum diimplementasi'], 501);
    }

    public function exportExcel(Request $request)
    {
        return response()->json(['message' => 'Excel export belum diimplementasi'], 501);
    }
}
