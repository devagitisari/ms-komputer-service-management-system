<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Service;
use App\Models\Payment;
use App\Models\User;
use App\Exports\ServicesExport;
use App\Exports\PaymentsExport;
use Maatwebsite\Excel\Facades\Excel;

class ReportController extends Controller
{
    public function summary(Request $request)
    {
        $finalStatuses = ['selesai', 'diambil'];

        $serviceQuery = Service::whereIn('status', $finalStatuses);
        $revenueQuery = Payment::where('status', 'paid');

        $startDate = $request->start_date;
        $endDate   = $request->end_date;

        if ($startDate && $endDate) {
            $serviceQuery->whereDate('created_at', '>=', $startDate)
                         ->whereDate('created_at', '<=', $endDate);
            $revenueQuery->whereDate('created_at', '>=', $startDate)
                         ->whereDate('created_at', '<=', $endDate);
        } elseif ($startDate) {
            $serviceQuery->whereDate('created_at', '>=', $startDate);
            $revenueQuery->whereDate('created_at', '>=', $startDate);
        } elseif ($endDate) {
            $serviceQuery->whereDate('created_at', '<=', $endDate);
            $revenueQuery->whereDate('created_at', '<=', $endDate);
        }

        $totalService     = (clone $serviceQuery)->where('jenis_layanan', 'service')->count();
        $totalMaintenance = (clone $serviceQuery)->where('jenis_layanan', 'maintenance')->count();
        $revenue          = $revenueQuery->sum('total');
        $customer         = User::count();

        return response()->json([
            'total_service'     => $totalService,
            'total_maintenance' => $totalMaintenance,
            'revenue'           => (int) $revenue,
            'total_customer'    => $customer,
        ]);
    }

    public function services(Request $request)
    {
        $query = Service::with(['user', 'technician', 'payment']);

        // Jika ada filter status spesifik, pakai itu. Default: semua status final
        if ($request->has('status')) {
            $query->whereIn('status', (array) $request->status);
        } else {
            $query->whereIn('status', ['selesai', 'diambil']);
        }

        $startDate = $request->start_date;
        $endDate   = $request->end_date;

        if ($startDate && $endDate) {
            $query->whereDate('created_at', '>=', $startDate)
                  ->whereDate('created_at', '<=', $endDate);
        } elseif ($startDate) {
            $query->whereDate('created_at', '>=', $startDate);
        } elseif ($endDate) {
            $query->whereDate('created_at', '<=', $endDate);
        }

        $data = $query->latest()->get();

        return response()->json($data);
    }

    public function payments()
    {
        $payments = Payment::with('service.user')
            ->where('status', 'paid')
            ->latest()
            ->get();

        return response()->json($payments);
    }

    public function exportServices(Request $request)
    {
        $startDate = $request->start_date;
        $endDate = $request->end_date;
        $status = $request->status;

        $filename = 'laporan-MSKomputer_' . date('Y-m-d') . '.xlsx';

        return Excel::download(
            new ServicesExport($startDate, $endDate, $status),
            $filename
        );
    }

    public function exportPayments(Request $request)
    {
        $startDate = $request->start_date;
        $endDate = $request->end_date;

        $filename = 'laporan-MSKomputer_' . date('Y-m-d') . '.xlsx';

        return Excel::download(
            new PaymentsExport($startDate, $endDate),
            $filename
        );
    }
}