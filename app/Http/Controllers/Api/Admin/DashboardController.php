<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Service;
use App\Models\Payment;
use App\Models\User;
use App\Models\QrLog;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function index()
    {
        $totalService = Service::count();
        $selesai = Service::where('status', 'selesai')->count();
        $diproses = Service::where('status', 'diproses')->count();
        $menunggu = Service::where('status', 'menunggu')->count();
        $disetujui = Service::where('status', 'disetujui')->count();
        $ditolak   = Service::where('status', 'ditolak')->count();
        $diambil   = Service::where('status', 'diambil')->count();

        $revenue = Payment::where('status', 'paid')->sum('total');
        $customer = User::count();
        $pickup = QrLog::count();

        // Data untuk grafik Volume Service (per bulan)
        $serviceVolume = Service::selectRaw('DATE_FORMAT(created_at, "%Y-%m") as month, COUNT(*) as count')
            ->groupBy('month')
            ->orderBy('month', 'asc')
            ->get()
            ->map(function ($item) {
                return [
                    'month' => $item->month,
                    'count' => $item->count
                ];
            });

        // Data untuk grafik Tren Pendapatan (per hari)
        $revenueTrend = Payment::selectRaw('DATE(created_at) as date, SUM(total) as total')
            ->where('status', 'paid')
            ->groupBy('date')
            ->orderBy('date', 'asc')
            ->get()
            ->map(function ($item) {
                return [
                    'date' => $item->date,
                    'total' => (int) $item->total
                ];
            });

        return response()->json([
            'data' => [
                'total_service' => $totalService,
                'status' => [
                    'menunggu' => $menunggu,
                    'diproses' => $diproses,
                    'disetujui' => $disetujui,
                    'ditolak' => $ditolak,
                    'selesai' => $selesai,
                    'diambil' => $diambil,
                ],
                'revenue' => (int) $revenue,
                'total_customer' => $customer,
                'total_pickup' => $pickup,
                'service_volume' => $serviceVolume,
                'revenue_trend' => $revenueTrend
            ]
        ]);
    }
}
