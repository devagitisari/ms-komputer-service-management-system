<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\User;

class Review extends Model
{
    protected $table = 'review';
    protected $primaryKey = 'id_review';

    protected $fillable = [
        'id_service',
        'id_user',
        'rating',
        'komentar',
        'is_positive',
        'is_negative',
    ];

    protected $casts = [
        'is_positive' => 'boolean',
        'is_negative' => 'boolean',
    ];

    public function service()
    {
        return $this->belongsTo(Service::class, 'id_service', 'id_service');
    }

    public function user()
    {
        return $this->belongsTo(User::class, 'id_user', 'id_user');
    }
}
