import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    MdAssignmentTurnedIn,
    MdBuildCircle,
    MdCalendarMonth,
    MdCalendarToday,
    MdLeaderboard,
    MdStar,
} from "react-icons/md";
import axiosInstance from '../../../utils/axios';
import { API_ENDPOINTS } from '../../../config/api';
import './dashboard-tech.css';

const DashboardTech = () => {
    const navigate = useNavigate();
    const [services, setServices] = useState([]);
    const [ranking, setRanking] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [kerjakanLoading, setKerjakanLoading] = useState(null); // id_service yang sedang diproses

    const fetchData = async () => {
        try {
            setLoading(true);
            setError(null);
            const servicesRes = await axiosInstance.get(API_ENDPOINTS.TEKNISI.SERVICES);
            setServices(servicesRes.data.data || []);
        } catch (err) {
            setError(err.response?.data?.message || 'Gagal memuat data. Silakan coba lagi.');
        } finally {
            setLoading(false);
        }
    };

    const fetchRanking = async () => {
        try {
            const res = await axiosInstance.get(API_ENDPOINTS.TEKNISI.RANKING);
            setRanking(res.data);
        } catch {
            // silent — card ranking tidak muncul jika gagal
        }
    };

    useEffect(() => {
        fetchData();
        fetchRanking();
    }, []);

    // Tabel service pending: hanya kode_service berawalan "SRV", status "ditugaskan"
    const pendingServices = services.filter(
        s => s.status === 'ditugaskan' && s.kode_service?.startsWith('SRV')
    );

    // Statistik: hitung berdasarkan semua data
    const ditugaskanCount = services.filter(s => s.status === 'ditugaskan').length;
    const maintenanceAntrianCount = services.filter(
        s => s.status === 'ditugaskan' && s.kode_service?.startsWith('MNT')
    ).length;

    // Sub-info utk card "Ditugaskan"
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const todayEnd = new Date();
    todayEnd.setHours(23, 59, 59, 999);

    const selesaiHariIniCount = services.filter(s => {
        if (s.status !== 'selesai') return false;
        const updatedAt = new Date(s.updated_at);
        return updatedAt >= todayStart && updatedAt <= todayEnd;
    }).length;

    const sedangDikerjakanCount = services.filter(s => s.status === 'diproses').length;

    // "Selesai bulan ini" — MNT + selesai + updated_at dalam bulan & tahun ini
    const nowMonth = new Date().getMonth();
    const nowYear = new Date().getFullYear();
    const mntSelesaiBulanIniCount = services.filter(s => {
        if (s.status !== 'selesai') return false;
        if (!s.kode_service?.startsWith('MNT')) return false;
        const updatedAt = new Date(s.updated_at);
        return updatedAt.getMonth() === nowMonth && updatedAt.getFullYear() === nowYear;
    }).length;

    // Tombol Kerjakan: update status ke "diproses" via API dan navigasi ke detail
    const handleKerjakan = async (idService) => {
        setKerjakanLoading(idService);
        try {
            await axiosInstance.post(API_ENDPOINTS.TEKNISI.SERVICE_PROGRESS(idService), {
                status: 'diproses',
            });
            // Navigasi ke halaman detail service teknisi
            navigate(`/detail-servtech/${idService}`);
        } catch (err) {
            alert(err.response?.data?.message || 'Gagal memulai pengerjaan. Coba lagi.');
        } finally {
            setKerjakanLoading(null);
        }
    };

    // Parse tanggal sebagai local date (hindari UTC timezone shift)
    // "2026-05-22" → new Date(2026, 4, 22) → local midnight, bukan UTC midnight
    const parseLocalDate = (dateStr) => {
        if (!dateStr) return null;
        const [year, month, day] = String(dateStr).split('T')[0].split('-').map(Number);
        return new Date(year, month - 1, day);
    };

    // Range: hari ini s/d 7 hari ke depan (inklusif), berdasarkan local time
    const todayLocal = new Date();
    todayLocal.setHours(0, 0, 0, 0);
    const sevenDaysLater = new Date(todayLocal);
    sevenDaysLater.setDate(todayLocal.getDate() + 7);
    sevenDaysLater.setHours(23, 59, 59, 999);

    const maintenanceSchedules = services.filter(s => {
        if (!s.kode_service?.startsWith('MNT')) return false;
        if (s.status !== 'ditugaskan') return false;
        const tgl = parseLocalDate(s.tanggal_maintenance);
        if (!tgl) return false;
        return tgl >= todayLocal && tgl <= sevenDaysLater;
    }).sort((a, b) => {
        return parseLocalDate(a.tanggal_maintenance) - parseLocalDate(b.tanggal_maintenance);
    });

    // "Dijadwalkan minggu ini" — reuse maintenanceSchedules yang sudah dihitung
    const dijadwalkanMingguIniCount = maintenanceSchedules.length;

    const formatTanggal = (dateStr) => {
        if (!dateStr) return '-';
        return new Date(dateStr).toLocaleDateString('id-ID', {
            day: 'numeric', month: 'short', year: 'numeric'
        });
    };

    const getCurrentDate = () => {
        return new Date().toLocaleDateString('en-US', {
            year: 'numeric', month: 'short', day: 'numeric'
        });
    };

    if (loading) {
        return <div className="loading-state">Memuat data...</div>;
    }

    if (error) {
        return <div className="error-state">{error}</div>;
    }

    return (
        <div className="container-dashboard-teknisi">
            <div className="dashboardtech-wrapper">
                <div className="headerdashboard-teknisi">
                    <h1>Selamat Datang, Teknisi</h1>
                    <div className="text-tgl-tech">
                        <p>Berikut adalah ringkasan aktivitas Anda hari ini</p>
                        <div className="tgl-tech">
                            <MdCalendarToday /> <span>{getCurrentDate()}</span>
                        </div>
                    </div>
                </div>

                <div className="statictic-dashboardtech">
                    <div className="carddb-tech pending-service">
                        <div className="info-statistic-tech">
                            <div className="title-icon-stattech">
                                <p>Ditugaskan</p>
                                <MdAssignmentTurnedIn className="icon icon-pendserv" />
                            </div>
                            <h2>{ditugaskanCount}</h2>
                            <div className="card-subinfo-divider" />
                            <div className="card-subinfo-list">
                                <div className="card-subinfo-row">
                                    <span className="card-subinfo-label">Selesai hari ini</span>
                                    <span className="card-subinfo-value">{selesaiHariIniCount}</span>
                                </div>
                                <div className="card-subinfo-row">
                                    <span className="card-subinfo-label">Sedang dikerjakan</span>
                                    <span className="card-subinfo-value">{sedangDikerjakanCount}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="carddb-tech in-progress">
                        <div className="info-statistic-tech">
                            <div className="title-icon-stattech">
                                <p>Antrian Maintenance</p>
                                <MdBuildCircle className="icon icon-inprogress" />
                            </div>
                            <h2>{maintenanceAntrianCount}</h2>
                            <div className="card-subinfo-divider" />
                            <div className="card-subinfo-list">
                                <div className="card-subinfo-row">
                                    <span className="card-subinfo-label">Dijadwalkan minggu ini</span>
                                    <span className="card-subinfo-value">{dijadwalkanMingguIniCount}</span>
                                </div>
                                <div className="card-subinfo-row">
                                    <span className="card-subinfo-label">Selesai bulan ini</span>
                                    <span className="card-subinfo-value">{mntSelesaiBulanIniCount}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Card Ranking Personal */}
                    {ranking && (
                        <div className="carddb-tech ranking-tech">
                            <div className="info-statistic-tech">
                                <div className="title-icon-stattech">
                                    <p>Ranking Bulan Ini</p>
                                    <MdLeaderboard className="icon icon-ranking" />
                                </div>
                                <div className="ranking-body">
                                    <div className="ranking-posisi">
                                        <span className="ranking-hash">#</span>
                                        <span className="ranking-angka">{ranking.posisi}</span>
                                        <span className="ranking-dari">dari {ranking.total_teknisi}</span>
                                    </div>
                                    <div className="ranking-rating">
                                        <MdStar className="ranking-star" />
                                        <span>{ranking.avg_rating > 0 ? ranking.avg_rating.toFixed(1) : '–'}</span>
                                    </div>
                                    <p className="ranking-label">{ranking.label}</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                <div className="serv-pending-jdwalmaintenance">
                    <div className="table-container-tech">
                        <div className="section-header-tech">
                            <h3>Daftar Service Pending</h3>
                        </div>
                        <table className="tech-table-servpending">
                            <thead>
                                <tr>
                                    <th>ID Service</th>
                                    <th>Nama Pelanggan</th>
                                    <th>Device</th>
                                    <th>Keluhan</th>
                                    <th>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {pendingServices.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" style={{ textAlign: 'center', color: '#94a3b8' }}>
                                            Tidak ada service pending
                                        </td>
                                    </tr>
                                ) : (
                                    pendingServices.map((item) => (
                                        <tr key={item.id_service}>
                                            <td><span className="badge-id">{item.kode_service}</span></td>
                                            <td>{item.nama}</td>
                                            <td>
                                                <div className="device-info">
                                                    <strong>{item.merek || '-'}</strong>
                                                    <span>{item.tipe || '-'}</span>
                                                </div>
                                            </td>
                                            <td className="complaint-text">{item.keluhan}</td>
                                            <td>
                                                <button
                                                    className="btn-kerjakan"
                                                    onClick={() => handleKerjakan(item.id_service)}
                                                    disabled={kerjakanLoading === item.id_service}
                                                >
                                                    {kerjakanLoading === item.id_service ? 'Memproses...' : 'Kerjakan'}
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Kolom Kanan: Jadwal Maintenance */}
                    <div className="maintenance-container-tech">
                        <div className="section-header-tech">
                            <h3>Jadwal Maintenance</h3>
                            <p>Kunjungan Anda dalam 7 hari ke depan</p>
                        </div>

                        <div className="maintenance-list">
                            {maintenanceSchedules.length === 0 ? (
                                <div className="mnt-empty">
                                    <MdCalendarMonth className="mnt-icon mnt-icon-empty" />
                                    <span>Tidak ada jadwal maintenance</span>
                                </div>
                            ) : (
                                maintenanceSchedules.map((item) => (
                                    <div className="maintenance-card" key={item.id_service}>
                                        <MdCalendarMonth className="mnt-icon" />
                                        <div className="mnt-info">
                                            <strong>
                                                {item.kode_service}
                                                {item.kategori_maintenance?.nm_kategori
                                                    ? ` | ${item.kategori_maintenance.nm_kategori}`
                                                    : ''}
                                            </strong>
                                            <span className="mnt-tanggal">{formatTanggal(item.tanggal_maintenance)}</span>
                                            <span className="mnt-instansi">
                                                {item.nama_instansi || '-'}
                                                {item.alamat_instansi ? ` — ${item.alamat_instansi}` : ''}
                                            </span>
                                            {item.device?.nama_device && (
                                                <span className="mnt-device">
                                                    {item.device.nama_device}
                                                    {item.jumlah ? ` • ${item.jumlah} unit` : ''}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardTech;
