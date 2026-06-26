<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\User;
use App\Models\Technician;

class Service extends Model
{
    const STATUS_MENUNGGU = 'menunggu';
    const STATUS_DISETUJUI = 'disetujui';
    const STATUS_DITOLAK = 'ditolak';
    const STATUS_DITUGASKAN = 'ditugaskan';
    const STATUS_DIPROSES = 'diproses';
    const STATUS_SELESAI = 'selesai';
    const STATUS_DIAMBIL = 'diambil';

    protected $table = 'service';
    protected $primaryKey = 'id_service';

    protected $fillable = [
        'id_user',
        'nama',
        'email',
        'no_telp',
        'alamat',
        'kode_service',
        'jenis_layanan',
        'id_kategori',
        'id_device',
        'merek',
        'tipe',
        'keluhan',
        'jumlah',
        'tanggal_kunjungan',
        'status',
        'id_teknisi',
        'id_admin',
        'catatan',
        'pickup_token',
        'approved_at',
        'assigned_at',
        // Maintenance fields
        'nama_instansi',
        'alamat_instansi',
        'no_telp_instansi',
        'email_instansi',
        'tanggal_maintenance'
    ];

    protected $casts = [
        'tanggal_kunjungan' => 'datetime',
        'approved_at'       => 'datetime',
        'assigned_at'       => 'datetime',
    ];

    protected $appends = ['can_pay', 'status_label'];

    // 🔗 RELATION
    public function user()
    {
        return $this->belongsTo(User::class, 'id_user', 'id_user');
    }

    public function admin()
    {
        return $this->belongsTo(Admin::class, 'id_admin', 'id_admin');
    }

    public function technician()
    {
        return $this->belongsTo(Technician::class, 'id_teknisi', 'id_teknisi');
    }

    public function device()
    {
        return $this->belongsTo(Device::class, 'id_device', 'id_device');
    }

    public function kategoriMaintenance()
    {
        return $this->belongsTo(KategoriMaintenance::class, 'id_kategori', 'id_kategori');
    }

    public function progress()
    {
        return $this->hasMany(ServiceProgress::class, 'id_service', 'id_service');
    }

    public function payment()
    {
        return $this->hasOne(Payment::class, 'id_service', 'id_service');
    }

    public function review()
    {
        return $this->hasOne(Review::class, 'id_service', 'id_service');
    }

    public function qrLogs()
    {
        return $this->hasMany(QrLog::class, 'id_service', 'id_service');
    }

    public function techNotes()
    {
        return $this->hasMany(TechNote::class, 'id_service', 'id_service');
    }

    // 🔥 STATUS LIST (WAJIB BUAT VALIDASI)
    public static function statuses()
    {
        return [
            self::STATUS_MENUNGGU,
            self::STATUS_DISETUJUI,
            self::STATUS_DITOLAK,
            self::STATUS_DIPROSES,
            self::STATUS_SELESAI,
            self::STATUS_DIAMBIL,
        ];
    }

    // 🔥 HELPER
    public function isMenunggu()
    {
        return $this->status === self::STATUS_MENUNGGU;
    }

    public function isDiproses()
    {
        return $this->status === self::STATUS_DIPROSES;
    }

    public function isSelesai()
    {
        return $this->status === self::STATUS_SELESAI;
    }

    public function isPaid()
    {
        return $this->payment && $this->payment->status === 'paid';
    }

    public function isAssigned()
    {
        return !is_null($this->id_teknisi);
    }

    // 🔥 FIX LOGIC
    public function getCanPayAttribute()
    {
        return $this->isSelesai() && !$this->isPaid();
    }

    public function getStatusLabelAttribute()
    {
        return ucfirst($this->status);
    }
}
