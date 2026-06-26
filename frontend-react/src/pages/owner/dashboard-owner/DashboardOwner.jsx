import { useEffect, useState, useCallback } from "react";
import {
    MdCalendarToday,
    MdTrendingUp,
    MdTrendingDown,
    MdAttachMoney,
    MdLaptop,
    MdCheckCircle,
    MdStar,
} from "react-icons/md";
import {
    ComposedChart, Area, BarChart, Bar, Line,
    XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell
} from 'recharts';
import axiosInstance from '../../../utils/axios';
import { API_ENDPOINTS } from '../../../config/api';
import './DashboardOwner.css';

// ── helper format rupiah ────────────────────────────────────────────────────
const formatRupiah = (val) => {
    if (!val && val !== 0) return 'Rp —';
    return `Rp ${Number(val).toLocaleString('id-ID')}`;
};

// ── komponen review scroller ────────────────────────────────────────────────
const ReviewScroller = ({ reviews }) => {
    const [activeIdx, setActiveIdx] = useState(0);

    useEffect(() => {
        if (!reviews.length) return;
        const timer = setInterval(() => {
            setActiveIdx(prev => (prev + 1) % reviews.length);
        }, 3000);
        return () => clearInterval(timer);
    }, [reviews.length]);

    if (!reviews.length) return (
        <div className="db-review-scroller">
            <div className="db-review-card db-review-active">
                <p className="db-review-text" style={{ color: '#94a3b8', fontStyle: 'italic' }}>Belum ada ulasan.</p>
            </div>
        </div>
    );

    return (
        <div className="db-review-scroller">
            {reviews.map((r, i) => (
                <div
                    key={i}
                    className={`db-review-card ${i === activeIdx ? 'db-review-active' : ''} ${i === (activeIdx - 1 + reviews.length) % reviews.length ? 'db-review-exit' : ''}`}
                >
                    <p className="db-review-meta">{r.nama} &mdash; {r.device || 'Perangkat tidak diketahui'}</p>
                    <p className="db-review-text">{r.ulasan}</p>
                </div>
            ))}
        </div>
    );
};

// ── tooltip tren servis & pendapatan ────────────────────────────────────────
const TrendTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="custom-tooltip">
                <p className="tooltip-label">{label}</p>
                {payload.map((p, i) => (
                    <p key={i} style={{ color: p.color, margin: '2px 0' }}>
                        ● {p.dataKey === 'revenue'
                            ? formatRupiah(p.value)
                            : `${p.value} servis`}
                    </p>
                ))}
            </div>
        );
    }
    return null;
};

// ── tooltip monthly income ───────────────────────────────────────────────────
const IncomeTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div className="custom-tooltip">
                <p className="tooltip-label">{label}</p>
                <p style={{ color: '#2563eb', margin: '2px 0' }}>
                    ● {formatRupiah(payload[0]?.value)}
                </p>
            </div>
        );
    }
    return null;
};

// ── komponen utama ──────────────────────────────────────────────────────────
const DashboardOwner = () => {
    const ownerName = JSON.parse(localStorage.getItem('owner_data'))?.nm_owner || 'Owner';

    const [dashData, setDashData]   = useState(null);
    const [loading, setLoading]     = useState(true);
    const [error, setError]         = useState(null);

    // bulan saat ini untuk label antrean
    const currentMonthLabel = new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });

    const fetchDashboard = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const res = await axiosInstance.get(API_ENDPOINTS.OWNER.DASHBOARD);
            setDashData(res.data);
        } catch (err) {
            setError('Gagal memuat data dashboard. Silakan refresh halaman.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchDashboard();
    }, [fetchDashboard]);

    const getGreeting = () => {
        const h = new Date().getHours();
        if (h < 12) return 'Good morning';
        if (h < 17) return 'Good afternoon';
        return 'Good evening';
    };

    const getCurrentDate = () => {
        return new Date().toLocaleDateString('id-ID', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    };

    // ── derivasi data dari API ───────────────────────────────────────────────
    const averageRating     = dashData?.average_rating ?? 0;
    const totalReviews      = dashData?.total_reviews ?? 0;
    const recentReviews     = dashData?.recent_reviews ?? [];

    const antrean           = dashData?.antrean_bulan_ini ?? { total: 0, sedang_dikerjakan: 0, selesai: 0 };

    const revenueBulanIni   = dashData?.revenue_bulan_ini ?? 0;
    const persenKenaikan    = dashData?.persen_kenaikan;   // bisa null kalau bulan lalu 0
    const avgNilaiService   = dashData?.avg_nilai_service ?? 0;

    const trendData         = dashData?.monthly_trend    ?? [];
    const serviceTypeData   = dashData?.jenis_terbanyak  ?? [];
    const incomeData        = dashData?.monthly_revenue  ?? [];

    // highlight bar bulan ini (index terakhir di incomeData)
    const lastIncomeIdx = incomeData.length - 1;

    // ── render badge kenaikan/penurunan ─────────────────────────────────────
    const renderBadge = (persen) => {
        if (persen === null || persen === undefined) {
            return <span className="db-badge-neutral">— Tidak ada data bulan lalu</span>;
        }
        const isUp = persen >= 0;
        return (
            <span className={isUp ? 'db-badge-up' : 'db-badge-down'}>
                {isUp ? <MdTrendingUp style={{ verticalAlign: 'middle' }} /> : <MdTrendingDown style={{ verticalAlign: 'middle' }} />}
                {' '}{isUp ? '+' : ''}{persen}%
            </span>
        );
    };

    // ── loading / error state ───────────────────────────────────────────────
    if (loading) return (
        <div className="db-owner-wrap">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh', color: '#64748b' }}>
                Memuat data dashboard...
            </div>
        </div>
    );

    if (error) return (
        <div className="db-owner-wrap">
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', gap: 12 }}>
                <p style={{ color: '#ef4444' }}>{error}</p>
                <button onClick={fetchDashboard} style={{ padding: '8px 20px', borderRadius: 8, border: 'none', background: '#2563eb', color: '#fff', cursor: 'pointer' }}>
                    Coba Lagi
                </button>
            </div>
        </div>
    );

    return (
        <div className="db-owner-wrap">

            <div className="db-owner-topbar">
                <div>
                    <h1 className="db-owner-sambutan">Hallo, {ownerName}!</h1>
                    <p className="db-owner-anaksambutan">{getGreeting()}, berikut adalah ringkasan performa dari MS Komputer</p>
                </div>
                <div className="db-owner-topbar-kanan">
                    <div className="db-owner-tgl">
                        <MdCalendarToday className="db-owner-tgl-icon" />
                        <span>{getCurrentDate()}</span>
                    </div>
                </div>
            </div>

            <div className="db-owner-main">
                {/* ── KIRI ── */}
                <div className="db-owner-kiri">

                    {/* Card Ulasan */}
                    <div className="db-card db-card-ulasan">
                        <div className="db-card-header">
                            <span className="db-card-label">Ulasan Terbaru</span>
                        </div>
                        <div className="db-review-rating">
                            <MdStar className="db-icon-bintang" />
                            <span className="db-rating-ratingdidapat">{averageRating.toFixed(1)}</span>
                            <span className="db-rating-ratingmax">/ 5.0</span>
                        </div>
                        <p className="db-rating-sub">Berdasarkan {totalReviews} ulasan</p>
                        <ReviewScroller reviews={recentReviews} />
                    </div>

                    {/* Card Antrean */}
                    <div className="db-card db-card-putih">
                        <div className="db-card-header">
                            <span className="db-card-label">Status Antrean Service</span>
                        </div>
                        <div className="db-infoantrian-inti">
                            <p className="db-infoantrian-total">{antrean.total} Unit</p>
                            <p className="db-infoantrian-sub">Total antrean {currentMonthLabel}</p>
                        </div>
                        <div className="db-infoantrian-divider" />
                        <div className="db-infoantrian-list">
                            <div className="db-infoantrian-item item dikerjakan">
                                <MdLaptop className="db-infoantrian-icon icon-infoantrian-dikerjakan" />
                                <span className="db-infoantrian-label">Sedang Dikerjakan</span>
                                <span className="db-infoantrian-angkanya">{antrean.sedang_dikerjakan} Unit</span>
                            </div>
                            <div className="db-infoantrian-item item selesai">
                                <MdCheckCircle className="db-infoantrian-icon icon-infoantrian-selesai" />
                                <span className="db-infoantrian-label">Selesai Service</span>
                                <span className="db-infoantrian-angkanya">{antrean.selesai} Unit</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* ── KANAN ── */}
                <div className="db-owner-kanan">

                    {/* Stat Cards */}
                    <div className="db-statcard-owner">
                        <div className="db-stat-card">
                            <div className="db-stat-top">
                                <MdAttachMoney className="db-stat-icon icon-pendapatan-owner" />
                                <span className="db-stat-label">Pendapatan Bulan Ini</span>
                            </div>
                            <p className="db-stat-angka">{formatRupiah(revenueBulanIni)}</p>
                            <p className="db-stat-naikatwmines">
                                {renderBadge(persenKenaikan)} vs bulan lalu
                            </p>
                        </div>
                        <div className="db-stat-card">
                            <div className="db-stat-top">
                                <MdTrendingUp className="db-stat-icon icon-profit" />
                                <span className="db-stat-label">Rata-rata Nilai Service</span>
                            </div>
                            <p className="db-stat-angka">{formatRupiah(avgNilaiService)}</p>
                            <p className="db-stat-naikatwmines">Per pekerjaan selesai</p>
                        </div>
                    </div>

                    {/* Chart Tren Servis & Pendapatan */}
                    <div className="db-card db-card-putih db-chart-card">
                        <div className="db-chart-header">
                            <span className="db-card-label">Tren Servis & Pendapatan</span>
                            <div className="db-legend">
                                <span className="db-legend-dot green" /> Revenue
                                <span className="db-legend-dot purple" /> Jmlh Service
                            </div>
                        </div>
                        <ResponsiveContainer width="100%" height={200}>
                            <ComposedChart data={trendData} margin={{ top: 10, right: 20, left: -10, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="gradRevenue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%"  stopColor="#4ade80" stopOpacity={0.25} />
                                        <stop offset="95%" stopColor="#4ade80" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                                <XAxis
                                    dataKey="month"
                                    tick={{ fill: '#64748b', fontSize: 11 }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <YAxis
                                    yAxisId="revenue"
                                    orientation="left"
                                    tick={{ fill: '#64748b', fontSize: 10 }}
                                    axisLine={false}
                                    tickLine={false}
                                    tickFormatter={v => `${(v / 1000000).toFixed(0)}jt`}
                                    width={36}
                                />
                                <YAxis
                                    yAxisId="jumlah"
                                    orientation="right"
                                    tick={{ fill: '#818cf8', fontSize: 10 }}
                                    axisLine={false}
                                    tickLine={false}
                                    tickFormatter={v => `${v}x`}
                                    width={32}
                                />
                                <Tooltip content={<TrendTooltip />} />
                                <Area
                                    yAxisId="revenue"
                                    type="monotone"
                                    dataKey="revenue"
                                    stroke="#4ade80"
                                    strokeWidth={2}
                                    fill="url(#gradRevenue)"
                                    dot={false}
                                    activeDot={{ r: 5, fill: '#4ade80' }}
                                />
                                <Line
                                    yAxisId="jumlah"
                                    type="monotone"
                                    dataKey="jumlah"
                                    stroke="#818cf8"
                                    strokeWidth={2}
                                    dot={false}
                                    activeDot={{ r: 5, fill: '#818cf8' }}
                                />
                            </ComposedChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Bottom Row */}
                    <div className="db-bottom-row">

                        {/* Jenis Servis Terbanyak */}
                        <div className="db-card db-card-putih db-chart-card">
                            <div className="db-chart-header">
                                <span className="db-card-label">🔧 Jenis Servis Terbanyak</span>
                            </div>
                            {serviceTypeData.length === 0 ? (
                                <p style={{ color: '#94a3b8', fontSize: 12, padding: '12px 0', fontStyle: 'italic' }}>Belum ada data.</p>
                            ) : (
                                <ResponsiveContainer width="100%" height={160}>
                                    <BarChart data={serviceTypeData} layout="vertical" margin={{ top: 0, right: 20, left: 0, bottom: 0 }}>
                                        <XAxis type="number" hide />
                                        <YAxis
                                            type="category"
                                            dataKey="name"
                                            tick={{ fill: '#64748b', fontSize: 10 }}
                                            axisLine={false}
                                            tickLine={false}
                                            width={110}
                                        />
                                        <Tooltip
                                            formatter={v => [`${v} servis`, 'Jumlah']}
                                            contentStyle={{ background: '#e4edff', border: 'none', borderRadius: 8, color: '#334155' }}
                                        />
                                        <Bar
                                            dataKey="value"
                                            fill="#2563eb"
                                            radius={[0, 6, 6, 0]}
                                            barSize={14}
                                            label={{ position: 'right', fill: '#64748b', fontSize: 10, formatter: v => `${v}x` }}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            )}
                        </div>

                        {/* Monthly Income */}
                        <div className="db-card db-card-putih db-chart-card">
                            <div className="db-chart-header">
                                <span className="db-card-label">Pendapatan Bulanan</span>
                            </div>
                            <ResponsiveContainer width="100%" height={145}>
                                <BarChart data={incomeData} margin={{ top: 8, right: 0, left: -30, bottom: 0 }}>
                                    <XAxis
                                        dataKey="month"
                                        tick={{ fill: '#64748b', fontSize: 10 }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <YAxis hide />
                                    <Tooltip
                                        content={<IncomeTooltip />}
                                        cursor={{ fill: 'rgba(37,99,235,0.07)' }}
                                    />
                                    <Bar dataKey="income" radius={[4, 4, 0, 0]} barSize={18}>
                                        {incomeData.map((_, index) => (
                                            <Cell
                                                key={`cell-${index}`}
                                                fill={index === lastIncomeIdx ? '#2563eb' : '#93c5fd'}
                                            />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardOwner;
