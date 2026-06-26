import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    MdPerson,
    MdBuildCircle,
    MdChevronRight
} from "react-icons/md";
import axiosInstance from '../../../utils/axios';
import { API_ENDPOINTS } from '../../../config/api';
import { notifySuccess, notifyError } from '../../../utils/notification';
import './detail-servtech.css';


const DetailServiceTech = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    // State
    const [service, setService] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [progressStatus, setProgressStatus] = useState('diproses');
    const [deskripsi, setDeskripsi] = useState('');
    const [updating, setUpdating] = useState(false);

    const [jasaPerbaikan, setJasaPerbaikan] = useState('0');
    const [sukuCadang, setSukuCadang] = useState('0');
    const [biayaPemeriksaan, setBiayaPemeriksaan] = useState('0');

    // Fungsi untuk memformat angka menjadi Rupiah (1000 -> 1.000)
    const formatRupiah = (angka) => {
        const value = String(angka).replace(/\D/g, '');

        // Jika kosong atau hanya '0', kembalikan '0'
        if (!value || value === '0') {
            return '0';
        }

        // Hapus leading zeros
        const cleaned = value.replace(/^0+/, '');

        // Jika setelah dihapus leading zero jadi kosong, kembalikan '0'
        if (!cleaned) {
            return '0';
        }

        // Format dengan titik pemisah ribuan
        return cleaned.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    };

    // INI UTK HITUNG TOTAL

    // Fungsi untuk membersihkan titik (.) agar bisa dihitung sebagai angka
    const cleanNumber = (val) => Number(String(val).replace(/\./g, '')) || 0;

    // Logika Otomatis: Total selalu update tiap kali ada state yang berubah
    const totalBiaya = cleanNumber(jasaPerbaikan) + cleanNumber(sukuCadang) + cleanNumber(biayaPemeriksaan);

    const formatTimelineDate = (dateString) => {
        if (!dateString) return '-';

        return new Date(dateString).toLocaleString('id-ID', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: false,
        });
    };

    // Fetch service detail on mount
    useEffect(() => {
        const fetchService = async () => {
            try {
                setLoading(true);
                setError(null);
                const res = await axiosInstance.get(API_ENDPOINTS.TEKNISI.SERVICE_DETAIL(id));
                const serviceData = res.data.data;
                setService(serviceData);

                // Load biaya dari payment.details jika ada
                if (serviceData.payment && serviceData.payment.details) {
                    const details = serviceData.payment.details;

                    // Cari biaya berdasarkan kategori_biaya
                    const perbaikan = details.find(d => d.kategori_biaya === 'perbaikan');
                    const sparepart = details.find(d => d.kategori_biaya === 'sparepart');
                    const pemeriksaan = details.find(d => d.kategori_biaya === 'pemeriksaan');

                    // Format angka dengan titik pemisah ribuan saat load
                    setJasaPerbaikan(perbaikan?.subtotal ? Number(perbaikan.subtotal).toLocaleString('id-ID') : '0');
                    setSukuCadang(sparepart?.subtotal ? Number(sparepart.subtotal).toLocaleString('id-ID') : '0');
                    setBiayaPemeriksaan(pemeriksaan?.subtotal ? Number(pemeriksaan.subtotal).toLocaleString('id-ID') : '0');
                }

                // Set status dropdown: hanya 'diproses' atau 'selesai' (valid untuk backend)
                // Jangan set dari serviceData.status langsung karena bisa berisi 'disetujui'/'ditugaskan'
                if (serviceData.status === 'selesai') {
                    setProgressStatus('selesai');
                } else {
                    setProgressStatus('diproses');
                }

                if (serviceData.status === 'selesai' && serviceData.progress && serviceData.progress.length > 0) {
                    // Ambil progress terakhir yang statusnya 'selesai'
                    const lastSelesai = [...serviceData.progress].reverse().find(p => p.status === 'selesai');
                    if (lastSelesai) {
                        setDeskripsi(lastSelesai.catatan || '');
                    }
                } else if (serviceData.status === 'diproses' && serviceData.progress && serviceData.progress.length > 0) {
                    // Pre-fill catatan dari entry 'diproses' yang sudah ada
                    const lastDiproses = [...serviceData.progress].reverse().find(p => p.status === 'diproses');
                    if (lastDiproses && lastDiproses.catatan) {
                        setDeskripsi(lastDiproses.catatan);
                    }
                }
            } catch (err) {
                if (err.response?.status === 404) {
                    setError('404');
                } else {
                    setError(err.response?.data?.message || 'Terjadi kesalahan saat memuat data.');
                }
            } finally {
                setLoading(false);
            }
        };

        fetchService();
    }, [id]);

    // Handle progress update
    // - Kalau status 'diproses': hanya update catatan di entry progress yang sudah ada (tidak buat entry baru)
    // - Kalau status 'selesai': buat entry baru + update status service
    const handleUpdate = async () => {
        try {
            setUpdating(true);
            setError(null);

            if (progressStatus === 'diproses') {
                // Hanya update catatan di entry 'diproses' yang sudah ada
                const res = await axiosInstance.patch(
                    API_ENDPOINTS.TEKNISI.SERVICE_UPDATE_PROGRESS_CATATAN(id),
                    { catatan: deskripsi }
                );

                setService(prev => ({
                    ...prev,
                    progress: res.data.data?.progress || prev.progress,
                }));

                notifySuccess('Catatan progress berhasil diperbarui!');
                setDeskripsi('');
            } else {
                // Status selesai: buat entry progress baru
                const updateData = {
                    status: progressStatus,
                    catatan: deskripsi,
                };

                const res = await axiosInstance.post(
                    API_ENDPOINTS.TEKNISI.SERVICE_PROGRESS(id),
                    updateData
                );

                setService(prev => ({
                    ...prev,
                    status: progressStatus,
                    progress: res.data.data?.progress || prev.progress,
                    payment: res.data.data?.payment || prev.payment,
                }));

                notifySuccess('Progress berhasil diupdate!');
                setDeskripsi('');
            }
        } catch (err) {
            if (err.response?.status === 400) {
                notifyError(err.response?.data?.message || 'Service sudah selesai.');
            } else if (err.response?.status === 404) {
                setError('404');
            } else {
                notifyError(err.response?.data?.message || 'Terjadi kesalahan saat update progress.');
            }
        } finally {
            setUpdating(false);
        }
    };

    // Loading state
    if (loading) {
        return (
            <div className="detailservice-teknisi-container">
                <div className="detail-servicetech-wrapper">
                    <p style={{ textAlign: 'center', padding: '2rem' }}>Memuat data...</p>
                </div>
            </div>
        );
    }

    // 404 state
    if (error === '404') {
        return (
            <div className="detailservice-teknisi-container">
                <div className="detail-servicetech-wrapper">
                    <p style={{ textAlign: 'center', padding: '2rem', color: 'red' }}>
                        Service tidak ditemukan.
                    </p>
                    <div style={{ textAlign: 'center' }}>
                        <button
                            className="btn-discard-changedetail"
                            onClick={() => navigate('/dtservice-tech')}
                        >
                            Kembali ke Daftar Service
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const isSelesai = service?.status === 'selesai';

    return (
        <div className="detailservice-teknisi-container">
            <div className="detail-servicetech-wrapper">
                <div className="header-detail-servtech">
                    <div className="breadcrumbs-detserv">
                        <span
                            className="breadcrumb-link"
                            onClick={() => navigate('/dtservice-tech')}
                        >
                            Data Service
                        </span>
                        <MdChevronRight className="breadcrumb-separator" />
                        <span className="breadcrumb-current">
                            {service?.kode_service || `#${id}`}
                        </span>
                    </div>
                    <h1>Detail Perbaikan</h1>
                    <div className="text-and-button-detservtech">
                        <p>Kelola data pelanggan di sini</p>
                        <div className="dua-button-detservtech">
                            <button
                                className="btn-discard-changedetail"
                                onClick={() => navigate('/dtservice-tech')}
                            >
                                Kembali
                            </button>
                            {!isSelesai && (
                                <button
                                    className="btn-update-detper"
                                    onClick={handleUpdate}
                                    disabled={updating}
                                >
                                    {updating ? 'Menyimpan...' : 'Update Progress'}
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                <div className="isi-inti-detail-servtech">
                    <div className="bgian-kiri-detailserv">
                        {/* Data Pelanggan */}
                        <div className="card-info-detailservtech">
                            <div className="header-card">
                                <MdPerson className="icon-headcard" /> <h3>DATA PELANGGAN</h3>
                            </div>
                            <div className="info-item">
                                <label>NAMA LENGKAP</label>
                                <p>{service?.nama || '-'}</p>
                            </div>
                            <div className="info-item">
                                <label>PHONE NUMBER</label>
                                <p>{service?.no_telp || '-'}</p>
                            </div>
                            <div className="info-item">
                                <label>EMAIL</label>
                                <p>{service?.email || '-'}</p>
                            </div>
                        </div>

                        {/* Device Details */}
                        <div className="card-info-detailservtech">
                            <label className="section-label">DEVICE DETAILS</label>
                            <div className="row-detail">
                                <span>Jenis Layanan</span>
                                <strong>{service?.jenis_layanan || '-'}</strong>
                            </div>
                            {service?.kategori_maintenance?.nm_kategori && (
                                <div className="row-detail">
                                    <span>Kategori</span>
                                    <strong>{service.kategori_maintenance.nm_kategori}</strong>
                                </div>
                            )}
                            <div className="row-detail">
                                <span>Merek</span>
                                <strong>{service?.merek || '-'}</strong>
                            </div>
                            <div className="row-detail">
                                <span>Tipe</span>
                                <strong>{service?.tipe || '-'}</strong>
                            </div>
                        </div>

                        {/* Riwayat Progress / Timeline */}
                        <div className="card-info-detailservtech">
                            <label className="section-label">RIWAYAT PROGRESS</label>
                            {(() => {
                                // Progress sudah mengandung semua entry dari backend
                                // (Disetujui, Teknisi Ditugaskan, Diproses, Selesai, dll)
                                const timelineItems = service?.progress || [];

                                // DEBUG: lihat di browser console
                                console.log('[DEBUG] progress data:', timelineItems);

                                if (timelineItems.length === 0) {
                                    return <p style={{ color: '#888', fontSize: '0.9rem' }}>Belum ada riwayat progress.</p>;
                                }

                                return timelineItems.map((item, idx) => {
                                    const s = (item.status || '').toLowerCase();

                                    // Label display
                                    const statusLabel =
                                        s.includes('ditugaskan') ? 'Teknisi Ditugaskan' :
                                        s.includes('diproses') ? 'Diproses' :
                                        s.includes('selesai') ? 'Selesai' :
                                        s.includes('disetujui') ? 'Disetujui' :
                                        s.includes('ditolak') ? 'Ditolak' :
                                        item.status;

                                    // Warna berdasarkan status
                                    const statusColor =
                                        s.includes('selesai') ? '#16a34a' :
                                        s.includes('ditugaskan') ? '#2563eb' :
                                        s.includes('diproses') ? '#d97706' :
                                        s.includes('disetujui') ? '#0891b2' :
                                        s.includes('ditolak') ? '#dc2626' :
                                        '#64748b';

                                    return (
                                        <div className="row-detail-timeline" key={item.id_service_progress ?? idx} style={{ display: 'flex', gap: '16px', marginBottom: '12px', alignItems: 'flex-start' }}>
                                            <span style={{ fontSize: '12px', color: '#666', minWidth: '130px', whiteSpace: 'nowrap', marginTop: '2px' }}>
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

                    <div className="bgian-kanan-detailservtech">
                        <div className="card-main-detailservtech">
                            <h3>DESKRIPSI KELUHAN</h3>
                            <p className="isi-keluhan">
                                {service?.keluhan || 'Tidak ada deskripsi keluhan.'}
                            </p>
                        </div>
                        <div className="card-main-detailservtech">
                            <h3>MASALAH</h3>
                            <textarea
                                style={{
                                    width: '100%',
                                    padding: '10px',
                                    borderRadius: '5px',
                                    border: '2px solid #dbdbdb',
                                    minHeight: '80px',
                                    marginTop: '10px',
                                    fontFamily: 'Inter, sans-serif',
                                    fontSize: '12px',
                                    fontWeight: '500',
                                    color: '#1e293b',
                                    lineHeight: '1.5',
                                    resize: 'vertical',
                                    boxSizing: 'border-box',
                                    backgroundColor: '#f8fafc',
                                    cursor: 'default'
                                }}
                                value={service?.catatan || 'Belum ada catatan masalah dari admin.'}
                                readOnly
                            />
                        </div>
                        <div className="card-main-kontrol">
                            <div className="head-cardmain-detservtech">
                                <MdBuildCircle className="icon-cardmaintech" /> <h3>KONTROL SERVICE</h3>
                            </div>

                            <div className="dd-status">
                                <label>SERVICE STATUS</label>
                                <select
                                    className="status-dropdown"
                                    value={progressStatus}
                                    onChange={(e) => setProgressStatus(e.target.value)}
                                    disabled={isSelesai}
                                >
                                    <option value="diproses">Diproses</option>
                                    <option value="selesai">Selesai</option>
                                </select>
                            </div>

                            <div className="catatan-progress-tech">
                                <label>CATATAN PROGRESS</label>
                                <textarea
                                    placeholder="Masukkan catatan progress di sini..."
                                    value={deskripsi}
                                    onChange={(e) => setDeskripsi(e.target.value)}
                                    disabled={isSelesai}
                                ></textarea>
                            </div>

                            <div className="rincian-biaya-servicetech">
                                <label className="section-label-biaya">RINCIAN BIAYA</label>

                                <div className="daftar-biaya-container">
                                    <div className="daftar-biaya">
                                        <span>Biaya Jasa Perbaikan</span>
                                        <div className="input-group-servtech disabled-servtech">
                                            <span className="prefix">Rp</span>
                                            <input
                                                type="text"
                                                value={jasaPerbaikan}
                                                readOnly
                                            />
                                        </div>
                                    </div>

                                    <div className="daftar-biaya">
                                        <span>Suku Cadang</span>
                                        <div className="input-group-servtech disabled-servtech">
                                            <span className="prefix">Rp</span>
                                            <input
                                                type="text"
                                                value={sukuCadang}
                                                readOnly
                                            />
                                        </div>
                                    </div>

                                    <div className="daftar-biaya">
                                        <span>Biaya Pemeriksaan Awal</span>
                                        <div className="input-group-servtech disabled-servtech">
                                            <span className="prefix">Rp</span>
                                            <input
                                                type="text"
                                                value={biayaPemeriksaan}
                                                readOnly
                                            />
                                        </div>
                                    </div>

                                    <div className="daftar-biaya total-section">
                                        <span style={{ fontWeight: 'bold' }}>Total Keseluruhan</span>
                                        <div className="input-group-servtech disabled-servtech">
                                            <span className="prefix">Rp</span>
                                            <input
                                                type="text"
                                                value={totalBiaya.toLocaleString('id-ID')}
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

export default DetailServiceTech;
