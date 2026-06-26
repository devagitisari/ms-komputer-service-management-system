<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Service;

class CustomerController extends Controller
{
    // 🔹 GET ALL CUSTOMER
    public function index(Request $request)
    {
        $query = User::query();

        // 🔍 search nama / email
        if ($request->search) {
            $query->where('nm_user', 'like', '%' . $request->search . '%')
                ->orWhere('email_user', 'like', '%' . $request->search . '%');
        }

        $customers = $query->latest()->paginate(10);

        return response()->json($customers);
    }

    // 🔹 DETAIL CUSTOMER
    public function show($id)
    {
        $user = User::find($id);

        if (!$user) {
            return response()->json([
                'message' => 'User tidak ditemukan'
            ], 404);
        }

        return response()->json($user);
    }

    // 🔥 RIWAYAT SERVICE CUSTOMER
    public function services($id)
    {
        $services = Service::with([
            'device',
            'technician',
            'payment',
            'review'
        ])
            ->where('id_user', $id)
            ->latest()
            ->get();

        return response()->json([
            'total' => $services->count(),
            'data' => $services
        ]);
    }
}
