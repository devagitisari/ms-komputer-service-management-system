<?php

namespace App\Http\Controllers\Api\Technician;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Service;
use App\Models\ServiceProgress;
use App\Models\Payment;
use App\Models\PaymentDetail;
use Illuminate\Support\Facades\DB;

class ServiceProgressController extends Controller
{
    // GET progress
    public function index($id)
    {
        $technicianId = auth('technician')->id();

        $service = Service::with('progress')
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
            'id_service' => $service->id_service,
            'progress' => $service->progress
        ]);
    }

    // POST update progress
    public function store(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:diproses,selesai',
            'catatan' => 'nullable|string',
            'biaya_jasa' => 'nullable|numeric|min:0',
            'biaya_sparepart' => 'nullable|numeric|min:0',
            'biaya_pemeriksaan' => 'nullable|numeric|min:0',
        ]);

        $technicianId = auth('technician')->id();

        $service = Service::with('payment.details')->where('id_service', $id)
            ->where('id_teknisi', $technicianId)
            ->first();

        if (!$service) {
            return response()->json([
                'message' => 'Service tidak ditemukan atau bukan milik anda'
            ], 404);
        }

        // kalau sudah selesai
        if ($service->status === Service::STATUS_SELESAI) {
            return response()->json([
                'message' => 'Service sudah selesai'
            ], 400);
        }

        DB::transaction(function () use ($request, $service) {
            ServiceProgress::create([
                'id_service' => $service->id_service,
                'status'     => $request->status,
                'catatan'    => $request->catatan ?? '', // catatan boleh kosong (krna pas klik button kerjakan ga isi catatan)
            ]);

            $service->update([
                'status' => $request->status
            ]);

            if ($request->has('biaya_jasa') || $request->has('biaya_sparepart') || $request->has('biaya_pemeriksaan')) {
                $biayaJasa = (float) ($request->biaya_jasa ?? 0);
                $biayaSparepart = (float) ($request->biaya_sparepart ?? 0);
                $biayaPemeriksaan = (float) ($request->biaya_pemeriksaan ?? 0);

                $payment = $service->payment ?: Payment::create([
                    'id_service' => $service->id_service,
                    'metode' => 'midtrans',
                    'total' => 0,
                    'status' => 'pending',
                ]);

                $labels = $service->jenis_layanan === 'maintenance'
                    ? [
                        'perbaikan' => 'Biaya Instalasi',
                        'sparepart' => 'Biaya Layanan',
                        'pemeriksaan' => 'Biaya Perawatan',
                    ]
                    : [
                        'perbaikan' => 'Biaya Jasa Perbaikan',
                        'sparepart' => 'Suku Cadang',
                        'pemeriksaan' => 'Biaya Pemeriksaan Awal',
                    ];

                $items = [
                    'perbaikan' => $biayaJasa,
                    'sparepart' => $biayaSparepart,
                    'pemeriksaan' => $biayaPemeriksaan,
                ];

                foreach ($items as $kategori => $price) {
                    PaymentDetail::updateOrCreate(
                        [
                            'id_payment' => $payment->id_payment,
                            'kategori_biaya' => $kategori,
                        ],
                        [
                            'id_service' => $service->id_service,
                            'keterangan' => $labels[$kategori],
                            'price' => $price,
                            'qty' => 1,
                            'subtotal' => $price,
                        ]
                    );
                }

                $payment->update([
                    'total' => array_sum($items),
                ]);
            }
        });

        $service->refresh()->load(['progress', 'payment.details']);

        return response()->json([
            'success' => true,
            'message' => 'Progress berhasil ditambahkan',
            'data' => [
                'progress' => $service->progress,
                'payment' => $service->payment,
            ]
        ]);
    }

    //AKU TMBHIN INI YYAAA BIAR TEKNISI BISA ISI CATATAM
    public function updateCatatan(Request $request, $id)
    {
        $request->validate([
            'catatan' => 'nullable|string',
        ]);

        $technicianId = auth('technician')->id();

        $service = Service::where('id_service', $id)
            ->where('id_teknisi', $technicianId)
            ->first();

        if (!$service) {
            return response()->json([
                'message' => 'Service tidak ditemukan atau bukan milik anda'
            ], 404);
        }

        $service->update(['catatan' => $request->catatan]);

        return response()->json([
            'success' => true,
            'message' => 'Catatan berhasil diperbarui',
            'catatan' => $service->catatan,
        ]);
    }

    // Update 12 Juni 2026| tmbhin utk update catatan di entry service_progress yang statusnya 'diproses' (tanpa buat entry baru)
    public function updateProgressCatatan(Request $request, $id)
    {
        $request->validate([
            'catatan' => 'nullable|string',
        ]);

        $technicianId = auth('technician')->id();

        $service = Service::where('id_service', $id)
            ->where('id_teknisi', $technicianId)
            ->first();

        if (!$service) {
            return response()->json([
                'message' => 'Service tidak ditemukan atau bukan milik anda'
            ], 404);
        }

        if ($service->status !== Service::STATUS_DIPROSES) {
            return response()->json([
                'message' => 'Hanya bisa update catatan saat status diproses'
            ], 400);
        }

        // Cari entry progress 'diproses' yang paling terakhir
        $progressEntry = ServiceProgress::where('id_service', $service->id_service)
            ->where('status', 'diproses')
            ->latest('id_service_progress')
            ->first();

        if (!$progressEntry) {
            return response()->json([
                'message' => 'Entry progress diproses tidak ditemukan'
            ], 404);
        }

        $progressEntry->update(['catatan' => $request->catatan ?? '']);

        $service->refresh()->load('progress');

        return response()->json([
            'success' => true,
            'message' => 'Catatan progress berhasil diperbarui',
            'data' => [
                'progress' => $service->progress,
            ]
        ]);
    }
}
