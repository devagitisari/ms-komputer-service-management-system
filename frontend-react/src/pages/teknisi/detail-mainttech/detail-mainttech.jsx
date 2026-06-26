import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    MdPerson,
    MdBuildCircle,
    MdDomain,
    MdChevronRight
} from "react-icons/md";
import axiosInstance from '../../../utils/axios';
import { API_ENDPOINTS } from '../../../config/api';
import './detail-mainttech.css';

const DetailMaintenanceTech = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [service, setService] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // State untuk form update progress
    const [progressStatus, setProgressStatus] = useState('diproses');
    const [deskripsi, setDeskripsi] = useState('');
    const [updating, setUpdating] = useState(false);
    const [successMsg, setSuccessMsg] = useState(null);

    // State untuk catatan masalah (ditulis teknisi → kolom catatan di tabel service)
    const [catatanMasalah, setCatatanMasalah] = useState('');
    const [initCatatan, setInitCatatan] = useState('');

    // State untuk biaya (read-only, diisi admin)
    const [biayaInstalasi, setBiayaInstalasi] = useState('0');
    const [biayaPerawatan, setBiayaPerawatan] = useState('0');
    const [biayaLayanan, setBiayaLayanan] = useState('0');

    const cleanNumber = (val) => Number(String(val).replace(/\./g, '')) || 0;
    const totalBiaya = cleanNumber(biayaInstalasi) + cleanNumber(biayaPerawatan) + cleanNumber(biayaLayanan);

    const formatTimelineDate = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        if (Number.isNaN(date.getTime())) return '-';
        const pad = (v) => String(v).padStart(2, '0');
        return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
    };

    const fetchService = async () => {
        try {
            setLoading(true);
            setError(null);
            const res = await axiosInstance.get(API_ENDPOINTS.TEKNISI.SERVICE_DETAIL(id));
            const serviceData = res.data.data;
            setService(serviceData);

            // Load biaya dari payment.details (read-only)
            if (serviceData.payment?.details) {
                const details = serviceData.payment.details;
                const instalasi = details.find(d => d.keterangan?.toLowerCase().includes('instalasi') || d.kategori_biaya === 'perbaikan');
                const perawatan = details.find(d => d.keterangan?.toLowerCase().includes('perawatan') || d.kategori_biaya === 'pemeriksaan');
                const layanan = details.find(d => d.keterangan?.toLowerCase().includes('layanan') || d.kategori_biaya === 'sparepart');
                setBiayaInstalasi(instalasi?.subtotal ? Number(instalasi.subtotal).toLocaleString('id-ID') : '0');
                setBiayaPerawatan(perawatan?.subtotal ? Number(perawatan.subtotal).toLocaleString('id-ID') : '0');
                setBiayaLayanan(layanan?.subtotal ? Number(layanan.subtotal).toLocaleString('id-ID') : '0');
            }

            // Load catatan masalah
            const catatan = serviceData.catatan || '';
            setCatatanMasalah(catatan);
            setInitCatatan(catatan);

            // Set status dropdown: hanya 'diproses' atau 'selesai' (valid untuk backend)
            if (serviceData.status === 'selesai') {
                setProgressStatus('selesai');
            } else {
                setProgressStatus('diproses');
            }

            if (serviceData.status === 'selesai' && serviceData.progress?.length > 0) {
                const lastSelesai = [...serviceData.progress].reverse().find(p => p.status === 'selesai');
                if (lastSelesai) setDeskripsi(lastSelesai.catatan || '');
            }
        } catch (err) {
            setError(err.response?.status === 404 ? '404' : (err.response?.data?.message || 'Terjadi kesalahan.'));
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchService();
    }, [id]);

    const isCatatanChanged = catatanMasalah !== initCatatan;

    // Update progress + simpan catatan masalah sekaligus
    const handleUpdate = async () => {
        try {
            setUpdating(true);
            setError(null);

            // Simpan catatan masalah jika ada perubahan
            if (isCatatanChanged) {
                await axiosInstance.patch(API_ENDPOINTS.TEKNISI.SERVICE_UPDATE_CATATAN(id), {
                    catatan: catatanMasalah,
                });
                setInitCatatan(catatanMasalah);
            }

            // Update progress status
            const res = await axiosInstance.post(API_ENDPOINTS.TEKNISI.SERVICE_PROGRESS(id), {
                status: progressStatus,
                catatan: deskripsi,
            });

            setService(prev => ({
                ...prev,
                status: progressStatus,
                progress: res.data.data?.progress || prev.progress,
            }));

            setSuccessMsg('Progress berhasil diupdate!');
            setDeskripsi('');
            setTimeout(() => setSuccessMsg(null), 3000);
        } catch (err) {
            setError(err.response?.data?.message || 'Terjadi kesalahan saat update progress.');
        } finally {
            setUpdating(false);
        }
    };

    if (loading) {
        return (
            <div className="detailmaintenance-container">
                <div className="maintenanceadm-wrapper"><p>Memuat data...</p></div>
            </div>
        );
    }

    if (error === '404' || !service) {
        return (
            <div className="detailmaintenance-container">
                <div className="maintenanceadm-wrapper">
                    <p>Service tidak ditemukan</p>
                    <button className="btn-discard-changedetail-maintenance" onClick={() => navigate('/dtservice-tech')}>
                        Kembali ke Daftar Service
                    </button>
                </div>
            </div>
        );
    }

    const isSelesai = service?.status === 'selesai';

    return (
        <div className="detailmaintenance-container">
            <div className="maintenanceadm-wrapper">
                <div className="headermaintenance">
                    <div className="breadcrumbs-detserv">
                        <span className="breadcrumb-link" onClick={() => navigate('/dtservice-tech')}>
                            Data Service
                        </span>
                        <MdChevronRight className="breadcrumb-separator" />
                        <span className="breadcrumb-current">
                            {service?.kode_service || `#${id}`}
                        </span>
                    </div>
                    <h1>Detail Maintenance</h1>
                    <div className="text-and-buttonmaint">
                        <p>Kelola detail maintenance di sini</p>
                        <div className="dua-button-maintenance">
                            <button
                                className="btn-discard-changedetail-maintenance"
                                onClick={() => navigate('/dtservice-tech')}
                            >
                                Kembali
                            </button>
                            {!isSelesai && (
                                <button
                                    className="btn-update-maintenance"
                                    onClick={handleUpdate}
                                    disabled={updating}
                                >
                                    {updating ? 'Menyimpan...' : 'Update Progress'}
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {successMsg && (
                    <div style={{ color: 'green', marginBottom: '8px', padding: '8px 12px', background: '#d4edda', borderRadius: '6px' }}>
                        {successMsg}
                    </div>
                )}
                {error && error !== '404' && (
                    <div style={{ color: 'red', marginBottom: '8px', padding: '8px 12px', background: '#f8d7da', borderRadius: '6px' }}>
                        {error}
                    </div>
                )}

                <div className="isi-inti-maintenance">
                    {/* ===== KOLOM KIRI ===== */}
                    <div className="bgian-kiri-maintenance">
                        <div className="card-info-maintenance">
                            <div className="info-instansi-maintenance">
                                <div className="header-card-maintenance">
                                    <MdDomain className="icon-headcard-maintenance" /> <h3>DATA INSTANSI</h3>
                                </div>
                                <div className="info-item-maintenance">
                                    <label>NAMA INSTANSI</label>
                                    <p>{service?.nama_instansi || '-'}</p>
                                </div>
                                <div className="info-item-maintenance">
                                    <label>ALAMAT</label>
                                    <p>{service?.alamat_instansi || '-'}</p>
                                </div>
                                <div className="info-item-maintenance">
                                    <label>NOMOR INSTANSI</label>
                                    <p>{service?.no_telp_instansi || '-'}</p>
                                </div>
                                <div className="info-item-maintenance">
                                    <label>EMAIL</label>
                                    <p>{service?.email_instansi || '-'}</p>
                                </div>
                            </div>
                            <div className="info-pic-instansi">
                                <div className="header-card-maintenance">
                                    <MdPerson className="icon-headcard-maintenance" /> <h3>DATA PIC</h3>
                                </div>
                                <div className="info-item-maintenance">
                                    <label>NAMA LENGKAP</label>
                                    <p>{service?.nama || '-'}</p>
                                </div>
                                <div className="info-item-maintenance">
                                    <label>PHONE NUMBER</label>
                                    <p>{service?.no_telp || '-'}</p>
                                </div>
                            </div>
                        </div>

                        <div className="card-info-maintenance">
                            <label className="section-label-maintenance">DEVICE DETAILS</label>
                            <div className="row-detail-maintenance">
                                <span>Tanggal Maintenance</span>
                                <strong>
                                    {service?.tanggal_maintenance
                                        ? new Date(service.tanggal_maintenance).toLocaleDateString('id-ID')
                                        : '-'}
                                </strong>
                            </div>
                            <div className="row-detail-maintenance">
                                <span>Jenis Layanan</span>
                                <strong>{service?.jenis_layanan || '-'}</strong>
                            </div>
                            {service?.kategori_maintenance?.nm_kategori && (
                                <div className="row-detail-maintenance">
                                    <span>Kategori</span>
                                    <strong>{service.kategori_maintenance.nm_kategori}</strong>
                                </div>
                            )}
                            <div className="row-detail-maintenance">
                                <span>Perangkat</span>
                                <strong>{service?.device?.nama_device || '-'}</strong>
                            </div>
                            <div className="row-detail-maintenance">
                                <span>Jumlah</span>
                                <strong>{service?.jumlah || '-'}</strong>
                            </div>
                        </div>

                        <div className="card-info-maintenance">
                            <label className="section-label-maintenance">TIMELINE</label>
                            {(() => {
                                // Progress sudah mengandung semua entry dari backend
                                // (Disetujui, Teknisi Ditugaskan, Diproses, Selesai, dll)
                                const timelineItems = service?.progress || [];

                                if (timelineItems.length === 0) {
                                    return (
                                        <div className="row-detail-maintenance-timeline">
                                            <strong>Belum ada progress</strong>
                                        </div>
                                    );
                                }

                                return timelineItems.map((item, i) => {
                                    const s = (item.status || '').toLowerCase();

                                    const statusLabel =
                                        s.includes('ditugaskan') ? 'Teknisi Ditugaskan' :
                                        s.includes('diproses') ? 'Diproses' :
                                        s.includes('selesai') ? 'Selesai' :
                                        s.includes('disetujui') ? 'Disetujui' :
                                        s.includes('ditolak') ? 'Ditolak' :
                                        item.status || '-';

                                    const statusColor =
                                        s.includes('selesai') ? '#16a34a' :
                                        s.includes('ditugaskan') ? '#2563eb' :
                                        s.includes('diproses') ? '#d97706' :
                                        s.includes('disetujui') ? '#0891b2' :
                                        s.includes('ditolak') ? '#dc2626' :
                                        '#64748b';

                                    return (
                                        <div key={item.id ?? `prog-${i}`} className="row-detail-maintenance-timeline" style={{ display: 'flex', gap: '16px', marginBottom: '12px', alignItems: 'flex-start' }}>
                                            <span style={{ fontSize: '12px', color: '#666', minWidth: '130px', whiteSpace: 'nowrap' }}>
                                                {formatTimelineDate(item.created_at)}
                                            </span>
                                            <div style={{ flex: 1 }}>
                                                <strong style={{ display: 'block', color: statusColor }}>
                                                    {statusLabel}
                                                </strong>
                                                {item.catatan && (
                                                    <span style={{ fontSize: '11px', color: '#64748b', display: 'block', marginTop: '2px' }}>
                                                        {item.catatan}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    );
                                });
                            })()}
                        </div>
                    </div>

                    {/* ===== KOLOM KANAN ===== */}
                    <div className="bgian-kanan-maintenance">
                        <div className="card-main-maintenance">
                            <h3>DESKRIPSI KELUHAN</h3>
                            <p className="isi-keluhan-maintenance">{service?.keluhan || '-'}</p>
                        </div>

                        {/* MASALAH — editable oleh teknisi, simpan ke kolom catatan */}
                        <div className="card-main-maintenance">
                            <h3>MASALAH</h3>

                            <textarea
                                style={{
                                    width: '100%', padding: '10px', borderRadius: '5px',
                                    border: '2px solid #dbdbdb', minHeight: '80px', marginTop: '10px',
                                    fontFamily: 'Inter, sans-serif', fontSize: '12px', fontWeight: '500',
                                    color: '#1e293b', lineHeight: '1.5', resize: 'vertical', boxSizing: 'border-box'
                                }}
                                placeholder="Masukkan catatan masalah di sini..."
                                value={catatanMasalah}
                                onChange={(e) => setCatatanMasalah(e.target.value)}
                            />
                        </div>

                        <div className="card-main-kontrol-maintenance">
                            <div className="head-cardmain-maintenance">
                                <MdBuildCircle className="icon-cardmain-maintenance" /> <h3>KONTROL SERVICE</h3>
                            </div>

                            <div className="dd-status-maintenance">
                                <label>SERVICE STATUS</label>
                                <select
                                    className="status-dropdown-maintenance"
                                    value={progressStatus}
                                    onChange={(e) => setProgressStatus(e.target.value)}
                                    disabled={isSelesai}
                                >
                                    <option value="diproses">Diproses</option>
                                    <option value="selesai">Selesai</option>
                                </select>
                            </div>

                            <div className="dd-status-maintenance">
                                <label>CATATAN PROGRESS</label>
                                <textarea
                                    style={{
                                        width: '100%', padding: '10px', borderRadius: '5px',
                                        border: '2px solid #dbdbdb', minHeight: '80px',
                                        fontFamily: 'Inter, sans-serif', fontSize: '12px', fontWeight: '500',
                                        color: '#1e293b', lineHeight: '1.5', resize: 'vertical', boxSizing: 'border-box'
                                    }}
                                    placeholder="Masukkan catatan progress di sini..."
                                    value={deskripsi}
                                    onChange={(e) => setDeskripsi(e.target.value)}
                                    disabled={isSelesai}
                                />
                            </div>

                            {/* RINCIAN BIAYA — selalu read-only, diisi admin */}
                            <div className="rincian-biaya-maintenance">
                                <label className="section-label-biayamainttech">RINCIAN BIAYA</label>
                                <p style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '8px', marginTop: '2px' }}>
                                    Biaya ditetapkan oleh admin.
                                </p>

                                <div className="daftar-biayamainttech-container">
                                    {[
                                        { label: 'Biaya Instalasi', value: biayaInstalasi },
                                        { label: 'Biaya Perawatan', value: biayaPerawatan },
                                        { label: 'Biaya Layanan', value: biayaLayanan },
                                    ].map(({ label, value }) => (
                                        <div className="daftar-biayamainttech" key={label}>
                                            <span>{label}</span>
                                            <div className="input-group-mainttech disabled-mainttech">
                                                <span className="prefix">Rp</span>
                                                <input type="text" value={value} readOnly />
                                            </div>
                                        </div>
                                    ))}

                                    <div className="daftar-biayamainttech total-section-mainttech">
                                        <span style={{ fontWeight: 'bold' }}>Total Keseluruhan</span>
                                        <div className="input-group-mainttech disabled-mainttech">
                                            <span className="prefix">Rp</span>
                                            <input
                                                type="text"
                                                value={Number(totalBiaya || 0).toLocaleString('id-ID')}
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DetailMaintenanceTech;
