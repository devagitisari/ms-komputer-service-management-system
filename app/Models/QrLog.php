<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class QrLog extends Model
{
    public $timestamps = true;

    protected $fillable = [
        'id_service',
        'id_admin',
        'pickup_token',
        'scan_time',
        'status',
    ];

    public function service()
    {
        return $this->belongsTo(Service::class, 'id_service', 'id_service');
    }

    public function admin()
    {
        return $this->belongsTo(Admin::class, 'id_admin', 'id_admin');
    }
}
