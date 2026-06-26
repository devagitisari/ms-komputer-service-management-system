<?php

namespace App\Http\Controllers\Api\Owner;

use App\Http\Controllers\Controller;
use App\Models\Review;
use App\Models\Technician;
use Illuminate\Http\Request;

class ReviewController extends Controller
{
    public function index(Request $request)
    {
        $query = Review::with(['user', 'service.kategoriMaintenance', 'service.technician']);

        // Filter by rating
        if ($request->has('rating') && $request->rating !== '') {
            $query->where('rating', $request->rating);
        }

        // Search functionality
        if ($request->has('search') && $request->search !== '') {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('comment', 'like', "%{$search}%")
                  ->orWhereHas('user', function($userQuery) use ($search) {
                      $userQuery->where('name', 'like', "%{$search}%");
                  });
            });
        }

        $reviews = $query->orderBy('created_at', 'desc')->get();

        return response()->json([
            'data' => $reviews
        ]);
    }

    public function show($id)
    {
        $review = Review::with(['user', 'service.kategoriMaintenance', 'service.technician'])->findOrFail($id);

        return response()->json([
            'data' => $review
        ]);
    }

    //ini ada yang aku ediittt
    public function technicianRating($id)
    {
        $technician = Technician::findOrFail($id);

        $reviews = Review::whereHas('service', function ($query) use ($id) {
            $query->where('id_teknisi', $id);
        })->get();

        $averageRating   = $reviews->avg('rating') ?? 0;
        $totalReviews    = $reviews->count();
        $totalServices   = \App\Models\Service::where('id_teknisi', $id)->count();

        $ratingDistribution = [];
        for ($i = 1; $i <= 5; $i++) {
            $ratingDistribution[$i] = $reviews->where('rating', $i)->count();
        }

        return response()->json([
            'technician'          => $technician,
            'average_rating'      => round($averageRating, 2),
            'total_reviews'       => $totalReviews,
            'total_services'      => $totalServices,
            'rating_distribution' => $ratingDistribution,
            'reviews'             => $reviews->load(['user', 'service']),
        ]);
    }
}