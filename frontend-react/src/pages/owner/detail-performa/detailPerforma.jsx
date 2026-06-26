import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    MdArrowBack,
    MdStar,
    MdEmail,
    MdPhone,
    MdBuild,
    MdCheckCircle,
    MdAccessTime,
    MdNotes,
} from 'react-icons/md';
import {
    BarChart, Bar, XAxis, YAxis, Tooltip,
    ResponsiveContainer, CartesianGrid,
} from 'recharts';
import axiosInstance from '../../../utils/axios';
import { API_ENDPOINTS } from '../../../config/api';
import './detailPerforma.css';

const STORAGE_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api')
    .replace('/api', '');

const getProfilePictureUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    if (path.startsWith('storage/')) return `${STORAGE_URL}/${path}`;
    return `${STORAGE_URL}/storage/${path}`;
};

// ── Dummy chart data (diganti API nanti) ─────────────────────────────────────
const dummyMonthlyData = [
    { month: 'Jan', selesai: 8 },
    { month: 'Feb', selesai: 12 },
    { month: 'Mar', selesai: 10 },
    { month: 'Apr', selesai: 15 },
    { month: 'May', selesai: 18 },
    { month: 'Jun', selesai: 14 },
];

const KATEGORI_OPTIONS = ['Semua', 'Hardware', 'Software', 'Maintenance', 'Networking', 'Upgrade'];

const KATEGORI_ICON = {
    Hardware:    '🔧',
    Software:    '🖥️',
    Maintenance: '⚙️',
    Networking:  '🌐',
    Upgrade:     '⬆️',
};

const DetailPerforma = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [tech, setTech]                   = useState(null);
    const [rating, setRating]               = useState(null);
    const [recentServices, setRecentServices] = useState([]);
    const [notes, setNotes]                 = useState([]);
    const [notesLoading, setNotesLoading]   = useState(true);
    const [kategoriFilter, setKategoriFilter] = useState('Semua');
    const [loading, setLoading]             = useState(true);
    const [error, setError]                 = useState(null);

    useEffect(() => {
        const fetchAll = async () => {
            setLoading(true);
            setError(null);
            try {
                const techRes = await axiosInstance.get(API_ENDPOINTS.OWNER.TECHNICIANS);
                const list = techRes.data.data || [];
                const found = list.find((t) => String(t.id_teknisi) === String(id));
                if (!found) throw new Error('Teknisi tidak ditemukan');
                setTech(found);

                const ratingRes = await axiosInstance.get(
                    API_ENDPOINTS.OWNER.TECHNICIAN_RATING(id)
                );
                setRating(ratingRes.data);

                const servRes = await axiosInstance.get(API_ENDPOINTS.OWNER.SERVICES, {
                    params: { id_teknisi: id },
                });
                const services = servRes.data.data || servRes.data || [];
                setRecentServices(Array.isArray(services) ? services.slice(0, 5) : []);
            } catch (err) {
                setError(err.message || 'Gagal memuat data');
            } finally {
                setLoading(false);
            }
        };

        fetchAll();
    }, [id]);

    // Fetch catatan — re-fetch saat filter berubah
    useEffect(() => {
        if (!id) return;
        const fetchNotes = async () => {
            setNotesLoading(true);
            try {
                const res = await axiosInstance.get(
                    API_ENDPOINTS.OWNER.TECHNICIAN_NOTES(id),
                    { params: { kategori: kategoriFilter } }
                );
                setNotes(res.data.data || []);
            } catch {
                setNotes([]);
            } finally {
                setNotesLoading(false);
            }
        };
        fetchNotes();
    }, [id, kategoriFilter]);

    if (loading) {
        return (
            <div className="dp-container">
                <div className="dp-wrapper">
                    <p className="dp-loading">Memuat data teknisi...</p>
                </div>
            </div>
        );
    }

    if (error || !tech) {
        return (
            <div className="dp-container">
                <div className="dp-wrapper">
                    <p className="dp-error">{error || 'Data tidak ditemukan'}</p>
                    <button className="dp-btn-back" onClick={() => navigate('/owner/performa-teknisi')}>
                        ← Kembali
                    </button>
                </div>
            </div>
        );
    }

    const avgRating = Number(rating?.average_rating ?? 0).toFixed(1);
    const totalReviews = rating?.total_reviews ?? 0;
    const totalServices = rating?.total_services ?? 0;

    return (
        <div className="dp-container">
            <div className="dp-wrapper">

                {/* ── Top bar ── */}
                <div className="dp-topbar">
                    <div className="dp-topbar-title">
                        <nav className="dp-breadcrumb">
                            <span
                                className="dp-breadcrumb-link"
                                onClick={() => navigate('/owner/performa-teknisi')}
                            >
                                Performa Teknisi
                            </span>
                            <span className="dp-breadcrumb-sep">/</span>
                            <span className="dp-breadcrumb-current">#{tech.id_teknisi}</span>
                        </nav>
                        <h1>Performa Teknisi</h1>
                        <p>Detail kinerja dan informasi teknisi</p>
                    </div>
                </div>

                <div className="dp-main">
                    {/* ── Kolom Kiri: Employee Details ── */}
                    <div className="dp-left">
                        <div className="dp-card dp-employee-card">
                            <div className="dp-card-header">
                                <span className="dp-card-title">👤 Detail Teknisi</span>
                            </div>

                            {/* Foto + nama */}
                            <div className="dp-profile-top">
                                <div className="dp-ava-xl">
                                    {tech.profile_picture ? (
                                        <img
                                            src={getProfilePictureUrl(tech.profile_picture)}
                                            alt={tech.nm_teknisi}
                                        />
                                    ) : (
                                        tech.nm_teknisi?.substring(0, 2).toUpperCase()
                                    )}
                                </div>
                                <div className="dp-profile-info">
                                    <h2>{tech.nm_teknisi}</h2>
                                    <span className="dp-badge-aktif">● Aktif</span>
                                </div>
                            </div>

                            {/* Info grid */}
                            <div className="dp-info-grid">
                                <div className="dp-info-item">
                                    <span className="dp-info-label">
                                        <MdBuild className="dp-info-icon" /> Spesialis
                                    </span>
                                    <span className="dp-info-val">
                                        {tech.spesialis_teknisi || 'Belum diatur'}
                                    </span>
                                </div>
                                <div className="dp-info-item">
                                    <span className="dp-info-label">
                                        <MdBuild className="dp-info-icon" /> ID Teknisi
                                    </span>
                                    <span className="dp-info-val">#{tech.id_teknisi}</span>
                                </div>
                                <div className="dp-info-item">
                                    <span className="dp-info-label">
                                        <MdEmail className="dp-info-icon" /> Email
                                    </span>
                                    <span className="dp-info-val">{tech.email_teknisi}</span>
                                </div>
                                <div className="dp-info-item">
                                    <span className="dp-info-label">
                                        <MdPhone className="dp-info-icon" /> Telepon
                                    </span>
                                    <span className="dp-info-val">
                                        {tech.no_telp_teknisi || '-'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* ── Stat ringkasan ── */}
                        <div className="dp-stat-row">
                            <div className="dp-stat-card dp-stat-blue">
                                <div className="dp-stat-header">
                                    <p className="dp-stat-label">Total Servis</p>
                                    <MdCheckCircle className="dp-stat-icon" />
                                </div>
                                <p className="dp-stat-val">{totalServices}</p>
                            </div>

                            <div className="dp-stat-card dp-stat-yellow">
                                <div className="dp-stat-header">
                                    <p className="dp-stat-label">Rating</p>
                                    <MdStar className="dp-stat-icon" />
                                </div>
                                <p className="dp-stat-val">{avgRating}</p>
                            </div>

                            <div className="dp-stat-card dp-stat-purple">
                                <div className="dp-stat-header">
                                    <p className="dp-stat-label">Ulasan</p>
                                    <MdAccessTime className="dp-stat-icon" />
                                </div>
                                <p className="dp-stat-val">{totalReviews}</p>
                            </div>
                        </div>

                        {/* ── Catatan Teknisi ── */}
                        <div className="dp-card dp-notes-card">
                            <div className="dp-notes-header">
                                <span className="dp-card-title dp-notes-title">
                                    <MdNotes className="dp-notes-icon" /> Catatan Teknisi
                                </span>
                                <select
                                    className="dp-notes-dropdown"
                                    value={kategoriFilter}
                                    onChange={(e) => setKategoriFilter(e.target.value)}
                                >
                                    {KATEGORI_OPTIONS.map((k) => (
                                        <option key={k} value={k}>{k}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="dp-notes-scroll">
                                {notesLoading ? (
                                    <div className="dp-notes-empty">Memuat catatan...</div>
                                ) : notes.length === 0 ? (
                                    <div className="dp-notes-empty">Belum ada catatan</div>
                                ) : (
                                    notes.map((note) => (
                                        <div key={note.id} className="dp-note-item">
                                            <div className="dp-note-top">
                                                <span className="dp-note-kode">{note.kode_service}</span>
                                                <span className="dp-note-kategori">
                                                    {KATEGORI_ICON[note.kategori] ?? '📝'} {note.kategori}
                                                </span>
                                                <span className="dp-note-tgl">{note.created_at}</span>
                                            </div>
                                            <p className="dp-note-judul">{note.judul}</p>
                                            <p className="dp-note-solusi">{note.solusi}</p>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </div>

                    {/* ── Kolom Kanan: KPI + Recent Activity ── */}
                    <div className="dp-right">

                        {/* KPI Chart */}
                        <div className="dp-card dp-kpi-card">
                            <div className="dp-card-header">
                                <span className="dp-card-title">📈 KPI Performa</span>
                                <div className="dp-rating-main">
                                    <MdStar className="dp-icon-star" />
                                    <span className="dp-rating-big">{avgRating}</span>
                                    <span className="dp-rating-sub">/ 5.0</span>
                                </div>
                            </div>
                            <p className="dp-kpi-sub">
                                Berdasarkan {totalReviews} ulasan pelanggan
                            </p>
                            <ResponsiveContainer width="100%" height={180}>
                                <BarChart
                                    data={dummyMonthlyData}
                                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                                >
                                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                                    <XAxis
                                        dataKey="month"
                                        tick={{ fill: '#94a3b8', fontSize: 11 }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <YAxis
                                        tick={{ fill: '#94a3b8', fontSize: 11 }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <Tooltip
                                        formatter={(v) => [`${v} servis`, 'Selesai']}
                                        contentStyle={{
                                            background: '#e7eeff',
                                            border: 'none',
                                            borderRadius: 8,
                                            color: '#e2e8f0',
                                            fontSize: 12,
                                        }}
                                    />
                                    <Bar
                                        dataKey="selesai"
                                        fill="#2563EB"
                                        radius={[6, 6, 0, 0]}
                                        barSize={28}
                                    />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        {/* Recent Activity */}
                        <div className="dp-card dp-activity-card">
                            <div className="dp-card-header">
                                <span className="dp-card-title">Servis Terbaru</span>
                            </div>
                            {recentServices.length === 0 ? (
                                <p className="dp-no-activity">Belum ada data servis</p>
                            ) : (
                                <div className="dp-activity-list">
                                    {recentServices.map((s, i) => (
                                        <div key={i} className="dp-activity-item">
                                            <div className="dp-activity-dot" />
                                            <div className="dp-activity-info">
                                                <span className="dp-activity-kode">
                                                    {s.kode_service || `#${s.id_service}`}
                                                </span>
                                                <span className="dp-activity-device">
                                                    {s.merek} {s.tipe}
                                                </span>
                                            </div>
                                            <span className={`dp-activity-status dp-status-${s.status}`}>
                                                {s.status}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DetailPerforma;
