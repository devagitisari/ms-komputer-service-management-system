<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Device extends Model
{
    public $timestamps = false;

    protected $table = 'device';
    protected $primaryKey = 'id_device';

    protected $fillable = [
        'nama_device'
    ];

    public function services()
    {
        return $this->hasMany(Service::class, 'id_device', 'id_device');
    }
}