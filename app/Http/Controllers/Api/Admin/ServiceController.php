<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Service;
use App\Models\Payment;
use App\Models\PaymentDetail;
use App\Models\ServiceProgress;
use App\Models\Technician;
use Illuminate\Support\Facades\DB;

class ServiceController extends Controller
{
    public function technicians()
    {
        $technicians = Technician::select('id_teknisi', 'nm_teknisi', 'email_teknisi', 'spesialis_teknisi', 'no_telp_teknisi', 'profile_picture')
            ->orderBy('nm_teknisi')
            ->get();

        return response()->json([
            'data' => $technicians
        ]);
    }

    public function index(Request $request)
    {
        $query = Service::with(['user', 'device', 'technician', 'kategoriMaintenance']);

        // 🔍 STATUS
        if ($request->status) {
            $query->where('status', $request->status);
        }

        // 🔍 SEARCH GLOBAL (kode + nama user)
        if ($request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('kode_service', 'like', '%' . $request->search . '%')
                    ->orWhereHas('user', function ($u) use ($request) {
                        $u->where('nm_user', 'like', '%' . $request->search . '%');
                    });
            });
        }

        // 🔍 FILTER TEKNISI
        if ($request->id_teknisi) {
            $query->where('id_teknisi', $request->id_teknisi);
        }

        // 🔍 FILTER TANGGAL
        if ($request->date) {
            $query->whereDate('created_at', $request->date);
        }

        // 🔍 RANGE TANGGAL
        if ($request->start_date && $request->end_date) {
            $query->whereBetween('created_at', [
                $request->start_date,
                $request->end_date
            ]);
        }

        return response()->json(
            $query->latest()->paginate(10)
        );
    }

    // 🔹 DETAIL SERVICE
    public function show($id)
    {
        $service = Service::with([
            'user',
            'device',
            'technician',
            'progress',
            'payment.details',
            'kategoriMaintenance'
        ])->find($id);

        if (!$service) {
            return response()->json([
                'message' => 'Service tidak ditemukan'
            ], 404);
        }

        return response()->json($service);
    }

    public function approval(Request $request, $id)
    {
        $request->validate([
            'status' => 'required|in:disetujui,ditolak',
            'catatan' => 'nullable|string'
        ]);

        $service = Service::find($id);

        if (!$service) {
            return response()->json([
                'message' => 'Service tidak ditemukan'
            ], 404);
        }

        // 🔥 hanya boleh dari "menunggu"
        if ($service->status !== 'menunggu') {
            return response()->json([
                'message' => 'Service sudah diproses sebelumnya'
            ], 400);
        }

        $updateData = [
            'status'      => $request->status,
            'catatan'     => $request->catatan,
            'id_admin'    => auth('admin')->id(),
            'approved_at' => now(),
        ];

        // 🔥 Generate kode_service untuk disetujui DAN ditolak
        if ($request->status === 'disetujui') {
            // Prefix berbeda untuk service dan maintenance
            $prefix = $service->jenis_layanan === 'maintenance' ? 'MNT' : 'SRV';
            $updateData['kode_service'] = $prefix . strtoupper(uniqid());

            // 🔹 Auto create progress "Disetujui"
            $approvedAt = now();
            $updateData['approved_at'] = $approvedAt;

            $service->update($updateData);

            $progress = new ServiceProgress([
                'id_service' => $service->id_service,
                'status' => 'Disetujui',
                'catatan' => 'Pengajuan service Anda telah disetujui oleh admin'
            ]);
            $progress->save();
            $progress->created_at = $approvedAt;
            $progress->save();
        } else {
            // Status ditolak - tetap generate kode dengan prefix REJ
            $prefix = 'REJ';
            $updateData['kode_service'] = $prefix . strtoupper(uniqid());

            $service->update($updateData);

            // Create progress untuk ditolak
            $progress = new ServiceProgress([
                'id_service' => $service->id_service,
                'status' => 'Ditolak',
                'catatan' => $request->catatan ?: 'Pengajuan service Anda ditolak oleh admin'
            ]);
            $progress->save();
        }

        return response()->json([
            'message' => 'Approval berhasil',
            'service' => $service
        ]);
    }

    public function assign(Request $request, $id)
    {
        $request->validate([
            'id_teknisi' => 'required|exists:teknisi,id_teknisi',
            'items' => 'required|array|min:1',
            'items.*.kategori_biaya' => 'required|in:pemeriksaan,perbaikan,sparepart',
            'items.*.keterangan' => 'required|string',
            'items.*.price' => 'required|numeric|min:0',
            'items.*.qty' => 'required|integer|min:1'
        ]);

        DB::beginTransaction();

        try {
            $service = Service::lockForUpdate()->find($id);

            if (!$service) {
                return response()->json([
                    'message' => 'Service tidak ditemukan'
                ], 404);
            }

            // ❌ kalau ditolak
            if ($service->status === 'ditolak') {
                return response()->json([
                    'message' => 'Service ditolak, tidak bisa diproses'
                ], 400);
            }

            // 🔥 harus disetujui dulu
            if ($service->status !== 'disetujui') {
                return response()->json([
                    'message' => 'Service belum disetujui'
                ], 400);
            }

            // ❌ sudah assign
            if ($service->id_teknisi) {
                return response()->json([
                    'message' => 'Service sudah di-assign'
                ], 400);
            }

            // ❌ sudah ada payment
            if ($service->payment) {
                return response()->json([
                    'message' => 'Payment sudah ada'
                ], 400);
            }

            // 🔹 assign teknisi
            $assignedAt = now();
            $service->update([
                'id_teknisi'  => $request->id_teknisi,
                'status'      => 'ditugaskan',
                'assigned_at' => $assignedAt,
            ]);

            // 🔹 create progress otomatis dengan timestamp assigned_at
            $progress = new ServiceProgress([
                'id_service' => $service->id_service,
                'status' => 'Teknisi Ditugaskan',
                'catatan' => 'Teknisi telah ditugaskan untuk menangani perbaikan Anda'
            ]);
            $progress->save();
            // Update created_at to match assigned_at
            $progress->created_at = $assignedAt;
            $progress->save();

            // 🔹 buat payment
            $payment = Payment::create([
                'id_service' => $service->id_service,
                'metode' => 'midtrans',
                'total' => 0,
                'status' => 'pending'
            ]);

            $total = 0;

            foreach ($request->items as $item) {
                $subtotal = $item['price'] * $item['qty'];

                PaymentDetail::create([
                    'id_payment' => $payment->id_payment,
                    'id_service' => $service->id_service,
                    'kategori_biaya' => $item['kategori_biaya'],
                    'keterangan' => $item['keterangan'],
                    'price' => $item['price'],
                    'qty' => $item['qty'],
                    'subtotal' => $subtotal
                ]);

                $total += $subtotal;
            }

            // 🔹 update total
            $payment->update([
                'total' => $total
            ]);

            DB::commit();

            return response()->json([
                'message' => 'Assign teknisi & biaya berhasil',
                'service' => $service,
                'payment' => $payment->load('details')
            ]);
        } catch (\Exception $e) {
            DB::rollBack();

            return response()->json([
                'message' => 'Terjadi kesalahan',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function updateTechnician(Request $request, $id)
    {
        $request->validate([
            'id_teknisi' => 'required|exists:teknisi,id_teknisi'
        ]);

        DB::beginTransaction();

        try {
            $service = Service::lockForUpdate()->find($id);

            if (!$service) {
                return response()->json([
                    'message' => 'Service tidak ditemukan'
                ], 404);
            }

            // ❌ kalau ditolak
            if ($service->status === 'ditolak') {
                return response()->json([
                    'message' => 'Service ditolak, tidak bisa diproses'
                ], 400);
            }

            // 🔥 harus disetujui dulu
            if ($service->status !== 'disetujui' && $service->status !== 'ditugaskan') {
                return response()->json([
                    'message' => 'Service belum disetujui'
                ], 400);
            }

            $oldTechnicianId = $service->id_teknisi;
            $newTechnicianId = $request->id_teknisi;

            // Jika teknisi sama, tidak perlu update
            if ($oldTechnicianId == $newTechnicianId) {
                return response()->json([
                    'message' => 'Teknisi yang dipilih sama dengan teknisi saat ini',
                    'service' => $service
                ]);
            }

            // Update teknisi
            $assignedAt = now();

            $service->update([
                'id_teknisi'  => $newTechnicianId,
                'status'      => 'ditugaskan',
                'assigned_at' => $assignedAt,
            ]);

            // Penugasan pertama
            if (!$oldTechnicianId) {

                $progress = new ServiceProgress([
                    'id_service' => $service->id_service,
                    'status'     => 'Ditugaskan',
                    'catatan'    => 'Teknisi telah ditugaskan untuk menangani perbaikan Anda'
                ]);

                $progress->save();
                $progress->created_at = $assignedAt;
                $progress->save();

            } else {

                // Jika teknisi diganti
                $progress = new ServiceProgress([
                    'id_service' => $service->id_service,
                    'status'     => 'Teknisi Diubah',
                    'catatan'    => 'Teknisi yang menangani perbaikan telah diubah'
                ]);

                $progress->save();
            }
            DB::commit();

            return response()->json([
                'message' => 'Teknisi berhasil diupdate',
                'service' => $service->load('technician')
            ]);
        } catch (\Exception $e) {
            DB::rollBack();

            return response()->json([
                'message' => 'Terjadi kesalahan',
                'error' => $e->getMessage()
            ], 500);
        }
    }

    public function updateCatatan(Request $request, $id)
    {
        $request->validate([
            'catatan' => 'nullable|string'
        ]);

        $service = Service::find($id);

        if (!$service) {
            return response()->json([
                'message' => 'Service tidak ditemukan'
            ], 404);
        }

        $service->update([
            'catatan' => $request->catatan
        ]);

        return response()->json([
            'message' => 'Catatan berhasil diupdate',
            'service' => $service
        ]);
    }

    // AKU TMBHIN UPDATE-PAYMENT
        public function updatePayment(Request $request, $id)
    {
        $request->validate([
            'items' => 'required|array|min:1',
            'items.*.kategori_biaya' => 'required|in:pemeriksaan,perbaikan,sparepart',
            'items.*.keterangan' => 'required|string',
            'items.*.price' => 'required|numeric|min:0',
            'items.*.qty' => 'required|integer|min:1'
        ]);

        DB::beginTransaction();

        try {
            $service = Service::with('payment.details')->find($id);

            if (!$service) {
                return response()->json(['message' => 'Service tidak ditemukan'], 404);
            }

            if ($service->status === 'ditolak') {
                return response()->json(['message' => 'Service ditolak, tidak bisa diproses'], 400);
            }

            // Buat payment jika belum ada
            $payment = $service->payment ?? Payment::create([
                'id_service' => $service->id_service,
                'metode'     => 'midtrans',
                'total'      => 0,
                'status'     => 'pending',
            ]);

            $total = 0;

            foreach ($request->items as $item) {
                $subtotal = $item['price'] * $item['qty'];

                PaymentDetail::updateOrCreate(
                    [
                        'id_payment'     => $payment->id_payment,
                        'kategori_biaya' => $item['kategori_biaya'],
                    ],
                    [
                        'id_service'     => $service->id_service,
                        'keterangan'     => $item['keterangan'],
                        'price'          => $item['price'],
                        'qty'            => $item['qty'],
                        'subtotal'       => $subtotal,
                    ]
                );

                $total += $subtotal;
            }

            $payment->update(['total' => $total]);

            DB::commit();

            return response()->json([
                'message' => 'Rincian biaya berhasil diperbarui',
                'payment' => $payment->load('details'),
            ]);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Terjadi kesalahan', 'error' => $e->getMessage()], 500);
        }
    }
}
