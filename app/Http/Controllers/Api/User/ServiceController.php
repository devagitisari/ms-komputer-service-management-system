<?php

namespace App\Http\Controllers\Api\User;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Service;
use App\Models\ServiceProgress;
use Illuminate\Support\Facades\Auth;

class ServiceController extends Controller
{
    // 🔹 GET RIWAYAT SERVICE USER
    public function index()
    {
        $services = Service::with([
            'device',
            'technician',
            'payment',
            'kategoriMaintenance'
        ])
            ->where('id_user', Auth::id())
            ->latest()
            ->get();

        return response()->json([
            'total' => $services->count(),
            'data' => $services
        ]);
    }

    // 🔹 BUAT SERVICE
    public function store(Request $request)
    {
        $data = $request->validate([
            'nama' => 'required|string',
            'email' => 'required|email',
            'no_telp' => 'required|string',
            'alamat' => 'required|string',
            'id_device' => 'required|exists:device,id_device',
            'merek' => 'required',
            'tipe' => 'required',
            'keluhan' => 'required',
            'jenis_layanan' => 'required|in:service,maintenance',
            'id_kategori_maintenance' => 'nullable|exists:kategori_maintenance,id_kategori',
            // Maintenance fields
            'nama_instansi' => 'nullable|string',
            'alamat_instansi' => 'nullable|string',
            'no_telp_instansi' => 'nullable|string',
            'email_instansi' => 'nullable|email',
            'tanggal_maintenance' => 'nullable|date',
            'jumlah' => 'nullable|integer',
        ]);

        // Map id_kategori_maintenance from frontend to id_kategori for database
        if (isset($data['id_kategori_maintenance'])) {
            $data['id_kategori'] = $data['id_kategori_maintenance'];
            unset($data['id_kategori_maintenance']);
        }

        $data['id_user'] = Auth::id();
        // Kode service akan di-generate saat admin approve
        $data['kode_service'] = null;
        $data['status'] = Service::STATUS_MENUNGGU;

        $service = Service::create($data);

        // 🔹 Auto create progress "Pengajuan diterima"
        $progress = new ServiceProgress([
            'id_service' => $service->id_service,
            'status' => 'Pengajuan diterima',
            'catatan' => 'Pengajuan service Anda telah diterima dan menunggu persetujuan admin'
        ]);
        $progress->save();
        $progress->created_at = $service->created_at;
        $progress->save();

        return response()->json([
            'message' => 'Pengajuan service berhasil dikirim. Menunggu persetujuan admin.',
            'data' => $service
        ]);
    }

    // 🔹 DETAIL SERVICE (LENGKAP)
    public function show($code)
    {
        $service = Service::with([
            'device',
            'technician',
            'progress',
            'payment.details',
            'review',
            'kategoriMaintenance'
        ])
            ->where('kode_service', $code)
            ->where('id_user', Auth::id())
            ->firstOrFail();

        // Add technician profile picture URL if technician exists
        if ($service->technician && $service->technician->profile_picture) {
            $service->technician->profile_picture_url = url('storage/' . $service->technician->profile_picture);
        }

        return response()->json([
            'service' => $service,
            'can_pay' => $service->status === 'selesai',
            'can_review' =>
            $service->status === 'selesai' &&
                $service->payment &&
                $service->payment->status === 'paid'
        ]);
    }

    // 🔹 PROGRESS SERVICE
    public function progress($code)
    {
        $service = Service::with('progress')
            ->where('kode_service', $code)
            ->where('id_user', Auth::id())
            ->firstOrFail();

        return response()->json([
            'id_service' => $service->id_service,
            'progress' => $service->progress
        ]);
    }

    public function qr($code)
    {
        $service = Service::with('payment')
            ->where('kode_service', $code)
            ->where('id_user', Auth::id())
            ->firstOrFail();

        // ❌ sudah diambil (cek ini DULU sebelum cek 'selesai')
        if ($service->status === 'diambil') {
            return response()->json([
                'message' => 'Service sudah diambil'
            ], 400);
        }

        // ❌ belum selesai
        if ($service->status !== 'selesai') {
            return response()->json([
                'message' => 'Service belum selesai'
            ], 400);
        }

        // ❌ belum bayar
        if (!$service->payment || $service->payment->status !== 'paid') {
            return response()->json([
                'message' => 'Silakan lakukan pembayaran terlebih dahulu'
            ], 400);
        }

        // ❌ token belum di-generate
        if (!$service->pickup_token) {
            return response()->json([
                'message' => 'QR Code belum tersedia, hubungi admin'
            ], 400);
        }

        return response()->json([
            'kode_service' => $service->kode_service,
            'qr_data'      => $service->pickup_token
        ]);
    }

    public function history()
    {
        $services = Service::with([
            'device',
            'payment',
            'review',
            'technician',
            'kategoriMaintenance'
        ])
            ->where('id_user', Auth::id())
            ->latest()
            ->get();

        return response()->json([
            'total' => $services->count(),
            'data' => $services
        ]);
    }
}
