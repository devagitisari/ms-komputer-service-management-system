<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Models\Service;
use App\Models\QrLog;

class QrController extends Controller
{
    // 🔹 SCAN QR
    public function scan(Request $request)
    {
        $request->validate([
            'token' => 'required'
        ]);

        $service = Service::with(['user', 'payment.details', 'technician', 'progress'])
            ->where('pickup_token', $request->token)
            ->first();

        if (!$service) {
            return response()->json([
                'message' => 'QR tidak valid'
            ], 404);
        }

        // ❌ belum bayar
        if (!$service->payment || $service->payment->status !== 'paid') {
            return response()->json([
                'message' => 'Belum dibayar'
            ], 400);
        }

        // ❌ belum selesai
        if ($service->status !== 'selesai') {
            return response()->json([
                'message' => 'Service belum selesai'
            ], 400);
        }

        // ❌ sudah diambil
        if ($service->status === 'diambil') {
            return response()->json([
                'message' => 'Barang sudah diambil'
            ], 400);
        }

        return response()->json([
            'message' => 'QR valid',
            'service' => $service
        ]);
    }

    // 🔹 PICKUP (FINAL)
    public function pickup($id)
    {
        $service = Service::with('payment')->find($id);

        if (!$service) {
            return response()->json([
                'message' => 'Service tidak ditemukan'
            ], 404);
        }

        if (!$service->payment || $service->payment->status !== 'paid') {
            return response()->json([
                'message' => 'Belum dibayar'
            ], 400);
        }

        // ❌ sudah diambil (cek dulu)
        if ($service->status === 'diambil') {
            return response()->json([
                'message' => 'Barang sudah diambil'
            ], 400);
        }

        // ❌ belum selesai
        if ($service->status !== 'selesai') {
            return response()->json([
                'message' => 'Service belum selesai'
            ], 400);
        }

        // 🔐 Simpan token dulu sebelum di-null-kan
        $usedToken = $service->pickup_token;

        // 🔥 update status
        $service->update([
            'status'       => 'diambil',
            'pickup_token' => null // invalidate token
        ]);

        // 🔥 log scan
        QrLog::create([
            'id_service'   => $service->id_service,
            'id_admin'     => auth('admin')->id(),
            'pickup_token' => $usedToken, // token asli yang dipakai
            'scan_time'    => now(),
            'status'       => 'diambil',
        ]);

        return response()->json([
            'message' => 'Barang berhasil diambil'
        ]);
    }

    public function pending()
    {
        $services = Service::with(['user', 'technician', 'payment'])
            ->where('status', 'selesai') // siap diambil tapi belum
            ->latest()
            ->get();

        return response()->json([
            'total' => $services->count(),
            'data' => $services
        ]);
    }

    public function picked()
    {
        $services = Service::with(['user', 'technician', 'payment'])
            ->where('status', 'diambil')
            ->latest()
            ->get();

        return response()->json([
            'total' => $services->count(),
            'data' => $services
        ]);
    }
}
