<?php

namespace App\Http\Controllers\Api\Technician;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Review;
use Illuminate\Support\Facades\Auth;

class ReviewController extends Controller
{
    public function index(Request $request)
    {
        $technicianId = auth('technician')->id();

        $query = Review::with('service.user')
            ->whereHas('service', function ($q) use ($technicianId) {
                $q->where('id_teknisi', $technicianId);
            });

        // 🔍 filter rating
        if ($request->rating) {
            $query->where('rating', $request->rating);
        }

        $reviews = $query->latest()->get();

        // Total & avg dari semua review teknisi ini (tanpa filter)
        $allReviews = Review::whereHas('service', function ($q) use ($technicianId) {
            $q->where('id_teknisi', $technicianId);
        });

        return response()->json([
            'total' => $allReviews->count(),
            'avg_rating' => round($allReviews->avg('rating'), 1),
            'data' => $reviews
        ]);
    }
}
