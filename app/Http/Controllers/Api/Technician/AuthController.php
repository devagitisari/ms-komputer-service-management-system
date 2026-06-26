<?php

namespace App\Http\Controllers\Api\Technician;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Technician;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'email_teknisi' => 'required|email',
            'pw_teknisi' => 'required'
        ]);

        $technician = Technician::where('email_teknisi', $request->email_teknisi)->first();

        if (!$technician || !Hash::check($request->pw_teknisi, $technician->pw_teknisi)) {
            return response()->json([
                'message' => 'Email atau password salah'
            ], 401);
        }

        $token = $technician->createToken('technician-token')->plainTextToken;

        return response()->json([
            'message' => 'Login berhasil',
            'technician' => $technician,
            'token' => $token
        ]);
    }

    public function profile()
    {
        /** @var \App\Models\Technician|null $user */
        $user = Auth::user();

        if (!$user) {
            return response()->json([
                'message' => 'Unauthenticated'
            ], 401);
        }

        return response()->json([
            'id_teknisi' => $user->id_teknisi,
            'nm_teknisi' => $user->nm_teknisi,
            'email_teknisi' => $user->email_teknisi,
            'spesialis_teknisi' => $user->spesialis_teknisi,
            'no_telp_teknisi' => $user->no_telp_teknisi,
            'profile_picture' => $user->profile_picture ? url('storage/' . $user->profile_picture) : null,
            'created_at' => $user->created_at,
        ]);
    }

    public function update(Request $request)
    {
        /** @var \App\Models\Technician|null $user */
        $user = auth('technician')->user();

        if (!$user) {
            return response()->json([
                'message' => 'Unauthenticated'
            ], 401);
        }

        $request->validate([
            'nm_teknisi'       => 'sometimes|required|string',
            'no_telp_teknisi'  => 'nullable|string',
            'spesialis_teknisi'=> 'nullable|string',
        ]);

        $user->fill($request->only([
            'nm_teknisi',
            'no_telp_teknisi',
            'spesialis_teknisi',
        ]))->save();

        return response()->json([
            'message'    => 'Profil berhasil diupdate',
            'technician' => $user
        ]);
    }

    public function uploadPicture(Request $request)
    {
        $request->validate([
            'profile_picture' => 'required|image|mimes:jpeg,png,jpg'
        ]);

        /** @var \App\Models\Technician $technician */
        $technician = auth('technician')->user();

        if (!$technician) {
            return response()->json([
                'message' => 'Teknisi tidak terautentikasi'
            ], 401);
        }

        // Delete old profile picture if exists
        if ($technician->profile_picture) {
            \Storage::disk('public')->delete($technician->profile_picture);
        }

        // Store new profile picture
        $path = $request->file('profile_picture')->store('profile_pictures', 'public');

        $technician->update([
            'profile_picture' => $path
        ]);

        return response()->json([
            'message' => 'Foto profil berhasil diupload',
            'profile_picture_url' => url('storage/' . $path)
        ]);
    }

    public function logout()
    {
        /** @var \App\Models\Technician|null $user */
        $user = Auth::user();

        if ($user) {
            $user->tokens()->delete();
        }

        return response()->json([
            'message' => 'Logout berhasil'
        ]);
    }
}
