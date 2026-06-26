<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasFactory, Notifiable;

    protected $table = 'user';
    protected $primaryKey = 'id_user';

    protected $fillable = [
        'nm_user',
        'email_user',
        'pw_user',
        'no_telp_user',
        'almt_user',
        'google_id',
        'email_verified_at',
        'profile_picture',
    ];

    protected $hidden = [
        'pw_user',
    ];

    protected function casts(): array
    {
        return [
            'pw_user' => 'hashed',
            'email_verified_at' => 'datetime',
        ];
    }

    public function getAuthPassword()
    {
        return $this->pw_user;
    }

    public function services()
    {
        return $this->hasMany(Service::class, 'id_user', 'id_user');
    }

    public function reviews()
    {
        return $this->hasMany(Review::class, 'id_user', 'id_user');
    }
}
