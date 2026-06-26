<?php

namespace App\Http\Controllers\Api\User;

use App\Http\Controllers\Controller;
use Laravel\Socialite\Facades\Socialite;
use App\Models\User;
use Illuminate\Support\Str;

class GoogleController extends Controller
{
    // redirect ke Google
    public function redirect()
    {
        return Socialite::driver('google')->stateless()->redirect();
    }

    // callback dari Google
    public function callback()
    {
        $googleUser = Socialite::driver('google')->stateless()->user();

        // cek user sudah ada atau belum
        $user = User::where('email_user', $googleUser->getEmail())->first();

        if (!$user) {
            $user = User::create([
                'nm_user' => $googleUser->getName(),
                'email_user' => $googleUser->getEmail(),
                'google_id' => $googleUser->getId(), // Simpan Google ID
                'pw_user' => bcrypt(Str::random(16)), // password random
                'email_verified_at' => now(), // Auto-verify untuk Google login
            ]);
        } else {
            // Update google_id dan email_verified_at jika belum ada
            $user->update([
                'google_id' => $googleUser->getId(),
                'email_verified_at' => $user->email_verified_at ?? now(),
            ]);
        }

        // generate token (kalau pakai sanctum/jwt)
        $token = $user->createToken('auth_token')->plainTextToken;

        // redirect ke frontend - gunakan env variable
        $frontendUrl = env('FRONTEND_URL', 'http://192.168.1.5:5174');
        \Log::info('Google OAuth Redirect URL: ' . $frontendUrl . '/login-success?token=' . substr($token, 0, 10) . '...');
        return redirect("{$frontendUrl}/login-success?token={$token}");
    }
}