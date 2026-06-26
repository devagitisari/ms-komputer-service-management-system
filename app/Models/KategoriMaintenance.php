<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class KategoriMaintenance extends Model
{
    public $timestamps = false;

    protected $table = 'kategori_maintenance';
    protected $primaryKey = 'id_kategori';

    protected $fillable = [
        'nm_kategori',
        'deskripsi',
    ];
}
