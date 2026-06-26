<?php

namespace App\Http\Controllers\Api\User;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class ProfileController extends Controller
{
    // GET /api/user/profile
    public function show()
    {
        $user = Auth::user();
        
        // User has password if:
        // 1. Not a Google user (google_id is null), OR
        // 2. Is a Google user but has set a custom password (password is not the random one)
        // We detect this by checking if user has google_id
        $hasPassword = empty($user->google_id);
        
        return response()->json([
            'id_user' => $user->id_user,
            'nm_user' => $user->nm_user,
            'email_user' => $user->email_user,
            'no_telp_user' => $user->no_telp_user,
            'almt_user' => $user->almt_user,
            'google_id' => $user->google_id,
            'profile_picture' => $user->profile_picture ? url('storage/' . $user->profile_picture) : null,
            'created_at' => $user->created_at,
            'has_password' => $hasPassword, // false if Google user, true if normal user
        ]);
    }

    // PUT /api/user/profile
    public function update(Request $request)
    {
        $request->validate([
            'nm_user' => 'required',
            'no_telp_user' => 'nullable',
            'almt_user' => 'nullable',
        ]);

        /** @var \App\Models\User $user */
        $user = Auth::user();

        if (!$user) {
            return response()->json([
                'message' => 'User tidak terautentikasi'
            ], 401);
        }

        $user->fill([
            'nm_user' => $request->nm_user,
            'no_telp_user' => $request->no_telp_user,
            'almt_user' => $request->almt_user,
        ])->save();

        return response()->json([
            'message' => 'Profile berhasil diupdate',
            'data' => $user
        ]);
    }

    // POST /api/user/profile/picture
    public function uploadPicture(Request $request)
    {
        $request->validate([
            'profile_picture' => 'required|image|mimes:jpeg,png,jpg'
        ]);

        /** @var \App\Models\User $user */
        $user = Auth::user();

        if (!$user) {
            return response()->json([
                'message' => 'User tidak terautentikasi'
            ], 401);
        }

        // Delete old profile picture if exists
        if ($user->profile_picture) {
            \Storage::disk('public')->delete($user->profile_picture);
        }

        // Store new profile picture
        $path = $request->file('profile_picture')->store('profile_pictures', 'public');

        $user->update([
            'profile_picture' => $path
        ]);

        return response()->json([
            'message' => 'Foto profil berhasil diupload',
            'profile_picture_url' => url('storage/' . $path)
        ]);
    }

    // PUT /api/user/change-password
    public function changePassword(Request $request)
    {
        /** @var \App\Models\User $user */
        $user = Auth::user();

        if (!$user) {
            return response()->json([
                'message' => 'User tidak terautentikasi'
            ], 401);
        }

        // Check if user is Google user (has google_id)
        $isGoogleUser = !empty($user->google_id);

        if (!$isGoogleUser) {
            // Normal user - require old password
            $request->validate([
                'old_password' => 'required',
                'new_password' => 'required|min:6|confirmed'
            ]);

            if (!Hash::check($request->old_password, $user->pw_user)) {
                return response()->json([
                    'message' => 'Password lama salah'
                ], 400);
            }
        } else {
            // Google user - only require new password
            $request->validate([
                'new_password' => 'required|min:6|confirmed'
            ]);
        }

        // Update password
        $user->update([
            'pw_user' => Hash::make($request->new_password)
        ]);

        // If Google user creates password, remove google_id so they become normal user
        if ($isGoogleUser) {
            $user->update(['google_id' => null]);
        }

        return response()->json([
            'message' => $isGoogleUser ? 'Password berhasil dibuat' : 'Password berhasil diubah'
        ]);
    }
}
