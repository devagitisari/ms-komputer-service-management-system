<?php

namespace App\Http\Controllers\Api\User;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Mail;

class AuthController extends Controller
{
    // REGISTER
    public function register(Request $request)
    {
        $request->validate([
            'nm_user' => 'required',
            'email_user' => 'required|email|unique:user,email_user',
            'pw_user' => 'required|min:6',
        ]);

        $user = User::create([
            'nm_user' => $request->nm_user,
            'email_user' => $request->email_user,
            'pw_user' => Hash::make($request->pw_user),
            'email_verified_at' => now(), // Auto-verify email saat register
        ]);

        return response()->json([
            'message' => 'Registrasi berhasil',
            'user' => $user
        ]);
    }

    // LOGIN
    public function login(Request $request)
    {
        $request->validate([
            'email_user' => 'required|email',
            'pw_user' => 'required'
        ]);

        $user = User::where('email_user', $request->email_user)->first();

        if (!$user || !Hash::check($request->pw_user, $user->pw_user)) {
            return response()->json(['message' => 'Login gagal'], 401);
        }

        $token = $user->createToken('user-token')->plainTextToken;

        return response()->json([
            'user' => $user,
            'token' => $token
        ]);
    }

    // LOGOUT
    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Logout berhasil'
        ]);
    }

    // ME
    public function me()
    {
        return response()->json(Auth::user());
    }

    // FORGOT PASSWORD
    public function forgotPassword(Request $request)
    {
        $request->validate([
            'email_user' => 'required|email'
        ]);

        $user = User::where('email_user', $request->email_user)->first();

        if (!$user) {
            return response()->json([
                'message' => 'Email tidak ditemukan'
            ], 404);
        }

        // Generate token
        $token = Str::random(60);

        // Delete old tokens
        DB::table('password_reset_tokens')
            ->where('email_user', $request->email_user)
            ->delete();

        // Insert new token
        DB::table('password_reset_tokens')->insert([
            'email_user' => $request->email_user,
            'token' => Hash::make($token),
            'created_at' => now()
        ]);

        // Send email with reset link
        $resetUrl = env('FRONTEND_URL', 'http://localhost:5173') . '/reset-password?token=' . $token . '&email=' . urlencode($request->email_user);

        // Log untuk debugging
        \Log::info('Password reset requested for: ' . $request->email_user);
        \Log::info('Reset URL: ' . $resetUrl);

        // Return success immediately, kirim email di background
        // Ini membuat response cepat tanpa tunggu email terkirim
        try {
            // Kirim email (akan di-handle oleh Laravel secara async jika queue aktif)
            Mail::send([], [], function ($message) use ($request, $resetUrl) {
                $message->to($request->email_user)
                    ->subject('Reset Password - MS Computer')
                    ->html('
                        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
                            <h2 style="color: #333;">Reset Password</h2>
                            <p>Halo,</p>
                            <p>Anda menerima email ini karena kami menerima permintaan reset password untuk akun Anda.</p>
                            <p style="margin: 30px 0;">
                                <a href="' . $resetUrl . '" 
                                   style="background-color: #3b82f6; 
                                          color: white; 
                                          padding: 12px 24px; 
                                          text-decoration: none; 
                                          border-radius: 5px;
                                          display: inline-block;">
                                    Reset Password
                                </a>
                            </p>
                            <p>Atau copy link berikut ke browser Anda:</p>
                            <p style="background-color: #f5f5f5; padding: 10px; word-break: break-all; font-size: 12px;">
                                ' . $resetUrl . '
                            </p>
                            <p style="color: #666; font-size: 14px; margin-top: 30px;">
                                Link ini akan kadaluarsa dalam 60 menit.
                            </p>
                            <p style="color: #666; font-size: 14px;">
                                Jika Anda tidak meminta reset password, abaikan email ini.
                            </p>
                            <hr style="border: none; border-top: 1px solid #ddd; margin: 30px 0;">
                            <p style="color: #999; font-size: 12px;">
                                Email ini dikirim dari MS Computer - Service Laptop
                            </p>
                        </div>
                    ');
            });
        } catch (\Exception $e) {
            // Log error tapi tetap return success
            \Log::error('Gagal mengirim email reset password: ' . $e->getMessage());
        }

        // Return success immediately (tidak tunggu email terkirim)
        return response()->json([
            'message' => 'Link reset password telah dikirim ke email Anda. Silakan cek inbox atau folder spam dalam beberapa menit.'
        ]);
    }

    // RESET PASSWORD
    public function resetPassword(Request $request)
    {
        $request->validate([
            'email_user' => 'required|email',
            'token' => 'required',
            'pw_user' => 'required|min:6',
            'pw_user_confirmation' => 'required|same:pw_user'
        ]);

        // Check if token exists and not expired (60 minutes)
        $resetRecord = DB::table('password_reset_tokens')
            ->where('email_user', $request->email_user)
            ->first();

        if (!$resetRecord) {
            return response()->json([
                'message' => 'Token reset password tidak valid'
            ], 400);
        }

        // Check if token expired (60 minutes)
        if (now()->diffInMinutes($resetRecord->created_at) > 60) {
            DB::table('password_reset_tokens')
                ->where('email_user', $request->email_user)
                ->delete();

            return response()->json([
                'message' => 'Token reset password sudah kadaluarsa'
            ], 400);
        }

        // Verify token
        if (!Hash::check($request->token, $resetRecord->token)) {
            return response()->json([
                'message' => 'Token reset password tidak valid'
            ], 400);
        }

        // Update password
        $user = User::where('email_user', $request->email_user)->first();

        if (!$user) {
            return response()->json([
                'message' => 'User tidak ditemukan'
            ], 404);
        }

        $user->pw_user = Hash::make($request->pw_user);
        $user->save();

        // Delete token after successful reset
        DB::table('password_reset_tokens')
            ->where('email_user', $request->email_user)
            ->delete();

        return response()->json([
            'message' => 'Password berhasil direset'
        ]);
    }

}
