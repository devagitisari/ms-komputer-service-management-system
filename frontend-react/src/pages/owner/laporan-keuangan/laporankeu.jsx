import { useState, useEffect, useCallback } from 'react';
import {
    MdAttachMoney,
    MdTrendingUp,
    MdFlag,
    MdReceipt,
    MdDownload,
    MdChevronLeft,
    MdChevronRight,
    MdBuild,
    MdSettings,
} from 'react-icons/md';
import {
    BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
    CartesianGrid, Cell, PieChart, Pie, Legend,
} from 'recharts';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import axiosInstance from '../../../utils/axios';
import { API_ENDPOINTS } from '../../../config/api';
import './laporankeu.css';

// ── Konstanta ─────────────────────────────────────────────────────────────────
const BULAN_LABEL = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

const TAHUN_OPTIONS = (() => {
    const now = new Date().getFullYear();
    return [now - 1, now, now + 1];
})();

const PIE_COLORS = ['#6366f1', '#22d3ee', '#f59e0b', '#34d399', '#f87171'];
const METODE_COLORS = {
    default: ['#6366f1', '#22d3ee', '#f59e0b', '#34d399', '#f87171'],
};

const fmt = (n) =>
    new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);

// ── Custom Tooltip Bar Chart ──────────────────────────────────────────────────
const BarTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="lk-tooltip">
            <p className="lk-tooltip-label">{label}</p>
            <p className="lk-tooltip-val">{fmt(payload[0].value)}</p>
        </div>
    );
};

// ── Custom Tooltip Pie ────────────────────────────────────────────────────────
const PieTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="lk-tooltip">
            <p className="lk-tooltip-label">{payload[0].name}</p>
            <p className="lk-tooltip-val">{fmt(payload[0].value)}</p>
            <p className="lk-tooltip-sub">{payload[0].payload.count} transaksi</p>
        </div>
    );
};

// ── Komponen Utama ────────────────────────────────────────────────────────────
export default function LaporanKeuangan() {
    const now = new Date();
    const [bulan, setBulan] = useState(now.getMonth() + 1);
    const [tahun, setTahun] = useState(now.getFullYear());
    // pending = nilai di input sebelum klik Terapkan
    const [pendingBulan, setPendingBulan] = useState(now.getMonth() + 1);
    const [pendingTahun, setPendingTahun] = useState(now.getFullYear());

    const [summary, setSummary] = useState(null);
    const [omzet, setOmzet] = useState([]);
    const [jenis, setJenis] = useState([]);
    const [metode, setMetode] = useState([]);
    const [riwayat, setRiwayat] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [halamanAktif, setHalamanAktif] = useState(1);
    const dataPerHalaman = 5;

    // ── Nama file berdasarkan bulan & tahun aktif ─────────────────────────────
    const namaFile = `LaporanKeuangan-${BULAN_LABEL[bulan - 1]}${tahun}`;

    // ── Export Excel ──────────────────────────────────────────────────────────
    const exportExcel = () => {
        const rows = riwayat.map((r) => ({
            'No. Nota': r.kode_service,
            'Tanggal Lunas': r.paid_at,
            'Nama Pelanggan': r.nama_pelanggan,
            'Jenis Layanan': r.jenis_layanan === 'service' ? 'Servis' : 'Maintenance',
            'Metode': r.metode,
            'Total (IDR)': r.total,
        }));

        const ws = XLSX.utils.json_to_sheet(rows);
        // Lebar kolom otomatis
        ws['!cols'] = [
            { wch: 18 }, { wch: 16 }, { wch: 24 },
            { wch: 16 }, { wch: 18 }, { wch: 18 },
        ];
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Transaksi');
        XLSX.writeFile(wb, `${namaFile}.xlsx`);
    };

    // ── Export PDF ────────────────────────────────────────────────────────────
    const exportPdf = () => {
        const doc = new jsPDF({ orientation: 'landscape' });

        // Judul
        doc.setFontSize(13);
        doc.setFont('helvetica', 'bold');
        doc.text(`Laporan Keuangan — ${BULAN_LABEL[bulan - 1]} ${tahun}`, 14, 16);

        // Sub info
        doc.setFontSize(9);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(100);
        doc.text(`Total transaksi: ${riwayat.length}`, 14, 23);
        doc.text(
            `Dicetak: ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}`,
            14, 29
        );

        autoTable(doc, {
            startY: 34,
            head: [['No. Nota', 'Tanggal Lunas', 'Nama Pelanggan', 'Jenis Layanan', 'Metode', 'Total']],
            body: riwayat.map((r) => [
                r.kode_service,
                r.paid_at,
                r.nama_pelanggan,
                r.jenis_layanan === 'service' ? 'Servis' : 'Maintenance',
                r.metode,
                fmt(r.total),
            ]),
            styles: { fontSize: 9, cellPadding: 4 },
            headStyles: { fillColor: [99, 102, 241], textColor: 255, fontStyle: 'bold' },
            alternateRowStyles: { fillColor: [248, 250, 252] },
            columnStyles: { 5: { halign: 'right' } },
        });

        doc.save(`${namaFile}.pdf`);
    };

    const params = { month: bulan, year: tahun };

    const fetchAll = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const [sumRes, omzetRes, jenisRes, metodeRes, riwayatRes] = await Promise.all([
                axiosInstance.get(API_ENDPOINTS.OWNER.REPORTS_SUMMARY, { params }),
                axiosInstance.get(API_ENDPOINTS.OWNER.REPORTS_OMZET_PER_BULAN, { params: { year: tahun } }),
                axiosInstance.get(API_ENDPOINTS.OWNER.REPORTS_BREAKDOWN_JENIS, { params }),
                axiosInstance.get(API_ENDPOINTS.OWNER.REPORTS_BREAKDOWN_METODE, { params }),
                axiosInstance.get(API_ENDPOINTS.OWNER.REPORTS_RIWAYAT_TRANSAKSI, { params }),
            ]);
            setSummary(sumRes.data.data);
            setOmzet(omzetRes.data.data || []);
            setJenis(jenisRes.data.data || []);
            setMetode(metodeRes.data.data || []);
            setRiwayat(riwayatRes.data.data || []);
        } catch {
            setError('Gagal memuat data laporan');
        } finally {
            setLoading(false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [bulan, tahun]);

    useEffect(() => { fetchAll(); }, [fetchAll]);

    // ── Pagination riwayat ────────────────────────────────────────────────────
    const totalData = riwayat.length;
    const totalHalaman = Math.max(1, Math.ceil(totalData / dataPerHalaman));
    const dataAwal = totalData === 0 ? 0 : (halamanAktif - 1) * dataPerHalaman + 1;
    const dataAkhir = Math.min(halamanAktif * dataPerHalaman, totalData);
    const currentRiwayat = riwayat.slice((halamanAktif - 1) * dataPerHalaman, halamanAktif * dataPerHalaman);

    // Reset ke halaman 1 setiap data baru dimuat
    useEffect(() => { setHalamanAktif(1); }, [riwayat]);

    // ── Highlight bar bulan aktif ─────────────────────────────────────────────
    const bulanLabel = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
    const activeBulanLabel = bulanLabel[bulan - 1];

    // ── Render ────────────────────────────────────────────────────────────────
    return (
        <div className="lk-container">
            <div className="lk-wrapper">

                {/* ── Header ── */}
                <div className="lk-header">
                    <div className="lk-header-left">
                        <h1>Laporan Keuangan</h1>
                        <p>Pantau omzet, metode pembayaran, dan riwayat transaksi toko</p>
                    </div>
                    <div className="lk-filter-box">
                        <select
                            className="lk-filter-select"
                            value={pendingBulan}
                            onChange={(e) => setPendingBulan(Number(e.target.value))}
                        >
                            {BULAN_LABEL.map((b, i) => (
                                <option key={i + 1} value={i + 1}>{b}</option>
                            ))}
                        </select>
                        <span className="lk-filter-dash">-</span>
                        <select
                            className="lk-filter-select"
                            value={pendingTahun}
                            onChange={(e) => setPendingTahun(Number(e.target.value))}
                        >
                            {TAHUN_OPTIONS.map((y) => (
                                <option key={y} value={y}>{y}</option>
                            ))}
                        </select>
                        <button
                            className="lk-btn-terapkan"
                            onClick={() => { setBulan(pendingBulan); setTahun(pendingTahun); }}
                        >
                            Terapkan
                        </button>
                        <button
                            className="lk-btn-reset"
                            onClick={() => {
                                const b = now.getMonth() + 1;
                                const y = now.getFullYear();
                                setPendingBulan(b);
                                setPendingTahun(y);
                                setBulan(b);
                                setTahun(y);
                            }}
                        >
                            Reset
                        </button>
                    </div>
                </div>

                {/* ── Error ── */}
                {error && <p className="lk-error">{error}</p>}

                {/* ── Target Progress Banner ── */}
                {summary && (
                    <div className="lk-target-banner">
                        <div className="lk-target-info">
                            <MdFlag className="lk-target-icon" />
                            <div>
                                <span className="lk-target-label">Target Bulanan</span>
                                <span className="lk-target-sub">
                                    {fmt(summary.omzet_bulan_ini)} dari {fmt(summary.target_bulanan)}
                                </span>
                            </div>
                        </div>
                        <div className="lk-target-right">
                            <span className="lk-target-pct">{summary.persen_target}%</span>
                            <div className="lk-progress-track">
                                <div
                                    className="lk-progress-fill"
                                    style={{ width: `${Math.min(summary.persen_target, 100)}%` }}
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* ── 3 Kartu Ringkasan ── */}
                <div className="lk-cards">
                    <div className="lk-card lk-card-green">
                        <div className="lk-card-icon-wrap">
                            <MdAttachMoney className="lk-card-icon" />
                        </div>
                        <div>
                            <p className="lk-card-label">Total Omzet Bulan Ini</p>
                            <p className="lk-card-val">
                                {loading ? '—' : fmt(summary?.omzet_bulan_ini ?? 0)}
                            </p>
                        </div>
                    </div>
                    <div className="lk-card lk-card-blue">
                        <div className="lk-card-icon-wrap">
                            <MdTrendingUp className="lk-card-icon" />
                        </div>
                        <div>
                            <p className="lk-card-label">Rata-rata Nilai Transaksi (AOV)</p>
                            <p className="lk-card-val">
                                {loading ? '—' : fmt(summary?.aov ?? 0)}
                            </p>
                        </div>
                    </div>
                    <div className="lk-card lk-card-purple">
                        <div className="lk-card-icon-wrap">
                            <MdReceipt className="lk-card-icon" />
                        </div>
                        <div>
                            <p className="lk-card-label">Total Nota Lunas</p>
                            <p className="lk-card-val">
                                {loading ? '—' : (summary?.total_nota ?? 0)}
                            </p>
                        </div>
                    </div>
                </div>

                {/* ── Baris Grafik: Bar Chart (kiri) + Pie Chart (kanan) ── */}
                <div className="lk-chart-row">

                    {/* Bar Chart: Omzet per Bulan */}
                    <div className="lk-chart-left">
                        <div className="lk-chart-card lk-chart-bar">
                            <div className="lk-chart-header">
                                <span className="lk-chart-title">📊 Omzet per Bulan {tahun}</span>
                            </div>
                            {loading ? (
                                <p className="lk-loading">Memuat...</p>
                            ) : (
                                <ResponsiveContainer width="100%" height={220}>
                                    <BarChart
                                        data={omzet}
                                        margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                                    >
                                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                        <XAxis
                                            dataKey="month"
                                            tick={{ fill: '#94a3b8', fontSize: 11 }}
                                            axisLine={false}
                                            tickLine={false}
                                        />
                                        <YAxis
                                            tick={{ fill: '#94a3b8', fontSize: 10 }}
                                            axisLine={false}
                                            tickLine={false}
                                            tickFormatter={(v) =>
                                                v >= 1000000 ? `${(v / 1000000).toFixed(0)}jt` :
                                                    v >= 1000 ? `${(v / 1000).toFixed(0)}rb` : v
                                            }
                                            width={40}
                                        />
                                        <Tooltip content={<BarTooltip />} />
                                        <Bar dataKey="total" radius={[6, 6, 0, 0]} barSize={22}>
                                            {omzet.map((entry, i) => (
                                                <Cell
                                                    key={i}
                                                    fill={entry.month === activeBulanLabel ? '#6366f1' : '#c7d2fe'}
                                                />
                                            ))}
                                        </Bar>
                                    </BarChart>
                                </ResponsiveContainer>
                            )}
                        </div>

                        <div className="lk-chart-card lk-performa-card">
                            <div className="lk-chart-header">
                                <span className="lk-chart-title">⚡ Performa per Jenis Layanan</span>
                                <span className="lk-performa-periode">
                                    {BULAN_LABEL[bulan - 1]} {tahun}
                                </span>
                            </div>
                            {loading ? (
                                <p className="lk-loading">Memuat...</p>
                            ) : jenis.length === 0 ? (
                                <p className="lk-no-data">Belum ada data di periode ini</p>
                            ) : (() => {
                                const totalOmzet = jenis.reduce((sum, j) => sum + j.value, 0);
                                // Urutkan: Maintenance dulu, Servis kedua
                                const sorted = [...jenis].sort((a, b) => b.value - a.value);
                                const jenisConfig = {
                                    'Maintenance': { color: '#7c3aed', bg: '#ede9fe', Icon: MdBuild },
                                    'Servis': { color: '#2563eb', bg: '#dbeafe', Icon: MdSettings },
                                };
                                return (
                                    <>
                                        <div className="lk-performa-rows">
                                            {sorted.map((item, i) => {
                                                const cfg = jenisConfig[item.name] ?? { color: '#6366f1', bg: '#eef2ff', Icon: MdSettings };
                                                const pct = totalOmzet > 0 ? Math.round((item.value / totalOmzet) * 100) : 0;
                                                return (
                                                    <div key={i} className="lk-performa-row">
                                                        <div className="lk-performa-row-top">
                                                            <div className="lk-performa-left">
                                                                <div
                                                                    className="lk-performa-icon"
                                                                    style={{ background: cfg.bg, color: cfg.color }}
                                                                >
                                                                    <cfg.Icon className="lk-performa-icon-svg" />
                                                                </div>
                                                                <span className="lk-performa-name">{item.name}</span>
                                                            </div>
                                                            <div className="lk-performa-right">
                                                                <span className="lk-performa-nominal">{fmt(item.value)}</span>
                                                                <div className="lk-performa-meta">
                                                                    <span
                                                                        className="lk-performa-pct"
                                                                        style={{ background: cfg.bg, color: cfg.color }}
                                                                    >
                                                                        {pct}%
                                                                    </span>
                                                                    <span className="lk-performa-count">{item.count} transaksi</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <div className="lk-performa-track">
                                                            <div
                                                                className="lk-performa-fill"
                                                                style={{ width: `${pct}%`, background: cfg.color }}
                                                            />
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                        <div className="lk-performa-avg-row">
                                            {sorted.map((item, i) => {
                                                const cfg = jenisConfig[item.name] ?? { color: '#6366f1', bg: '#eef2ff' };
                                                const avg = item.count > 0 ? Math.round(item.value / item.count) : 0;
                                                return (
                                                    <div key={i} className="lk-performa-avg-box">
                                                        <span className="lk-performa-avg-label">
                                                            Rata-rata per transaksi — {item.name}
                                                        </span>
                                                        <span
                                                            className="lk-performa-avg-val"
                                                            style={{ color: cfg.color }}
                                                        >
                                                            {fmt(avg)}
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </>
                                );
                            })()}
                        </div>
                    </div>


                    {/* Kolom kanan: Pie Chart + Metode */}
                    <div className="lk-chart-right">

                        {/* Donut Chart: Jenis Layanan */}
                        <div className="lk-chart-card lk-chart-pie">
                            <div className="lk-chart-header">
                                <span className="lk-chart-title">Breakdown Jenis Layanan</span>
                            </div>
                            {loading ? (
                                <p className="lk-loading">Memuat...</p>
                            ) : jenis.length === 0 ? (
                                <p className="lk-no-data">Belum ada data</p>
                            ) : (
                                <div className="lk-pie-wrap">
                                    <ResponsiveContainer width="100%" height={180}>
                                        <PieChart>
                                            <Pie
                                                data={jenis}
                                                cx="50%"
                                                cy="50%"
                                                innerRadius={50}
                                                outerRadius={75}
                                                paddingAngle={3}
                                                dataKey="value"
                                            >
                                                {jenis.map((_, i) => (
                                                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip content={<PieTooltip />} />
                                            <Legend
                                                iconType="circle"
                                                iconSize={8}
                                                formatter={(v) => (
                                                    <span style={{ fontSize: 11, color: '#64748b' }}>{v}</span>
                                                )}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                            )}
                        </div>

                        {/* Bar Horizontal: Metode Pembayaran */}
                        <div className="lk-chart-card lk-chart-metode">
                            <div className="lk-chart-header">
                                <span className="lk-chart-title">Metode Pembayaran</span>
                            </div>
                            {loading ? (
                                <p className="lk-loading">Memuat...</p>
                            ) : metode.length === 0 ? (
                                <p className="lk-no-data">Belum ada data</p>
                            ) : (
                                <div className="lk-metode-list">
                                    {metode.map((m, i) => {
                                        const maxTotal = Math.max(...metode.map((x) => x.total));
                                        const pct = maxTotal > 0 ? (m.total / maxTotal) * 100 : 0;
                                        return (
                                            <div key={i} className="lk-metode-item">
                                                <div className="lk-metode-top">
                                                    <span className="lk-metode-name">{m.metode}</span>
                                                    <span className="lk-metode-val">{fmt(m.total)}</span>
                                                </div>
                                                <div className="lk-metode-track">
                                                    <div
                                                        className="lk-metode-fill"
                                                        style={{
                                                            width: `${pct}%`,
                                                            background: METODE_COLORS.default[i % 5],
                                                        }}
                                                    />
                                                </div>
                                                <span className="lk-metode-count">{m.jumlah} transaksi</span>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* ── Tabel Riwayat Transaksi Lunas ── */}
                <div className="lk-table-card">
                    <div className="lk-chart-header">
                        <span className="lk-chart-title">Riwayat Transaksi Lunas</span>
                        <div className="lk-table-header-right">
                            <span className="lk-table-count">{riwayat.length} transaksi</span>
                            {riwayat.length > 0 && (
                                <>
                                    <button
                                        className="lk-btn-export lk-btn-excel"
                                        onClick={exportExcel}
                                        title="Download Excel"
                                    >
                                        <MdDownload /> Excel
                                    </button>
                                    <button
                                        className="lk-btn-export lk-btn-pdf"
                                        onClick={exportPdf}
                                        title="Download PDF"
                                    >
                                        <MdDownload /> PDF
                                    </button>
                                </>
                            )}
                        </div>
                    </div>

                    {loading ? (
                        <p className="lk-loading">Memuat...</p>
                    ) : riwayat.length === 0 ? (
                        <p className="lk-no-data">Belum ada transaksi lunas di periode ini</p>
                    ) : (
                        <div className="lk-table-wrap">
                            <table className="lk-table">
                                <thead>
                                    <tr>
                                        <th>No. Nota</th>
                                        <th>Tanggal Lunas</th>
                                        <th>Nama Pelanggan</th>
                                        <th>Jenis Layanan</th>
                                        <th>Metode</th>
                                        <th>Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {currentRiwayat.map((r, i) => (
                                        <tr key={i}>
                                            <td className="lk-td-kode">{r.kode_service}</td>
                                            <td className="lk-td-date">{r.paid_at}</td>
                                            <td className="lk-td-nama">{r.nama_pelanggan}</td>
                                            <td>
                                                <span className={`lk-badge lk-jenis-${r.jenis_layanan}`}>
                                                    {r.jenis_layanan === 'service' ? 'Servis' : 'Maintenance'}
                                                </span>
                                            </td>
                                            <td className="lk-td-metode">{r.metode}</td>
                                            <td className="lk-td-total">{fmt(r.total)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>

                <div className="lk-pagination-container">
                    <div className="lk-pagination">
                        <p className="lk-pagination-info">
                            MENAMPILKAN {dataAwal} SAMPAI {dataAkhir} DARI {totalData} ENTRI
                        </p>
                        <div className="lk-pagination-buttons">
                            <button
                                className="lk-btn-page"
                                onClick={() => setHalamanAktif(prev => Math.max(prev - 1, 1))}
                                disabled={halamanAktif === 1}
                            >
                                <MdChevronLeft />
                            </button>
                            {[...Array(totalHalaman)].map((_, index) => {
                                const no = index + 1;
                                if (no <= 5) return (
                                    <button
                                        key={no}
                                        className={`lk-btn-page ${halamanAktif === no ? 'active' : ''}`}
                                        onClick={() => setHalamanAktif(no)}
                                    >
                                        {no}
                                    </button>
                                );
                                return null;
                            })}
                            <button
                                className="lk-btn-page"
                                onClick={() => setHalamanAktif(prev => Math.min(prev + 1, totalHalaman))}
                                disabled={halamanAktif === totalHalaman}
                            >
                                <MdChevronRight />
                            </button>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
}
