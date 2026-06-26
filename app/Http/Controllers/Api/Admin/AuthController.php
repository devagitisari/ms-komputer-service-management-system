<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Admin;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'email_admin' => 'required|email',
            'pw_admin' => 'required'
        ]);

        $admin = Admin::where('email_admin', $request->email_admin)->first();

        if (!$admin || !Hash::check($request->pw_admin, $admin->pw_admin)) {
            return response()->json([
                'message' => 'Login gagal'
            ], 401);
        }

        $token = $admin->createToken('admin-token')->plainTextToken;

        return response()->json([
            'message' => 'Login berhasil',
            'admin' => $admin,
            'token' => $token
        ]);
    }

    public function profile()
    {
        $admin = auth('admin')->user();
        
        return response()->json([
            'id_admin' => $admin->id_admin,
            'nm_admin' => $admin->nm_admin,
            'email_admin' => $admin->email_admin,
            'profile_picture' => $admin->profile_picture ? url('storage/' . $admin->profile_picture) : null,
            'created_at' => $admin->created_at,
        ]);
    }

    public function update(Request $request)
    {
        /** @var \App\Models\Admin $admin */
        $admin = auth('admin')->user();

        if (!$admin) {
            return response()->json([
                'message' => 'Admin tidak terautentikasi'
            ], 401);
        }

        $request->validate([
            'nm_admin' => 'sometimes|required|string',
            'email_admin' => 'sometimes|required|email|unique:admins,email_admin,' . $admin->id_admin . ',id_admin',
        ]);

        $admin->fill($request->only([
            'nm_admin',
            'email_admin',
        ]))->save();

        return response()->json([
            'message' => 'Profil berhasil diupdate',
            'admin' => $admin
        ]);
    }

    public function uploadPicture(Request $request)
    {
        $request->validate([
            'profile_picture' => 'required|image|mimes:jpeg,png,jpg'
        ]);

        /** @var \App\Models\Admin $admin */
        $admin = auth('admin')->user();

        if (!$admin) {
            return response()->json([
                'message' => 'Admin tidak terautentikasi'
            ], 401);
        }

        // Delete old profile picture if exists
        if ($admin->profile_picture) {
            \Storage::disk('public')->delete($admin->profile_picture);
        }

        // Store new profile picture
        $path = $request->file('profile_picture')->store('profile_pictures', 'public');

        $admin->update([
            'profile_picture' => $path
        ]);

        return response()->json([
            'message' => 'Foto profil berhasil diupload',
            'profile_picture_url' => url('storage/' . $path)
        ]);
    }

    public function logout(Request $request)
    {
        $user = $request->user();

        if ($user && method_exists($user, 'tokens')) {
            $user->tokens()->delete();
        }

        return response()->json([
            'message' => 'Logout berhasil'
        ]);
    }
}
