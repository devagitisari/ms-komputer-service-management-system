<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\Technician;
use App\Models\Service;

class TechNote extends Model
{
    protected $table = 'tech_notes';

    protected $fillable = [
        'id_service',
        'id_teknisi',
        'judul',
        'kategori',
        'solusi',
        'catatan',
    ];

    public function technician()
    {
        return $this->belongsTo(Technician::class, 'id_teknisi', 'id_teknisi');
    }

    public function service()
    {
        return $this->belongsTo(Service::class, 'id_service', 'id_service');
    }
}
