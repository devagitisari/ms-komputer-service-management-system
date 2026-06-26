<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PaymentDetail extends Model
{
    protected $table = 'detail_payment';
    protected $primaryKey = 'id_detail_payment';

    protected $fillable = [
        'id_payment',
        'id_service',
        'kategori_biaya',
        'keterangan',
        'price',
        'qty',
        'subtotal'
    ];

    public function payment()
    {
        return $this->belongsTo(Payment::class, 'id_payment', 'id_payment');
    }

    public function service()
    {
        return $this->belongsTo(Service::class, 'id_service', 'id_service');
    }
}
