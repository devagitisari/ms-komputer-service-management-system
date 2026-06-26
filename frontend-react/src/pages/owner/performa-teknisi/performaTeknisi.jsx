import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    MdPeopleAlt,
    MdBuild,
    MdVisibility,
    MdCheckCircle,
    MdStar,
    MdEmojiEvents,
    MdChevronLeft,
    MdChevronRight,
} from 'react-icons/md';
import axiosInstance from '../../../utils/axios';
import { API_ENDPOINTS } from '../../../config/api';
import './performaTeknisi.css';

const STORAGE_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api')
    .replace('/api', '');

const getProfilePictureUrl = (path) => {
    if (!path) return null;
    if (path.startsWith('http')) return path;
    if (path.startsWith('storage/')) return `${STORAGE_URL}/${path}`;
    return `${STORAGE_URL}/storage/${path}`;
};

const MEDAL = ['🥇', '🥈', '🥉'];
const MEDAL_COLORS = ['#f59e0b', '#94a3b8', '#cd7c4a'];

const PerformaTeknisi = () => {
    const [technicians, setTechnicians]       = useState([]);
    const [top3, setTop3]                     = useState([]);
    const [serviceStats, setServiceStats]     = useState(null);
    const [loading, setLoading]               = useState(true);
    const [loadingExtra, setLoadingExtra]     = useState(true);
    const [error, setError]                   = useState(null);
    const [searchTerm, setSearchTerm]         = useState('');
    const [halamanAktif, setHalamanAktif]     = useState(1);
    const dataPerHalaman = 5;
    const navigate = useNavigate();

    const fetchTechnicians = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await axiosInstance.get(API_ENDPOINTS.OWNER.TECHNICIANS);
            setTechnicians(res.data.data || []);
        } catch (err) {
            setError('Gagal memuat data teknisi');
        } finally {
            setLoading(false);
        }
    };

    const fetchExtra = async () => {
        setLoadingExtra(true);
        try {
            const [top3Res, statsRes] = await Promise.all([
                axiosInstance.get(API_ENDPOINTS.OWNER.PERFORMA_TOP3),
                axiosInstance.get(API_ENDPOINTS.OWNER.PERFORMA_SERVICE_STATS),
            ]);
            setTop3(top3Res.data.data || []);
            setServiceStats(statsRes.data);
        } catch {
            // gagal silent — card tetap tampil dengan skeleton
        } finally {
            setLoadingExtra(false);
        }
    };

    useEffect(() => {
        fetchTechnicians();
        fetchExtra();
    }, []);

    const filteredTech = technicians.filter((tech) =>
        tech.nm_teknisi?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tech.email_teknisi?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tech.spesialis_teknisi?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Pagination
    const totalData     = filteredTech.length;
    const totalHalaman  = Math.max(1, Math.ceil(totalData / dataPerHalaman));
    const dataAwal      = totalData === 0 ? 0 : (halamanAktif - 1) * dataPerHalaman + 1;
    const dataAkhir     = Math.min(halamanAktif * dataPerHalaman, totalData);
    const currentTableData = filteredTech.slice((halamanAktif - 1) * dataPerHalaman, halamanAktif * dataPerHalaman);

    const totalSpesialis = new Set(
        technicians.map((t) => t.spesialis_teknisi).filter(Boolean)
    ).size;

    // Bulan dari salah satu response (sama saja)
    const bulanLabel = serviceStats?.bulan ?? top3?.bulan ?? '';

    return (
        <div className="pt-container">
            <div className="pt-wrapper">

                {/* ── Header ── */}
                <div className="pt-header">
                    <h1>Performa Teknisi</h1>
                    <p>Pantau kinerja dan data seluruh teknisi MS Komputer</p>
                </div>

                {/* ── Stat Cards Row ── */}
                <div className="pt-statcards-row">

                    {/* Kolom kiri: 2 card kecil + service stats */}
                    <div className="pt-statcards-left">
                        <div className="pt-statcards-top">
                            <div className="pt-card pt-card-purple">
                                <div className="pt-card-top">
                                    <p>Total Teknisi</p>
                                    <MdPeopleAlt className="pt-icon pt-icon-purple" />
                                </div>
                                <h2>{technicians.length} Personel</h2>
                            </div>
                            <div className="pt-card pt-card-blue">
                                <div className="pt-card-top">
                                    <p>Bidang Spesialis</p>
                                    <MdBuild className="pt-icon pt-icon-blue" />
                                </div>
                                <h2>{totalSpesialis} Bidang</h2>
                            </div>
                        </div>

                        {/* Service Selesai Bulan Ini */}
                        <div className="pt-card pt-card-green pt-service-stats">
                            <div className="pt-card-top">
                                <p>Service Selesai Bulan Ini</p>
                                <MdCheckCircle className="pt-icon pt-icon-green" />
                            </div>

                            {loadingExtra ? (
                                <div className="pt-stats-skeleton">
                                    <div className="pt-skel-line" />
                                    <div className="pt-skel-line pt-skel-short" />
                                    <div className="pt-skel-line pt-skel-short" />
                                </div>
                            ) : serviceStats ? (
                                <>
                                    <div className="pt-stats-main">
                                        <span className="pt-stats-count">
                                            {serviceStats.total_selesai}
                                            <span className="pt-stats-total"> / {serviceStats.total_masuk} service</span>
                                        </span>
                                        <span className="pt-stats-persen">{serviceStats.persen_selesai}%</span>
                                    </div>
                                    <div className="pt-progress-wrap">
                                        <div className="pt-progress-bar-bg">
                                            <div
                                                className="pt-progress-bar-fill pt-fill-green"
                                                style={{ width: `${serviceStats.persen_selesai}%` }}
                                            />
                                        </div>
                                    </div>

                                    <div className="pt-stats-breakdown">
                                        <div className="pt-breakdown-item">
                                            <span className="pt-breakdown-label">SRV</span>
                                            <div className="pt-progress-bar-bg pt-progress-sm">
                                                <div
                                                    className="pt-progress-bar-fill pt-fill-blue"
                                                    style={{ width: `${serviceStats.persen_srv}%` }}
                                                />
                                            </div>
                                            <span className="pt-breakdown-val">{serviceStats.srv_selesai} ({serviceStats.persen_srv}%)</span>
                                        </div>
                                        <div className="pt-breakdown-item">
                                            <span className="pt-breakdown-label">MNT</span>
                                            <div className="pt-progress-bar-bg pt-progress-sm">
                                                <div
                                                    className="pt-progress-bar-fill pt-fill-orange"
                                                    style={{ width: `${serviceStats.persen_mnt}%` }}
                                                />
                                            </div>
                                            <span className="pt-breakdown-val">{serviceStats.mnt_selesai} ({serviceStats.persen_mnt}%)</span>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <p className="pt-stats-empty">Data tidak tersedia</p>
                            )}
                        </div>
                    </div>

                    {/* Kolom kanan: TOP 3 */}
                    <div className="pt-card pt-card-top3">
                        <div className="pt-card-top">
                            <p>TOP 3 Teknisi</p>
                            <MdEmojiEvents className="pt-icon pt-icon-gold" />
                        </div>
                        {bulanLabel && <span className="pt-top3-bulan">{bulanLabel}</span>}

                        {loadingExtra ? (
                            <div className="pt-stats-skeleton">
                                {[1,2,3].map(i => <div key={i} className="pt-skel-line" />)}
                            </div>
                        ) : top3.length === 0 ? (
                            <div className="pt-top3-empty">
                                <MdStar className="pt-top3-empty-icon" />
                                <span>Belum ada data rating bulan ini</span>
                            </div>
                        ) : (
                            <div className="pt-top3-list">
                                {top3.map((tech, i) => (
                                    <div
                                        key={tech.id_teknisi}
                                        className={`pt-top3-item pt-top3-rank${i + 1}`}
                                    >
                                        <span className="pt-top3-medal">{MEDAL[i]}</span>

                                        <div className="pt-top3-ava">
                                            {tech.profile_picture ? (
                                                <img
                                                    src={getProfilePictureUrl(tech.profile_picture)}
                                                    alt={tech.nm_teknisi}
                                                />
                                            ) : (
                                                tech.nm_teknisi?.substring(0, 2).toUpperCase()
                                            )}
                                        </div>

                                        <div className="pt-top3-info">
                                            <span className="pt-top3-nama">{tech.nm_teknisi}</span>
                                            {tech.spesialis_teknisi && (
                                                <span className="pt-top3-spesialis">{tech.spesialis_teknisi}</span>
                                            )}
                                        </div>

                                        <div className="pt-top3-rating">
                                            <MdStar style={{ color: MEDAL_COLORS[i], fontSize: 16 }} />
                                            <span style={{ color: MEDAL_COLORS[i] }}>{tech.avg_rating.toFixed(1)}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* ── Table ── */}
                <div className="pt-tablepanel">
                    <div className="pt-table-section">
                        <input
                            type="text"
                            className="pt-search"
                            placeholder="Cari nama, email, atau spesialis..."
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                setHalamanAktif(1);
                            }}
                        />

                        <div className="pt-table-wrap">
                            <table className="pt-table">
                                <thead>
                                    <tr>
                                        <th>Teknisi</th>
                                        <th>Email &amp; Telepon</th>
                                        <th>Spesialis</th>
                                        <th>Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr>
                                            <td colSpan="4" className="pt-center">Memuat data...</td>
                                        </tr>
                                    ) : error ? (
                                        <tr>
                                            <td colSpan="4" className="pt-center pt-error">{error}</td>
                                        </tr>
                                    ) : filteredTech.length === 0 ? (
                                        <tr>
                                            <td colSpan="4" className="pt-center">Data tidak ditemukan</td>
                                        </tr>
                                    ) : currentTableData.map((tech) => (
                                        <tr key={tech.id_teknisi}>
                                            <td>
                                                <div className="pt-info-user">
                                                    <div className="pt-ava">
                                                        {tech.profile_picture ? (
                                                            <img
                                                                src={getProfilePictureUrl(tech.profile_picture)}
                                                                alt={tech.nm_teknisi}
                                                            />
                                                        ) : (
                                                            tech.nm_teknisi?.substring(0, 2).toUpperCase()
                                                        )}
                                                    </div>
                                                    <div className="pt-namanya">
                                                        <span className="pt-nama">{tech.nm_teknisi}</span>
                                                        <span className="pt-id">ID: #{tech.id_teknisi}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="pt-email-telp">
                                                    <span>{tech.email_teknisi}</span>
                                                    <span className="pt-telp">{tech.no_telp_teknisi || '-'}</span>
                                                </div>
                                            </td>
                                            <td>
                                                <span className="pt-badge-spesialis">
                                                    {tech.spesialis_teknisi || 'Belum diatur'}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="pt-aksi">
                                                    <button
                                                        className="pt-btn-lihat"
                                                        onClick={() => navigate(`/owner/performa-teknisi/${tech.id_teknisi}`)}
                                                        title="Lihat detail performa"
                                                    >
                                                        <MdVisibility />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* Pagination */}
                        <div className="pt-pagination-container">
                            <div className="pt-pagination">
                                <p className="pt-pagination-info">
                                    MENAMPILKAN {dataAwal} SAMPAI {dataAkhir} DARI {totalData} ENTRI
                                </p>
                                <div className="pt-pagination-buttons">
                                    <button
                                        className="pt-btn-page"
                                        onClick={() => setHalamanAktif(prev => Math.max(prev - 1, 1))}
                                        disabled={halamanAktif === 1}
                                    >
                                        <MdChevronLeft />
                                    </button>

                                    {[...Array(totalHalaman)].map((_, index) => {
                                        const nomorHalaman = index + 1;
                                        if (nomorHalaman <= 5) {
                                            return (
                                                <button
                                                    key={nomorHalaman}
                                                    className={`pt-btn-page ${halamanAktif === nomorHalaman ? 'active' : ''}`}
                                                    onClick={() => setHalamanAktif(nomorHalaman)}
                                                >
                                                    {nomorHalaman}
                                                </button>
                                            );
                                        }
                                        return null;
                                    })}

                                    <button
                                        className="pt-btn-page"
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
            </div>
        </div>
    );
};

export default PerformaTeknisi;
