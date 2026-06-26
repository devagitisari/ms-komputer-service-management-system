<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\TechNote;

class TechNoteController extends Controller
{
    public function index(Request $request)
    {
        $query = TechNote::with(['service.user', 'technician']);

        if ($request->id_service) {
            $query->where('id_service', $request->id_service);
        }

        $notes = $query->latest()->get();

        return response()->json($notes);
    }

    public function show($id)
    {
        $note = TechNote::with(['service.user', 'technician'])
            ->findOrFail($id);

        return response()->json($note);
    }
}
