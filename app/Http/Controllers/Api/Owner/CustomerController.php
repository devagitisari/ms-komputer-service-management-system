<?php

namespace App\Http\Controllers\Api\Owner;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;

class CustomerController extends Controller
{
    public function index(Request $request)
    {
        $query = User::query();

        // Search functionality
        if ($request->has('search') && $request->search !== '') {
            $search = $request->search;
            $query->where(function($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        $customers = $query->orderBy('created_at', 'desc')->get();

        return response()->json([
            'data' => $customers
        ]);
    }

    public function show($id)
    {
        $customer = User::findOrFail($id);
        
        return response()->json([
            'data' => $customer
        ]);
    }

    public function services($id)
    {
        $customer = User::findOrFail($id);
        
        $services = $customer->services()
            ->with(['kategoriMaintenance', 'technician', 'payment'])
            ->orderBy('created_at', 'desc')
            ->get();

        return response()->json([
            'data' => $services
        ]);
    }
}