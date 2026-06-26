import { useEffect, useState, useRef, useCallback } from 'react';
import {
    MdStar,
    MdTrendingUp,
    MdTrendingDown,
    MdSearch,
    MdRateReview,
    MdPeople,
    MdCalendarToday,
} from 'react-icons/md';
import {
    LineChart,
    Line,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    CartesianGrid,
} from 'recharts';
import axiosInstance from '../../../utils/axios';
import { API_ENDPOINTS } from '../../../config/api';
import './evaluasi-owner.css';

/* ── helper: render bintang ──────────────────────────────────────────────── */
const StarRating = ({ rating }) => {
    return (
        <span className="ev-stars">
            {[1, 2, 3, 4, 5].map((s) => (
                <MdStar
                    key={s}
                    style={{ color: s <= rating ? '#fbbf24' : '#d1d5db', fontSize: 16 }}
                />
            ))}
        </span>
    );
};

/* ── helper: format tanggal ──────────────────────────────────────────────── */
const formatTanggal = (d) =>
    new Date(d).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });

/* ── tooltip recharts ────────────────────────────────────────────────────── */
const tooltipStyle = {
    contentStyle: {
        background: '#e4edff',
        border: 'none',
        borderRadius: 8,
        color: '#334155',
    },
};

/* ── komponen utama ──────────────────────────────────────────────────────── */
const EvaluasiOwner = () => {
    /* state evaluasi (summary + chart + issues) */
    const [summary, setSummary] = useState(null);
    const [ratingTrend, setRatingTrend] = useState([]);
    const [techRatings, setTechRatings] = useState([]);
    const [topIssues, setTopIssues] = useState([]);
    const [evalLoading, setEvalLoading] = useState(true);
    const [evalError, setEvalError] = useState(null);

    /* state tabel ulasan */
    const [reviews, setReviews] = useState([]);
    const [tableLoading, setTableLoading] = useState(true);
    const [tableError, setTableError] = useState(null);
    const [filterRating, setFilterRating] = useState('low'); // 'low' = 1-3
    const [searchText, setSearchText] = useState('');

    const debounceRef = useRef(null);

    /* ── load 4 endpoint evaluasi sekaligus ─────────────────────────────── */
    const loadEvaluasi = useCallback(async () => {
        try {
            setEvalLoading(true);
            setEvalError(null);

            const [sumRes, trendRes, techRes, issuesRes] = await Promise.all([
                axiosInstance.get(API_ENDPOINTS.OWNER.EVALUASI_SUMMARY),
                axiosInstance.get(API_ENDPOINTS.OWNER.EVALUASI_RATING_TREND),
                axiosInstance.get(API_ENDPOINTS.OWNER.EVALUASI_TECHNICIAN_RATINGS),
                axiosInstance.get(API_ENDPOINTS.OWNER.EVALUASI_TOP_ISSUES),
            ]);

            setSummary(sumRes.data.data);
            setRatingTrend(trendRes.data.data);
            setTechRatings(techRes.data.data);
            setTopIssues(issuesRes.data.data);
        } catch (err) {
            console.error('loadEvaluasi error:', err);
            setEvalError('Gagal memuat data evaluasi. Silakan coba lagi.');
        } finally {
            setEvalLoading(false);
        }
    }, []);

    /* ── load tabel ulasan (bisa difilter) ─────────────────────────────── */
    const loadReviews = useCallback(async (ratingFilter, search) => {
        try {
            setTableLoading(true);
            setTableError(null);

            let data = [];

            if (ratingFilter === 'low') {
                // Rating Rendah 1-3: 3 request paralel lalu gabung
                const [r1, r2, r3] = await Promise.all([
                    axiosInstance.get(API_ENDPOINTS.OWNER.REVIEWS, { params: { rating: 1, search: search || undefined } }),
                    axiosInstance.get(API_ENDPOINTS.OWNER.REVIEWS, { params: { rating: 2, search: search || undefined } }),
                    axiosInstance.get(API_ENDPOINTS.OWNER.REVIEWS, { params: { rating: 3, search: search || undefined } }),
                ]);
                data = [
                    ...(r1.data.data || []),
                    ...(r2.data.data || []),
                    ...(r3.data.data || []),
                ];
                // sort by created_at desc
                data.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
            } else if (ratingFilter === 'all') {
                const res = await axiosInstance.get(API_ENDPOINTS.OWNER.REVIEWS, {
                    params: { search: search || undefined },
                });
                data = res.data.data || [];
            } else {
                // filter rating tunggal (1–5)
                const res = await axiosInstance.get(API_ENDPOINTS.OWNER.REVIEWS, {
                    params: { rating: ratingFilter, search: search || undefined },
                });
                data = res.data.data || [];
            }

            setReviews(data);
        } catch (err) {
            console.error('loadReviews error:', err);
            setTableError('Gagal memuat data ulasan.');
        } finally {
            setTableLoading(false);
        }
    }, []);

    /* ── mount: load semua ───────────────────────────────────────────────── */
    useEffect(() => {
        loadEvaluasi();
    }, [loadEvaluasi]);

    useEffect(() => {
        loadReviews(filterRating, searchText);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filterRating]);

    /* ── debounce search ─────────────────────────────────────────────────── */
    const handleSearchChange = (e) => {
        const val = e.target.value;
        setSearchText(val);

        if (debounceRef.current) clearTimeout(debounceRef.current);
        debounceRef.current = setTimeout(() => {
            loadReviews(filterRating, val);
        }, 400);
    };

    /* ── badge tren ──────────────────────────────────────────────────────── */
    const renderTrendBadge = (tren) => {
        if (tren === null || tren === undefined) {
            return <span className="ev-badge-neutral">— Belum ada data bulan lalu</span>;
        }
        if (tren >= 0) {
            return (
                <span className="ev-badge-up">
                    <MdTrendingUp style={{ verticalAlign: 'middle' }} /> ↑ +{tren}
                </span>
            );
        }
        return (
            <span className="ev-badge-down">
                <MdTrendingDown style={{ verticalAlign: 'middle' }} /> ↓ {tren}
            </span>
        );
    };

    /* ── nama teknisi dari relasi service.technician ─────────────────────── */
    const getNmTeknisi = (review) => {
        return review?.service?.technician?.nm_teknisi || '—';
    };

    /* ── nama pelanggan dari relasi user ─────────────────────────────────── */
    const getNamaPelanggan = (review) => {
        return review?.user?.name || review?.nama || '—';
    };

    /* ── render ──────────────────────────────────────────────────────────── */
    return (
        <div className="ev-wrap">

            {/* HEADER */}
            <div className="ev-header">
                <h1 className="ev-title">Evaluasi Bisnis</h1>
                <p className="ev-subtitle">Pantau kepuasan pelanggan &amp; performa layanan toko</p>
            </div>

            {/* ── BAGIAN EVALUASI (summary + charts + issues) ─────────────────── */}
            {evalLoading ? (
                <div className="ev-loading">Memuat data evaluasi...</div>
            ) : evalError ? (
                <div className="ev-error">
                    {evalError}
                    <br />
                    <button className="ev-retry-btn" onClick={loadEvaluasi}>Coba Lagi</button>
                </div>
            ) : (
                <>
                    {/* ROW 1 — 3 cards */}
                    <div className="ev-sentiment-row">

                        {/* Card 1: Rata-rata Rating */}
                        <div className="ev-card">
                            <div className="ev-card-label">
                                <MdStar className="ev-card-icon" style={{ color: '#fbbf24' }} />
                                Rata-rata Rating
                            </div>
                            <div className="ev-card-big">{summary?.avg_rating ?? 0}</div>
                            <div className="ev-card-sub">dari skala 5</div>
                            <div className="ev-card-badge-row">
                                {renderTrendBadge(summary?.tren_vs_bulan_lalu)}
                                {summary?.tren_vs_bulan_lalu !== null && summary?.tren_vs_bulan_lalu !== undefined && (
                                    <span style={{ fontSize: 11, color: '#64748b' }}>vs bulan lalu</span>
                                )}
                            </div>
                        </div>

                        {/* Card 2: Total Ulasan */}
                        <div className="ev-card">
                            <div className="ev-card-label">
                                <MdRateReview className="ev-card-icon" />
                                Total Ulasan
                            </div>
                            <div className="ev-card-big">{summary?.total_ulasan ?? 0}</div>
                            <div className="ev-card-sub">ulasan masuk</div>
                        </div>

                        {/* Card 3: Progress Bar Puas vs Kecewa */}
                        <div className="ev-card">
                            <div className="ev-card-label">
                                <MdPeople className="ev-card-icon" />
                                Kepuasan Pelanggan
                            </div>
                            <div className="ev-progress-bar">
                                <div
                                    className="ev-progress-puas"
                                    style={{ width: `${summary?.persen_puas ?? 0}%` }}
                                />
                                <div
                                    className="ev-progress-kecewa"
                                    style={{ width: `${summary?.persen_kecewa ?? 0}%` }}
                                />
                            </div>
                            <div className="ev-progress-legend">
                                <div className="ev-legend-item">
                                    <span className="ev-legend-dot" style={{ background: '#4ade80' }} />
                                    Puas {summary?.persen_puas ?? 0}%
                                </div>
                                <div className="ev-legend-item">
                                    <span className="ev-legend-dot" style={{ background: '#ef4444' }} />
                                    Kecewa {summary?.persen_kecewa ?? 0}%
                                </div>
                                <div className="ev-legend-item">
                                    <span className="ev-legend-dot" style={{ background: '#e2e8f0' }} />
                                    Netral {Math.max(0, 100 - (summary?.persen_puas ?? 0) - (summary?.persen_kecewa ?? 0)).toFixed(1)}%
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ROW 2 — 2 chart berdampingan */}
                    <div className="ev-charts-row">

                        {/* Line Chart: Tren Rating Bulanan */}
                        <div className="ev-chart-card">
                            <div className="ev-chart-title">Tren Rating Bulanan</div>
                            {ratingTrend.length === 0 ? (
                                <div className="ev-empty">Belum ada data tren rating.</div>
                            ) : (
                                <ResponsiveContainer width="100%" height={220}>
                                    <LineChart data={ratingTrend} margin={{ top: 8, right: 12, left: -20, bottom: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                                        <XAxis
                                            dataKey="bulan"
                                            tick={{ fill: '#64748b', fontSize: 11 }}
                                            axisLine={false}
                                            tickLine={false}
                                        />
                                        <YAxis
                                            domain={[0, 5]}
                                            tick={{ fill: '#64748b', fontSize: 11 }}
                                            axisLine={false}
                                            tickLine={false}
                                        />
                                        <Tooltip
                                            formatter={(v) => [v !== null ? v : '—', 'Avg Rating']}
                                            {...tooltipStyle}
                                        />
                                        <Line
                                            type="monotone"
                                            dataKey="avg_rating"
                                            stroke="#818cf8"
                                            strokeWidth={2.5}
                                            dot={{ r: 4, fill: '#818cf8' }}
                                            activeDot={{ r: 6, fill: '#818cf8' }}
                                            connectNulls={false}
                                        />
                                    </LineChart>
                                </ResponsiveContainer>
                            )}
                        </div>

                        {/* Bar Chart: Rating per Teknisi */}
                        <div className="ev-chart-card">
                            <div className="ev-chart-title">Rating per Teknisi</div>
                            {techRatings.length === 0 ? (
                                <div className="ev-empty">Belum ada data rating teknisi.</div>
                            ) : (
                                <ResponsiveContainer width="100%" height={220}>
                                    <BarChart
                                        data={techRatings}
                                        layout="vertical"
                                        barCategoryGap={8}
                                        margin={{ top: 0, right: 30, left: 0, bottom: 0 }}
                                    >
                                        <XAxis
                                            type="number"
                                            domain={[0, 5]}
                                            tick={{ fill: '#64748b', fontSize: 11 }}
                                            axisLine={false}
                                            tickLine={false}
                                        />
                                        <YAxis
                                            type="category"
                                            dataKey="nm_teknisi"
                                            tick={{ fill: '#64748b', fontSize: 11 }}
                                            axisLine={false}
                                            tickLine={false}
                                            width={90}
                                            padding={{ top: 30, bottom: 30 }}
                                        />
                                        <Tooltip
                                            formatter={(v, name) => [v, 'Avg Rating']}
                                            {...tooltipStyle}
                                        />
                                        <Bar
                                            dataKey="avg_rating"
                                            fill="#2563eb"
                                            radius={[0, 6, 6, 0]}
                                            barSize={16}
                                            maxBarSize={20}
                                            label={{ position: 'right', fill: '#64748b', fontSize: 10, formatter: (v) => `${v}` }}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            )}
                        </div>
                    </div>

                    {/* ROW 3 — Top Issues */}
                    <div className="ev-issues-card">
                        <div className="ev-section-title">🔴 Top Issues dari Ulasan Negatif</div>
                        {topIssues.length === 0 ? (
                            <div className="ev-empty">Tidak ada data ulasan negatif saat ini.</div>
                        ) : (
                            <div className="ev-issues-list">
                                {topIssues.map((item, idx) => (
                                    <div className="ev-issue-item" key={idx}>
                                        <span className="ev-issue-rank">#{idx + 1}</span>
                                        <span className="ev-issue-keyword">{item.keyword}</span>
                                        <span className="ev-issue-badge">{item.frekuensi}×</span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </>
            )}

            {/* ROW 4 — Tabel Ulasan */}
            <div className="ev-table-card">
                <div className="ev-section-title">
                    <MdCalendarToday style={{ verticalAlign: 'middle', marginRight: 6 }} />
                    Tabel Ulasan
                </div>

                {/* Controls */}
                <div className="ev-controls">
                    <select
                        className="ev-select"
                        value={filterRating}
                        onChange={(e) => setFilterRating(e.target.value)}
                    >
                        <option value="all">Semua</option>
                        <option value="1">⭐ 1</option>
                        <option value="2">⭐ 2</option>
                        <option value="3">⭐ 3</option>
                        <option value="4">⭐ 4</option>
                        <option value="5">⭐ 5</option>
                        <option value="low">Rating Rendah (1-3)</option>
                    </select>

                    <div className="ev-search-wrap">
                        <MdSearch className="ev-search-icon" />
                        <input
                            type="text"
                            className="ev-search-input"
                            placeholder="Cari pelanggan atau komentar..."
                            value={searchText}
                            onChange={handleSearchChange}
                        />
                    </div>
                </div>

                {/* Table content */}
                {tableError ? (
                    <div className="ev-error">
                        {tableError}
                        <br />
                        <button
                            className="ev-retry-btn"
                            onClick={() => loadReviews(filterRating, searchText)}
                        >
                            Coba Lagi
                        </button>
                    </div>
                ) : tableLoading ? (
                    <div className="ev-loading">Memuat data ulasan...</div>
                ) : reviews.length === 0 ? (
                    <div className="ev-empty">Tidak ada ulasan yang sesuai filter.</div>
                ) : (
                    <div className="ev-table-wrap">
                        <table className="ev-table">
                            <thead>
                                <tr>
                                    <th>Tanggal</th>
                                    <th>Pelanggan</th>
                                    <th>Teknisi</th>
                                    <th>Rating</th>
                                    <th>Komentar</th>
                                </tr>
                            </thead>
                            <tbody>
                                {reviews.map((review) => (
                                    <tr key={review.id_review}>
                                        <td style={{ whiteSpace: 'nowrap' }}>
                                            {formatTanggal(review.created_at)}
                                        </td>
                                        <td>{getNamaPelanggan(review)}</td>
                                        <td style={{ whiteSpace: 'nowrap' }}>{getNmTeknisi(review)}</td>
                                        <td>
                                            <StarRating rating={review.rating} />
                                        </td>
                                        <td className="ev-komentar">
                                            {review.komentar || <span style={{ color: '#94a3b8', fontStyle: 'italic' }}>—</span>}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default EvaluasiOwner;
