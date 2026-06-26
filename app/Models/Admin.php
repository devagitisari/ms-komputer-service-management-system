<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class Admin extends Authenticatable
{
    use HasApiTokens, HasFactory;

    protected $table = 'admin';
    protected $primaryKey = 'id_admin';

    protected $fillable = [
        'nm_admin',
        'email_admin',
        'pw_admin',
        'profile_picture',
    ];

    protected $hidden = [
        'pw_admin'
    ];

    public function getAuthPassword()
    {
        return $this->pw_admin;
    }

    public function qrLogs()
    {
        return $this->hasMany(QrLog::class, 'id_admin', 'id_admin');
    }
}
