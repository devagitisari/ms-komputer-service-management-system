<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class GenerateResetLink extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'password:reset-link {email}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Generate password reset link for user (Development only)';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $email = $this->argument('email');
        
        // Find user
        $user = User::where('email_user', $email)->first();
        
        if (!$user) {
            $this->error('❌ User dengan email "' . $email . '" tidak ditemukan!');
            return 1;
        }
        
        // Generate token
        $token = Str::random(60);
        
        // Delete old tokens
        DB::table('password_reset_tokens')
            ->where('email_user', $email)
            ->delete();
            
        // Insert new token
        DB::table('password_reset_tokens')->insert([
            'email_user' => $email,
            'token' => Hash::make($token),
            'created_at' => now()
        ]);
        
        // Generate URL
        $url = env('FRONTEND_URL', 'http://localhost:5173') . '/reset-password?token=' . $token . '&email=' . urlencode($email);
        
        // Display result
        $this->info('✅ Reset password link berhasil dibuat!');
        $this->newLine();
        $this->line('User: ' . $user->nm_user . ' (' . $email . ')');
        $this->newLine();
        $this->line('Copy link berikut dan buka di browser:');
        $this->line('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        $this->line($url);
        $this->line('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        $this->newLine();
        $this->warn('⚠️  Link akan kadaluarsa dalam 60 menit');
        $this->warn('⚠️  Command ini hanya untuk development, jangan dipakai di production!');
        
        return 0;
    }
}

