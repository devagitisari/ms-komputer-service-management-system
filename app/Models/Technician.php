<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;
use Illuminate\Notifications\Notifiable;

class Technician extends Authenticatable
{
    use HasApiTokens, Notifiable;

    protected $table = 'teknisi';
    protected $primaryKey = 'id_teknisi';

    protected $fillable = [
        'nm_teknisi',
        'email_teknisi',
        'pw_teknisi',
        'spesialis_teknisi',
        'no_telp_teknisi',
        'profile_picture',
    ];

    protected $hidden = [
        'pw_teknisi'
    ];

    public function getAuthPassword()
    {
        return $this->pw_teknisi;
    }

    public function progresses()
    {
        return $this->hasMany(\App\Models\ServiceProgress::class, 'id_teknisi', 'id_teknisi');
    }
}
