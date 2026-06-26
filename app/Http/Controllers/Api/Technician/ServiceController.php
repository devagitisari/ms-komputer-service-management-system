<?php

namespace App\Http\Controllers\Api\Technician;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Service;

class ServiceController extends Controller
{
    // GET services for technician
    public function index()
    {
        $technicianId = auth('technician')->id();

        $services = Service::where('id_teknisi', $technicianId)
            ->with(['device', 'user', 'kategoriMaintenance'])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $services
        ]);
    }

    // GET specific service
    public function show($id)
    {
        $technicianId = auth('technician')->id();

        $service = Service::with(['device', 'user', 'progress', 'payment.details', 'kategoriMaintenance'])
            ->where('id_service', $id)
            ->where('id_teknisi', $technicianId)
            ->first();

        if (!$service) {
            return response()->json([
                'message' => 'Service tidak ditemukan atau bukan milik anda'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $service
        ]);
    }
}
