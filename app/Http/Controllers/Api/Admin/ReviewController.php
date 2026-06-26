<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Review;

class ReviewController extends Controller
{
    // 🔹 GET ALL REVIEW + FILTER + SUMMARY
    public function index(Request $request)
    {
        $query = Review::with([
            'service.user',
            'service.device',
            'service.technician'
        ]);

        // 🔍 filter rating
        if ($request->rating) {
            $query->where('rating', $request->rating);
        }

        // 🔍 filter teknisi
        if ($request->id_teknisi) {
            $query->whereHas('service', function ($q) use ($request) {
                $q->where('id_teknisi', $request->id_teknisi);
            });
        }

        // 🔍 search komentar
        if ($request->search) {
            $query->where('komentar', 'like', '%' . $request->search . '%');
        }

        $reviews = $query->latest()->paginate(10);

        // 🔥 SUMMARY (biar bisa dipakai dashboard)
        $avgRating = Review::avg('rating');
        $totalReview = Review::count();
        // Hitung kepuasan pelanggan (rating 4-5 bintang)
        $satisfiedCount = Review::where('rating', '>=', 4)->count();
        $satisfactionPercentage = $totalReview > 0 ? round(($satisfiedCount / $totalReview) * 100) : 0;

        return response()->json([
            'summary' => [
                'total_review' => $totalReview,
                'avg_rating' => round($avgRating, 1),
                'satisfaction_percentage' => $satisfactionPercentage,
                'satisfied_count' => $satisfiedCount
            ],
            'data' => $reviews
        ]);
    }

    // 🔹 DETAIL REVIEW
    public function show($id)
    {
        $review = Review::with([
            'service.user',
            'service.device',
            'service.technician'
        ])->find($id);

        if (!$review) {
            return response()->json([
                'message' => 'Review tidak ditemukan'
            ], 404);
        }

        return response()->json($review);
    }

    // 🔥 BONUS: RATING PER TEKNISI
    public function technicianRating($id)
    {
        $avg = Review::whereHas('service', function ($q) use ($id) {
            $q->where('id_teknisi', $id);
        })->avg('rating');

        return response()->json([
            'id_teknisi'     => $id,
            'average_rating' => round($avg, 1)
        ]);
    }

    // 🔹 MARK REVIEW AS TESTIMONIAL
    public function markTestimonial($id)
    {
        $review = Review::find($id);

        if (!$review) {
            return response()->json([
                'message' => 'Review tidak ditemukan'
            ], 404);
        }

        $review->is_positive = !$review->is_positive;
        $review->save();

        return response()->json([
            'message' => $review->is_positive ? 'Review ditandai positif' : 'Penandaan positif dihapus',
            'is_positive' => $review->is_positive
        ]);
    }

    // 🔹 MARK REVIEW FOR EVALUATION
    public function markEvaluation($id)
    {
        $review = Review::find($id);

        if (!$review) {
            return response()->json([
                'message' => 'Review tidak ditemukan'
            ], 404);
        }

        $review->is_negative = !$review->is_negative;
        $review->save();

        return response()->json([
            'message' => $review->is_negative ? 'Review ditandai negatif' : 'Penandaan negatif dihapus',
            'is_negative' => $review->is_negative
        ]);
    }
}
