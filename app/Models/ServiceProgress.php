<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ServiceProgress extends Model
{
    protected $table = 'service_progress';
    protected $primaryKey = 'id_service_progress';

    protected $fillable = [
        'id_service',
        'status',
        'catatan',
    ];

    public function service()
    {
        return $this->belongsTo(Service::class, 'id_service', 'id_service');
    }
}
