<?php

namespace App\Http\Controllers\Api\User;

use App\Http\Controllers\Controller;
use App\Models\KategoriMaintenance;

class KategoriMaintenanceController extends Controller
{
    public function index()
    {
        $kategori = KategoriMaintenance::all();
        return response()->json($kategori);
    }
}
