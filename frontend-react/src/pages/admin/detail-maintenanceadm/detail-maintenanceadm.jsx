import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MdPerson, MdBuildCircle, MdDomain, MdChevronRight } from "react-icons/md";
import axiosInstance from '../../../utils/axios';
import { API_ENDPOINTS } from '../../../config/api';
import { notifySuccess, notifyError } from '../../../utils/notification';
import './detail-maintenanceadm.css';

const DetailMaintenanceAdm = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [service, setService] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Form state — biaya saja (catatan read-only, diisi teknisi)
    const [biayaInstalasi, setBiayaInstalasi] = useState('0');
    const [biayaPerawatan, setBiayaPerawatan] = useState('0');
    const [biayaLayanan, setBiayaLayanan] = useState('0');

    // Nilai awal untuk deteksi perubahan biaya
    const [initBiaya, setInitBiaya] = useState({ instalasi: '0', perawatan: '0', layanan: '0' });

    // Update state
    const [updateLoading, setUpdateLoading] = useState(false);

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

    const cleanNumber = (val) => Number(String(val).replace(/\./g, '')) || 0;

    const totalBiaya = cleanNumber(biayaInstalasi) + cleanNumber(biayaPerawatan) + cleanNumber(biayaLayanan);

    const formatTimelineDate = (dateString) => {
        if (!dateString) return '-';
        const date = new Date(dateString);
        if (Number.isNaN(date.getTime())) return '-';
        const pad = (v) => String(v).padStart(2, '0');
        return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
    };

    const loadFormValues = (data) => {
        const details = data?.payment?.details || [];

        const instalasi = details.find(d => d.keterangan?.toLowerCase().includes('instalasi'));
        const perawatan = details.find(d => d.keterangan?.toLowerCase().includes('perawatan'));
        const layanan = details.find(d => d.keterangan?.toLowerCase().includes('layanan'));

        const valI = instalasi?.subtotal ? Number(instalasi.subtotal).toLocaleString('id-ID') : '0';
        const valP = perawatan?.subtotal ? Number(perawatan.subtotal).toLocaleString('id-ID') : '0';
        const valL = layanan?.subtotal ? Number(layanan.subtotal).toLocaleString('id-ID') : '0';

        setBiayaInstalasi(valI);
        setBiayaPerawatan(valP);
        setBiayaLayanan(valL);

        setInitBiaya({ instalasi: valI, perawatan: valP, layanan: valL });
    };

    const fetchService = async () => {
        if (!id) { setError('not_found'); setLoading(false); return; }
        try {
            setLoading(true);
            const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.SERVICE_DETAIL(id));
            setService(response.data);
            loadFormValues(response.data);
            setError(null);
        } catch (err) {
            setError(err.response?.status === 404 ? 'not_found' : 'fetch_error');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchService();
    }, [id]);

    // Hanya deteksi perubahan biaya — catatan tidak ikut
    const isBiayaChanged =
        biayaInstalasi !== initBiaya.instalasi ||
        biayaPerawatan !== initBiaya.perawatan ||
        biayaLayanan !== initBiaya.layanan;

    // Update hanya simpan biaya
    const handleUpdate = async () => {
        if (!isBiayaChanged) {
            notifyError('Tidak ada perubahan biaya yang perlu disimpan.');
            return;
        }
        try {
            setUpdateLoading(true);

            const items = [
                { kategori_biaya: 'perbaikan', keterangan: 'Biaya Instalasi', price: cleanNumber(biayaInstalasi), qty: 1 },
                { kategori_biaya: 'pemeriksaan', keterangan: 'Biaya Perawatan', price: cleanNumber(biayaPerawatan), qty: 1 },
                { kategori_biaya: 'sparepart', keterangan: 'Biaya Layanan', price: cleanNumber(biayaLayanan), qty: 1 },
            ];

            await axiosInstance.patch(API_ENDPOINTS.ADMIN.SERVICE_UPDATE_PAYMENT(id), { items });

            notifySuccess('Biaya berhasil disimpan!');
            await fetchService();
        } catch (err) {
            notifyError(err.response?.data?.message || 'Gagal menyimpan. Coba lagi.');
        } finally {
            setUpdateLoading(false);
        }
    };

    const handleDiscard = () => {
        setBiayaInstalasi(initBiaya.instalasi);
        setBiayaPerawatan(initBiaya.perawatan);
        setBiayaLayanan(initBiaya.layanan);
        setUpdateError(null);
        setUpdateSuccess(false);
    };

    if (loading) {
        return (
            <div className="detailmaintenance-container">
                <div className="maintenanceadm-wrapper"><p>Memuat data...</p></div>
            </div>
        );
    }

    if (error === 'not_found' || !service) {
        return (
            <div className="detailmaintenance-container">
                <div className="maintenanceadm-wrapper">
                    <p>Service tidak ditemukan</p>
                    <button
                        className="btn-discard-changedetail-maintenance"
                        onClick={() => navigate('/data-perbaikan')}
                    >
                        Kembali ke Data Perbaikan
                    </button>
                </div>
            </div>
        );
    }

    const statusColor = {
        selesai: '#16a34a',
        diproses: '#2563eb',
        ditugaskan: '#f59e0b',
    };

    return (
        <div className="detailmaintenance-container">
            <div className="maintenanceadm-wrapper">
                <div className="headermaintenance">
                    {/* Breadcrumbs */}
                    <div className="breadcrumbs-detserv">
                        <span className="breadcrumb-link" onClick={() => navigate('/data-perbaikan')}>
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
                        {/* Tombol selalu tampil, aktif saat ada perubahan biaya */}
                        <div className="dua-button-maintenance">
                            <button
                                className="btn-discard-changedetail-maintenance"
                                onClick={handleDiscard}
                                disabled={!isBiayaChanged}
                            >
                                Hapus Perubahan
                            </button>
                            <button
                                className="btn-update-maintenance"
                                onClick={handleUpdate}
                                disabled={updateLoading || !isBiayaChanged}
                            >
                                {updateLoading ? 'Menyimpan...' : 'Update'}
                            </button>
                        </div>
                    </div>
                </div>

                {/* notifikasi ditangani via toast */}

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
                            <div className="row-detail-maintenance">
                                <span>Kategori</span>
                                <strong>{service?.kategori_maintenance?.nm_kategori || '-'}</strong>
                            </div>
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
                            {service?.progress && service.progress.length > 0 ? (
                                service.progress.map((prog, index) => (
                                    <div
                                        key={index}
                                        className="row-detail-maintenance-timeline"
                                        style={{ display: 'flex', gap: '16px', marginBottom: '12px', alignItems: 'flex-start' }}
                                    >
                                        <span style={{ fontSize: '12px', color: '#94a3b8', minWidth: '130px', whiteSpace: 'nowrap' }}>
                                            {formatTimelineDate(prog.created_at)}
                                        </span>
                                        <div style={{ flex: 1 }}>
                                            <strong style={{ display: 'block' }}>
                                                {prog.status === 'diproses' ? 'Diproses' :
                                                    prog.status === 'selesai' ? 'Selesai' :
                                                        prog.status || '-'}
                                            </strong>
                                            {prog.catatan && (
                                                <span className="timeline-note-maintenance">
                                                    {prog.catatan}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="row-detail-maintenance-timeline">
                                    <span>-</span>
                                    <strong>Belum ada progress</strong>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* ===== KOLOM KANAN ===== */}
                    <div className="bgian-kanan-maintenance">
                        <div className="card-main-maintenance">
                            <h3>DESKRIPSI KELUHAN</h3>
                            <p className="isi-keluhan-maintenance">{service?.keluhan || '-'}</p>
                        </div>

                        {/* MASALAH — selalu read-only, diisi oleh teknisi */}
                        <div className="card-main-maintenance">
                            <h3>CATATAN MASALAH</h3>
                            <p style={{
                                marginTop: '10px', padding: '10px', borderRadius: '5px',
                                background: '#f8fafc', border: '1.5px solid #e2e8f0',
                                fontSize: '12px', color: '#1e293b', lineHeight: '1.6', minHeight: '60px'
                            }}>
                                {service?.catatan
                                    ? service.catatan
                                    : <span style={{ color: '#94a3b8' }}>Belum ada catatan dari teknisi</span>
                                }
                            </p>
                        </div>

                        <div className="card-main-kontrol-maintenance">
                            <div className="head-cardmain-maintenance">
                                <MdBuildCircle className="icon-cardmain-maintenance" />
                                <h3>KONTROL SERVICE</h3>
                            </div>

                            {/* STATUS */}
                            <div className="dd-status-maintenance">
                                <label>SERVICE STATUS</label>
                                <div className="status-display" style={{
                                    padding: '10px 15px', backgroundColor: '#f5f5f5', borderRadius: '5px',
                                    fontWeight: 'bold', textTransform: 'uppercase', width: '100%',
                                    boxSizing: 'border-box', fontSize: '13px',
                                    color: statusColor[service?.status] || '#1e293b'
                                }}>
                                    {service?.status || '-'}
                                </div>
                            </div>

                            {/* TEKNISI — read-only */}
                            <div className="dd-status-maintenance">
                                <label>TEKNISI</label>
                                {service?.technician ? (
                                    <div style={{
                                        padding: '10px 14px', backgroundColor: '#f8fafc',
                                        border: '1.5px solid #e2e8f0', borderRadius: '6px',
                                        width: '100%', boxSizing: 'border-box',
                                    }}>
                                        <p style={{ margin: 0, fontWeight: '600', fontSize: '13px', color: '#1e293b' }}>
                                            {service.technician.nm_teknisi}
                                        </p>
                                        {service.technician.spesialis && (
                                            <p style={{ margin: '2px 0 0', fontSize: '11px', color: '#64748b' }}>
                                                {service.technician.spesialis}
                                            </p>
                                        )}
                                        {service.technician.no_telp && (
                                            <p style={{ margin: '2px 0 0', fontSize: '11px', color: '#64748b' }}>
                                                {service.technician.no_telp}
                                            </p>
                                        )}
                                    </div>
                                ) : (
                                    <div style={{
                                        padding: '10px 14px', backgroundColor: '#f8fafc',
                                        border: '1.5px solid #e2e8f0', borderRadius: '6px',
                                        width: '100%', boxSizing: 'border-box',
                                        fontSize: '13px', color: '#94a3b8',
                                    }}>
                                        Belum ada teknisi yang ditugaskan
                                    </div>
                                )}
                            </div>

                            {/* RINCIAN BIAYA — selalu editable */}
                            <div className="rincian-biaya-maintenance">
                                <label className="section-label-biayamaintenance">RINCIAN BIAYA</label>

                                <div className="daftar-biayamaintenance-container">
                                    {[
                                        { label: 'Biaya Instalasi', value: biayaInstalasi, setter: setBiayaInstalasi },
                                        { label: 'Biaya Perawatan', value: biayaPerawatan, setter: setBiayaPerawatan },
                                        { label: 'Biaya Layanan', value: biayaLayanan, setter: setBiayaLayanan },
                                    ].map(({ label, value, setter }) => (
                                        <div className="daftar-biayamaintenance" key={label}>
                                            <span>{label}</span>
                                            <div className="input-group-maintenance">
                                                <span className="prefix">Rp</span>
                                                <input
                                                    type="text"
                                                    placeholder="0"
                                                    value={value}
                                                    onChange={(e) => setter(formatRupiah(e.target.value))}
                                                />
                                            </div>
                                        </div>
                                    ))}

                                    <div className="daftar-biayamaintenance total-section-maintenance">
                                        <span style={{ fontWeight: 'bold' }}>Total Keseluruhan</span>
                                        <div className="input-group-maintenance disabled-maintenance">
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

export default DetailMaintenanceAdm;
