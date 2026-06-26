<?php

namespace App\Http\Controllers\Api\Owner;

use App\Http\Controllers\Controller;
use App\Models\Admin;
use App\Models\Technician;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class KaryawanController extends Controller
{
    // ── GET semua karyawan (admin + teknisi) ─────────────────────────────────
    public function index()
    {
        $admins = Admin::select('id_admin as id', 'nm_admin as nama', 'email_admin as email', 'profile_picture')
            ->get()
            ->map(fn($a) => array_merge($a->toArray(), [
                'posisi' => 'admin',
                'status' => 'aktif',
            ]));

        $teknisi = Technician::select('id_teknisi as id', 'nm_teknisi as nama', 'email_teknisi as email', 'spesialis_teknisi', 'no_telp_teknisi', 'profile_picture')
            ->get()
            ->map(fn($t) => array_merge($t->toArray(), [
                'posisi' => 'teknisi',
                'status' => 'aktif',
            ]));

        $all = $admins->concat($teknisi)->values();

        return response()->json([
            'data'  => $all,
            'total' => $all->count(),
        ]);
    }

    // ── POST tambah karyawan baru ─────────────────────────────────────────────
    public function store(Request $request)
    {
        $request->validate([
            'nama'    => 'required|string|max:255',
            'email'   => 'required|email',
            'posisi'  => 'required|in:admin,teknisi',
            'password' => 'required|string|min:6',
            'spesialis' => 'nullable|string',
            'no_telp'   => 'nullable|string',
        ]);

        if ($request->posisi === 'admin') {
            $request->validate(['email' => 'unique:admin,email_admin']);

            $karyawan = Admin::create([
                'nm_admin'    => $request->nama,
                'email_admin' => $request->email,
                'pw_admin'    => Hash::make($request->password),
            ]);

            return response()->json([
                'message' => 'Admin berhasil ditambahkan',
                'data'    => array_merge($karyawan->toArray(), ['posisi' => 'admin', 'status' => 'aktif']),
            ], 201);
        }

        // teknisi
        $request->validate(['email' => 'unique:teknisi,email_teknisi']);

        $karyawan = Technician::create([
            'nm_teknisi'       => $request->nama,
            'email_teknisi'    => $request->email,
            'pw_teknisi'       => Hash::make($request->password),
            'spesialis_teknisi' => $request->spesialis,
            'no_telp_teknisi'  => $request->no_telp,
        ]);

        return response()->json([
            'message' => 'Teknisi berhasil ditambahkan',
            'data'    => array_merge($karyawan->toArray(), ['posisi' => 'teknisi', 'status' => 'aktif']),
        ], 201);
    }

    // ── PUT update karyawan ───────────────────────────────────────────────────
    public function update(Request $request, $posisi, $id)
    {
        $request->validate([
            'nama'      => 'required|string|max:255',
            'email'     => 'required|email',
            'spesialis' => 'nullable|string',
            'no_telp'   => 'nullable|string',
        ]);

        if ($posisi === 'admin') {
            $admin = Admin::findOrFail($id);
            $request->validate(['email' => 'unique:admin,email_admin,' . $id . ',id_admin']);

            $admin->update([
                'nm_admin'    => $request->nama,
                'email_admin' => $request->email,
            ]);

            return response()->json([
                'message' => 'Data admin berhasil diperbarui',
                'data'    => array_merge($admin->toArray(), ['posisi' => 'admin', 'status' => 'aktif']),
            ]);
        }

        // teknisi
        $teknisi = Technician::findOrFail($id);
        $request->validate(['email' => 'unique:teknisi,email_teknisi,' . $id . ',id_teknisi']);

        $teknisi->update([
            'nm_teknisi'        => $request->nama,
            'email_teknisi'     => $request->email,
            'spesialis_teknisi' => $request->spesialis,
            'no_telp_teknisi'   => $request->no_telp,
        ]);

        return response()->json([
            'message' => 'Data teknisi berhasil diperbarui',
            'data'    => array_merge($teknisi->toArray(), ['posisi' => 'teknisi', 'status' => 'aktif']),
        ]);
    }

    // ── DELETE hapus karyawan ─────────────────────────────────────────────────
    public function destroy($posisi, $id)
    {
        if ($posisi === 'admin') {
            Admin::findOrFail($id)->delete();
            return response()->json(['message' => 'Admin berhasil dihapus']);
        }

        Technician::findOrFail($id)->delete();
        return response()->json(['message' => 'Teknisi berhasil dihapus']);
    }
}
