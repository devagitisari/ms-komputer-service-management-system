<?php

namespace App\Http\Controllers\Api\Owner;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\Owner;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'email_owner' => 'required|email',
            'pw_owner' => 'required'
        ]);

        $owner = Owner::where('email_owner', $request->email_owner)->first();

        if (!$owner || !Hash::check($request->pw_owner, $owner->pw_owner)) {
            return response()->json([
                'message' => 'Login gagal'
            ], 401);
        }

        $token = $owner->createToken('owner-token')->plainTextToken;

        return response()->json([
            'message' => 'Login berhasil',
            'owner' => $owner,
            'token' => $token
        ]);
    }

    public function profile()
    {
        $owner = auth('owner')->user();
        
        return response()->json([
            'id_owner' => $owner->id_owner,
            'nm_owner' => $owner->nm_owner,
            'email_owner' => $owner->email_owner,
            'profile_picture' => $owner->profile_picture ? url('storage/' . $owner->profile_picture) : null,
            'created_at' => $owner->created_at,
        ]);
    }

    public function update(Request $request)
    {
        $owner = auth('owner')->user();

        $request->validate([
            'nm_owner' => 'required|string|max:255',
            'email_owner' => 'required|email|unique:owner,email_owner,' . $owner->id_owner . ',id_owner',
            'pw_owner' => 'nullable|min:6',
        ]);

        $updateData = [
            'nm_owner' => $request->nm_owner,
            'email_owner' => $request->email_owner,
        ];

        if ($request->filled('pw_owner')) {
            $updateData['pw_owner'] = Hash::make($request->pw_owner);
        }

        $owner->update($updateData);

        return response()->json([
            'message' => 'Profile berhasil diupdate',
            'owner' => $owner->fresh()
        ]);
    }

    public function uploadPicture(Request $request)
    {
        $request->validate([
            'profile_picture' => 'required|image|mimes:jpeg,png,jpg,gif|max:2048'
        ]);

        $owner = auth('owner')->user();

        // Delete old picture if exists
        if ($owner->profile_picture) {
            Storage::disk('public')->delete($owner->profile_picture);
        }

        // Store new picture
        $path = $request->file('profile_picture')->store('profile_pictures', 'public');

        $owner->update(['profile_picture' => $path]);

        return response()->json([
            'message' => 'Foto profile berhasil diupload',
            'profile_picture' => url('storage/' . $path)
        ]);
    }

    public function logout()
    {
        auth('owner')->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logout berhasil'
        ]);
    }
}