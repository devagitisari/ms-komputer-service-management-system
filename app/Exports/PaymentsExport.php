<?php

namespace App\Exports;

use App\Models\Payment;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithColumnWidths;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class PaymentsExport implements FromCollection, WithHeadings, WithMapping, WithStyles, WithColumnWidths
{
    protected $startDate;
    protected $endDate;

    public function __construct($startDate = null, $endDate = null)
    {
        $this->startDate = $startDate;
        $this->endDate = $endDate;
    }

    public function collection()
    {
        $query = Payment::with(['service.user', 'service.device'])
            ->where('status', 'paid');

        if ($this->startDate && $this->endDate) {
            $query->whereBetween('created_at', [$this->startDate, $this->endDate]);
        }

        return $query->latest()->get();
    }

    public function headings(): array
    {
        return [
            'Order ID',
            'Kode Service',
            'Nama Customer',
            'Email Customer',
            'Jenis Perangkat',
            'Metode Pembayaran',
            'Total',
            'Status',
            'Tanggal Pembayaran',
        ];
    }

    public function map($payment): array
    {
        return [
            $payment->order_id,
            $payment->service->kode_service ?? '-',
            $payment->service->user->nama ?? '-',
            $payment->service->user->email ?? '-',
            $payment->service->device->jenis_perangkat ?? '-',
            $payment->payment_type ?? '-',
            'Rp ' . number_format($payment->total, 0, ',', '.'),
            ucfirst($payment->status),
            $payment->created_at->format('d/m/Y H:i'),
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
            'A' => 25,
            'B' => 15,
            'C' => 25,
            'D' => 30,
            'E' => 20,
            'F' => 20,
            'G' => 15,
            'H' => 15,
            'I' => 20,
        ];
    }
}
