<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    protected $table = 'payment';
    protected $primaryKey = 'id_payment';

    protected $fillable = [
        'id_service',
        'metode',
        'total',
        'status',
        'snap_token',
        'redirect_url',
        'last_order_id',
        'payment_type',
        'expired_at',
        'paid_at'
    ];

    protected $casts = [
        'paid_at' => 'datetime',
        'expired_at' => 'datetime',
    ];

    public function service()
    {
        return $this->belongsTo(Service::class, 'id_service', 'id_service');
    }

    public function details()
    {
        return $this->hasMany(PaymentDetail::class, 'id_payment', 'id_payment');
    }
}
