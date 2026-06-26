<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class Owner extends Authenticatable
{
    use HasApiTokens, HasFactory;

    protected $table = 'owner';
    protected $primaryKey = 'id_owner';

    protected $fillable = [
        'nm_owner',
        'email_owner',
        'pw_owner',
        'profile_picture',
    ];

    protected $hidden = [
        'pw_owner'
    ];

    public function getAuthPassword()
    {
        return $this->pw_owner;
    }
}