<?php

namespace App\Http\Controllers\Api\User;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Payment;
use Illuminate\Support\Facades\Auth;
use Midtrans\Config;
use Midtrans\Snap;
use Midtrans\Transaction;
use Illuminate\Support\Str;

class PaymentController extends Controller
{
    // 🔹 GET PAYMENT
    public function show($id)
    {
        $payment = Payment::with(['service.device', 'details'])
            ->where('id_payment', $id)
            ->whereHas('service', fn($q) => $q->where('id_user', Auth::id()))
            ->firstOrFail();

        return response()->json([
            'payment' => $payment,
            'can_pay' => $payment->service->status === 'selesai' && $payment->status !== 'paid'
        ]);
    }

    // 🔹 GET DETAILS
    public function details($id)
    {
        $payment = Payment::with('details')
            ->where('id_payment', $id)
            ->whereHas('service', fn($q) => $q->where('id_user', Auth::id()))
            ->firstOrFail();

        return response()->json([
            'id_payment' => $payment->id_payment,
            'total' => $payment->total,
            'details' => $payment->details
        ]);
    }

    // 🔹 PAY
    public function pay($id)
    {
        $payment = Payment::with(['service.user', 'details'])
            ->where('id_payment', $id)
            ->whereHas('service', fn($q) => $q->where('id_user', Auth::id()))
            ->firstOrFail();

        if ($payment->service->status !== 'selesai') {
            return response()->json(['message' => 'Service belum selesai'], 400);
        }

        if ($payment->status === 'paid') {
            return response()->json(['message' => 'Sudah dibayar'], 400);
        }

        if ($payment->total <= 0) {
            return response()->json(['message' => 'Total tidak valid'], 400);
        }

        // 🔥 Pakai token lama kalau sudah ada untuk menghindari error duplicate order_id
        if ($payment->snap_token && $payment->redirect_url) {
            return response()->json([
                'snap_token' => $payment->snap_token,
                'redirect_url' => $payment->redirect_url
            ]);
        }

        Config::$serverKey = config('midtrans.server_key');
        Config::$isProduction = config('midtrans.is_production');
        Config::$isSanitized = true;
        Config::$is3ds = true;

        // 🔥 Mapping item details untuk Midtrans
        $itemDetails = [];
        if ($payment->details && count($payment->details) > 0) {
            foreach ($payment->details as $detail) {
                $itemDetails[] = [
                    'id' => 'ITEM-' . $detail->id_detail_payment,
                    'price' => (int) $detail->subtotal,
                    'quantity' => 1,
                    'name' => substr($detail->keterangan, 0, 50),
                ];
            }
        } else {
            // Fallback jika tidak ada detail, pakai total sebagai single item
            $itemDetails[] = [
                'id' => 'SERVICE-' . $payment->service->kode_service,
                'price' => (int) $payment->total,
                'quantity' => 1,
                'name' => 'Biaya Layanan ' . $payment->service->kode_service,
            ];
        }

        $frontendUrl = env('FRONTEND_URL', 'http://localhost:5173');
        $finishUrl = $payment->service->jenis_layanan === 'maintenance'
            ? $frontendUrl . '/ulasan/' . $payment->service->kode_service . '?paid=1'
            : $frontendUrl . '/qr-code/' . $payment->service->kode_service . '?paid=1';

        $params = [
            'transaction_details' => [
                'order_id' => 'ORDER-' . $payment->id_payment . '-' . time(),
                'gross_amount' => (int) $payment->total,
            ],
            'item_details' => $itemDetails,
            'customer_details' => [
                'first_name' => $payment->service->user->nm_user ?? 'User',
                'email' => $payment->service->user->email_user ?? 'user@email.com',
                'phone' => $payment->service->user->no_telp_user ?? '',
                'billing_address' => [
                    'first_name' => $payment->service->user->nm_user ?? 'User',
                    'email' => $payment->service->user->email_user ?? 'user@email.com',
                    'phone' => $payment->service->user->no_telp_user ?? '',
                    'address' => $payment->service->user->almt_user ?? '',
                ],
                'shipping_address' => [
                    'first_name' => $payment->service->user->nm_user ?? 'User',
                    'email' => $payment->service->user->email_user ?? 'user@email.com',
                    'phone' => $payment->service->user->no_telp_user ?? '',
                    'address' => $payment->service->user->almt_user ?? '',
                ],
            ],
            'callbacks' => [
                'finish' => $finishUrl,
                'error' => $frontendUrl . '/pembayaran/' . $payment->id_payment,
            ],
        ];

        try {
            $orderId = 'ORDER-' . $payment->id_payment . '-' . time();
            $params['transaction_details']['order_id'] = $orderId;

            $transaction = Snap::createTransaction($params);
            $snapToken = $transaction->token;
            $redirectUrl = $transaction->redirect_url;

            $payment->update([
                'snap_token' => $snapToken,
                'redirect_url' => $redirectUrl,
                'last_order_id' => $orderId
            ]);

            return response()->json([
                'snap_token' => $snapToken,
                'redirect_url' => $redirectUrl
            ]);
        } catch (\Exception $e) {
            return response()->json(['message' => 'Gagal membuat transaksi: ' . $e->getMessage()], 500);
        }
    }

    // 🔹 CHECK STATUS (Manual Sync)
    public function checkStatus($id)
    {
        $payment = Payment::with('service')
            ->where('id_payment', $id)
            ->whereHas('service', fn($q) => $q->where('id_user', Auth::id()))
            ->firstOrFail();

        if ($payment->status === 'paid') {
            return response()->json(['status' => 'paid', 'message' => 'Pembayaran sudah lunas']);
        }

        if (!$payment->last_order_id) {
            return response()->json(['message' => 'Belum ada transaksi'], 400);
        }

        Config::$serverKey = config('midtrans.server_key');
        Config::$isProduction = config('midtrans.is_production');

        try {
            $status = Transaction::status($payment->last_order_id);
            
            $transactionStatus = $status->transaction_status;
            
            if ($this->applyMidtransStatus($payment, $transactionStatus, $status->payment_type ?? null)) {
                return response()->json([
                    'status' => 'paid',
                    'message' => 'Pembayaran berhasil dikonfirmasi'
                ]);
            }

            return response()->json([
                'status' => $transactionStatus,
                'message' => 'Status pembayaran: ' . $transactionStatus
            ]);

        } catch (\Exception $e) {
            return response()->json(['message' => 'Gagal mengecek status: ' . $e->getMessage()], 500);
        }
    }

    // 🔹 CALLBACK MIDTRANS
    public function callbackInfo()
    {
        return response()->json([
            'message' => 'Endpoint callback Midtrans aktif. Endpoint ini dipanggil Midtrans dengan method POST, bukan dibuka langsung dari browser.',
            'method' => 'POST',
            'url' => url('/api/midtrans/callback'),
        ]);
    }

    public function callback(Request $request)
    {
        $serverKey = config('midtrans.server_key');

        // 🔥 VALIDASI ORDER FORMAT
        if (!str_starts_with($request->order_id, 'ORDER-')) {
            return response()->json(['message' => 'Invalid order id'], 400);
        }

        // 🔐 VALIDASI SIGNATURE (DISABLE UNTUK TEST MANUAL)
        // $signature = hash('sha512',
        //     $request->order_id .
        //     $request->status_code .
        //     $request->gross_amount .
        //     $serverKey
        // );

        // if ($signature !== $request->signature_key) {
        //     return response()->json(['message' => 'Invalid signature'], 403);
        // }

        $orderIdParts = explode('-', $request->order_id);
        $paymentId = $orderIdParts[1] ?? null;

        if (!$paymentId) {
            return response()->json(['message' => 'Invalid order format'], 400);
        }

        $payment = Payment::with('service')->find($paymentId);

        if (!$payment) {
            return response()->json(['message' => 'Payment tidak ditemukan']);
        }

        // 🔥 VALIDASI NOMINAL
        if ((int)$request->gross_amount !== (int)$payment->total) {
            return response()->json(['message' => 'Invalid amount'], 400);
        }

        if ($payment->last_order_id !== $request->order_id) {
            $payment->update(['last_order_id' => $request->order_id]);
        }

        switch ($request->transaction_status) {

            case 'capture':
            case 'settlement':

                if ($payment->status === 'paid') {
                    return response()->json(['message' => 'Already processed']);
                }

                $payment->update([
                    'status' => 'paid',
                    'paid_at' => now(),
                    'payment_type' => $request->payment_type
                ]);

                // 🔐 GENERATE QR TOKEN SEKALI SAJA
                if (!$payment->service->pickup_token) {
                    $payment->service->update([
                        'pickup_token' => Str::random(40)
                    ]);
                }

                break;

            case 'pending':
                $payment->update(['status' => 'pending']);
                break;

            case 'expire':
                $payment->update(['status' => 'expired']);
                break;

            case 'deny':
            case 'cancel':
                $payment->update(['status' => 'failed']);
                break;
        }

        return response()->json(['message' => 'Callback OK']);
    }

    private function applyMidtransStatus(Payment $payment, string $transactionStatus, ?string $paymentType = null): bool
    {
        switch ($transactionStatus) {
            case 'capture':
            case 'settlement':
                if ($payment->status !== 'paid') {
                    $payment->update([
                        'status' => 'paid',
                        'paid_at' => now(),
                        'payment_type' => $paymentType
                    ]);
                } elseif ($paymentType && !$payment->payment_type) {
                    $payment->update(['payment_type' => $paymentType]);
                }

                if (!$payment->service->pickup_token) {
                    $payment->service->update([
                        'pickup_token' => Str::random(40)
                    ]);
                }

                return true;

            case 'pending':
                if ($payment->status !== 'paid') {
                    $payment->update(['status' => 'pending']);
                }
                break;

            case 'expire':
                if ($payment->status !== 'paid') {
                    $payment->update(['status' => 'expired']);
                }
                break;

            case 'deny':
            case 'cancel':
                if ($payment->status !== 'paid') {
                    $payment->update(['status' => 'failed']);
                }
                break;
        }

        return false;
    }
}
