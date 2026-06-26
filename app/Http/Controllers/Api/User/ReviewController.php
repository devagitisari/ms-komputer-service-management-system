<?php

namespace App\Http\Controllers\Api\User;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Review;
use App\Models\Service;
use Illuminate\Support\Facades\Auth;

class ReviewController extends Controller
{
    // 🔹 POST review
    public function store(Request $request)
    {
        try {
            $request->validate([
                'id_service' => 'required|exists:service,id_service',
                'rating' => 'required|integer|between:1,5',
                'komentar' => 'required|string'
            ]);

            $service = Service::with(['payment', 'review'])
                ->where('id_service', $request->id_service)
                ->where('id_user', Auth::id())
                ->first();

            if (!$service) {
                return response()->json([
                    'message' => 'Service tidak ditemukan atau bukan milik Anda'
                ], 404);
            }

            // 🔥 boleh review kalau selesai ATAU sudah diambil
            if (!in_array($service->status, ['selesai', 'diambil'])) {
                return response()->json([
                    'message' => 'Service belum selesai. Status saat ini: ' . $service->status
                ], 400);
            }

            // 🔥 WAJIB SUDAH BAYAR
            if (!$service->payment || $service->payment->status !== 'paid') {
                return response()->json([
                    'message' => 'Silakan lakukan pembayaran terlebih dahulu'
                ], 400);
            }

            // ❌ hanya boleh sekali
            if ($service->review) {
                return response()->json([
                    'message' => 'Service sudah direview'
                ], 400);
            }

            $review = Review::create([
                'id_service' => $service->id_service,
                'id_user'    => Auth::id(),
                'rating'     => $request->rating,
                'komentar'   => $request->komentar,
            ]);

            return response()->json([
                'message' => 'Review berhasil dikirim',
                'data' => $review
            ]);
        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'message' => 'Validasi gagal',
                'errors' => $e->errors()
            ], 422);
        } catch (\Exception $e) {
            return response()->json([
                'message' => 'Terjadi kesalahan: ' . $e->getMessage()
            ], 500);
        }
    }

    // 🔹 GET review per service
    public function show($code)
    {
        $service = Service::with('review')
            ->where('kode_service', $code)
            ->where('id_user', Auth::id())
            ->firstOrFail();

        return response()->json([
            'review' => $service->review
        ]);
    }

    // 🔹 GET latest reviews (public - untuk homepage)
    public function latest()
    {
        $reviews = Review::with(['user:id_user,nm_user', 'service:id_service,kode_service'])
            ->where('is_positive', true)
            ->orderBy('created_at', 'desc')
            ->limit(6)
            ->get()
            ->map(function ($review) {
                return [
                    'id' => $review->id_review,
                    'rating' => $review->rating,
                    'komentar' => $review->komentar,
                    'user_name' => $review->user->nm_user ?? 'Anonymous',
                    'service_code' => $review->service->kode_service ?? '-',
                    'created_at' => $review->created_at->format('d M Y'),
                ];
            });

        return response()->json([
            'data' => $reviews
        ]);
    }
}
