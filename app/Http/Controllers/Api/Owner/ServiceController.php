<?php

namespace App\Http\Controllers\Api\Owner;

use App\Http\Controllers\Controller;
use App\Models\Service;
use App\Models\Technician;
use Illuminate\Http\Request;

class ServiceController extends Controller
{
    public function index(Request $request)
    {
        $query = Service::with(['user', 'technician', 'kategoriMaintenance']);

        // Filter by status
        if ($request->has('status') && $request->status !== '') {
            $query->where('status', $request->status);
        }

        // Filter by technician
        if ($request->has('technician_id') && $request->technician_id !== '') {
            $query->where('technician_id', $request->technician_id);
        }

        // Search functionality
        if ($request->has('search') && $request->search !== '') {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('service_code', 'like', "%{$search}%")
                  ->orWhere('device_type', 'like', "%{$search}%")
                  ->orWhere('device_brand', 'like', "%{$search}%")
                  ->orWhereHas('user', function($userQuery) use ($search) {
                      $userQuery->where('name', 'like', "%{$search}%");
                  });
            });
        }

        $services = $query->orderBy('created_at', 'desc')->get();

        return response()->json([
            'data' => $services
        ]);
    }

    public function show($id)
    {
        $service = Service::with([
            'user', 
            'technician', 
            'kategoriMaintenance',
            'payment',
            'serviceProgress',
            'techNotes',
            'review'
        ])->findOrFail($id);

        return response()->json([
            'data' => $service
        ]);
    }

    public function technicians()
    {
        $technicians = Technician::select(
                'id_teknisi',
                'nm_teknisi',
                'spesialis_teknisi',
                'email_teknisi',
                'no_telp_teknisi',
                'profile_picture'
            )
            ->orderBy('nm_teknisi')
            ->get();

        return response()->json([
            'data' => $technicians
        ]);
    }
}