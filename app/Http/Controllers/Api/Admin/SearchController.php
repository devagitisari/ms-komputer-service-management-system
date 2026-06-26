<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Service;
use App\Models\User;
use App\Models\Technician;
use App\Models\TechNote;
use App\Models\Payment;

class SearchController extends Controller
{
    public function search(Request $request)
    {
        $query = $request->input('q', '');
        
        if (strlen($query) < 2) {
            return response()->json([
                'services' => [],
                'customers' => [],
                'technicians' => [],
                'notes' => [],
                'payments' => []
            ]);
        }

        // Search Services
        $services = Service::with(['user', 'device', 'technician'])
            ->where(function($q) use ($query) {
                $q->where('kode_service', 'LIKE', "%{$query}%")
                  ->orWhere('keluhan', 'LIKE', "%{$query}%")
                  ->orWhere('merek', 'LIKE', "%{$query}%")
                  ->orWhere('tipe', 'LIKE', "%{$query}%");
            })
            ->limit(5)
            ->get()
            ->map(function($service) {
                return [
                    'id' => $service->id_service,
                    'code' => $service->kode_service,
                    'customer' => $service->user->nm_user ?? '-',
                    'device' => $service->device->nama_device ?? '-',
                    'issue' => $service->keluhan,
                    'status' => $service->status,
                    'type' => $service->jenis_service
                ];
            });

        // Search Customers
        $customers = User::where(function($q) use ($query) {
                $q->where('nm_user', 'LIKE', "%{$query}%")
                  ->orWhere('email_user', 'LIKE', "%{$query}%")
                  ->orWhere('telp_user', 'LIKE', "%{$query}%");
            })
            ->limit(5)
            ->get()
            ->map(function($user) {
                return [
                    'id' => $user->id_user,
                    'name' => $user->nm_user,
                    'email' => $user->email_user,
                    'phone' => $user->telp_user
                ];
            });

        // Search Technicians
        $technicians = Technician::where(function($q) use ($query) {
                $q->where('nm_teknisi', 'LIKE', "%{$query}%")
                  ->orWhere('email_teknisi', 'LIKE', "%{$query}%");
            })
            ->limit(5)
            ->get()
            ->map(function($tech) {
                return [
                    'id' => $tech->id_teknisi,
                    'name' => $tech->nm_teknisi,
                    'email' => $tech->email_teknisi,
                    'specialization' => $tech->spesialisasi ?? '-'
                ];
            });

        // Search Tech Notes
        $notes = TechNote::with(['service', 'technician'])
            ->where(function($q) use ($query) {
                $q->where('catatan', 'LIKE', "%{$query}%")
                  ->orWhere('solusi', 'LIKE', "%{$query}%");
            })
            ->limit(5)
            ->get()
            ->map(function($note) {
                return [
                    'id' => $note->id_note,
                    'issue' => $note->service->keluhan ?? '-',
                    'solution' => substr($note->solusi, 0, 100),
                    'technician' => $note->technician->nm_teknisi ?? '-',
                    'date' => $note->updated_at->format('d/m/Y')
                ];
            });

        // Search Payments
        $payments = Payment::with(['service.user'])
            ->where(function($q) use ($query) {
                $q->where('kode_pembayaran', 'LIKE', "%{$query}%")
                  ->orWhere('total_biaya', 'LIKE', "%{$query}%");
            })
            ->limit(5)
            ->get()
            ->map(function($payment) {
                return [
                    'id' => $payment->id_pembayaran,
                    'code' => $payment->kode_pembayaran,
                    'service_code' => $payment->service->kode_service ?? '-',
                    'customer' => $payment->service->user->nm_user ?? '-',
                    'amount' => $payment->total_biaya,
                    'status' => $payment->status_pembayaran
                ];
            });

        return response()->json([
            'services' => $services,
            'customers' => $customers,
            'technicians' => $technicians,
            'notes' => $notes,
            'payments' => $payments
        ]);
    }
}
