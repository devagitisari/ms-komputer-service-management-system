<?php

namespace App\Http\Controllers\Api\Technician;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\TechNote;
use App\Models\Technician;
use App\Models\Service;

class TechNoteController extends Controller
{
    // 🔹 LIST NOTE (per teknisi)
    public function index()
    {
        $technicianId = auth('technician')->id();

        $notes = TechNote::with([
            'service:id_service,kode_service',
            'technician:id_teknisi,nm_teknisi'
        ])
        ->where('id_teknisi', $technicianId)
        ->latest()
        ->get();

        return response()->json([
            'total' => $notes->count(),
            'data' => $notes
        ]);
    }

    // 🔹 CREATE NOTE
    public function store(Request $request)
    {
        $technicianId = auth('technician')->id();

        $request->validate([
            'id_service' => 'required|exists:service,id_service',
            'judul' => 'required|string|max:255',
            'kategori' => 'required|string|in:Hardware,Software,Maintenance,Networking,Upgrade',
            'solusi' => 'required|string'
        ]);

        // ❌ pastikan teknisi assigned ke service
        $service = Service::where('id_service', $request->id_service)
            ->where('id_teknisi', $technicianId)
            ->firstOrFail();

        $note = TechNote::create([
            'id_service' => $service->id_service,
            'id_teknisi' => $technicianId,
            'judul' => $request->judul,
            'kategori' => $request->kategori,
            'solusi' => $request->solusi
        ]);

        return response()->json([
            'message' => 'Catatan berhasil dibuat',
            'data' => $note
        ]);
    }

    // 🔹 UPDATE NOTE
    public function update(Request $request, $id)
    {
        $technicianId = auth('technician')->id();

        $note = TechNote::where('id', $id)
            ->where('id_teknisi', $technicianId)
            ->firstOrFail();

        $note->update($request->only('judul', 'kategori', 'solusi'));

        return response()->json([
            'message' => 'Catatan berhasil diupdate',
            'data' => $note
        ]);
    }

    // 🔹 DELETE NOTE
    public function destroy($id)
    {
        $technicianId = auth('technician')->id();

        $note = TechNote::where('id', $id)
            ->where('id_teknisi', $technicianId)
            ->firstOrFail();

        $note->delete();

        return response()->json([
            'message' => 'Catatan berhasil dihapus'
        ]);
    }
}
