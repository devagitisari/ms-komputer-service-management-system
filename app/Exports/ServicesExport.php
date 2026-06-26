<?php

namespace App\Exports;

use App\Models\Service;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithColumnWidths;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class ServicesExport implements FromCollection, WithHeadings, WithMapping, WithStyles, WithColumnWidths
{
    protected $startDate;
    protected $endDate;
    protected $status;

    public function __construct($startDate = null, $endDate = null, $status = null)
    {
        $this->startDate = $startDate;
        $this->endDate = $endDate;
        $this->status = $status;
    }

    public function collection()
    {
        $query = Service::with(['user', 'technician', 'device', 'kategoriMaintenance']);

        if ($this->startDate && $this->endDate) {
            $query->whereBetween('created_at', [$this->startDate, $this->endDate]);
        }

        if ($this->status) {
            $query->where('status', $this->status);
        }

        return $query->latest()->get();
    }

    public function headings(): array
    {
        return [
            'Kode Service',
            'Nama Customer',
            'Email Customer',
            'No. Telepon',
            'Jenis Perangkat',
            'Merek',
            'Model',
            'Jenis Layanan',
            'Keluhan',
            'Teknisi',
            'Status',
            'Biaya',
            'Tanggal Dibuat',
            'Tanggal Selesai',
        ];
    }

    public function map($service): array
    {
        // Tentukan jenis layanan
        $jenisLayanan = ucfirst($service->jenis_layanan);
        if ($service->jenis_layanan === 'maintenance' && $service->kategoriMaintenance) {
            $jenisLayanan = 'Maintenance - ' . $service->kategoriMaintenance->nm_kategori;
        }

        return [
            $service->kode_service ?? '-',
            $service->user->nama ?? '-',
            $service->user->email ?? '-',
            $service->no_telp ?? '-',
            $service->device->jenis_perangkat ?? '-',
            $service->device->merek ?? '-',
            $service->device->model ?? '-',
            $jenisLayanan,
            $service->keluhan ?? '-',
            $service->technician->nama ?? 'Belum ditugaskan',
            ucfirst($service->status),
            $service->biaya ? 'Rp ' . number_format($service->biaya, 0, ',', '.') : '-',
            $service->created_at->format('d/m/Y H:i'),
            $service->updated_at->format('d/m/Y H:i'),
        ];
    }

    public function styles(Worksheet $sheet)
    {
        return [
            1 => ['font' => ['bold' => true]],
        ];
    }

    public function columnWidths(): array
    {
        return [
            'A' => 15,
            'B' => 25,
            'C' => 30,
            'D' => 15,
            'E' => 20,
            'F' => 15,
            'G' => 20,
            'H' => 20,
            'I' => 40,
            'J' => 25,
            'K' => 15,
            'L' => 15,
            'M' => 20,
            'N' => 20,
        ];
    }
}
