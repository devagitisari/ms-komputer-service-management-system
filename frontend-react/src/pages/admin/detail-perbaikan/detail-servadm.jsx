import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MdPerson, MdBuildCircle, MdChevronRight } from "react-icons/md";
import axiosInstance from '../../../utils/axios';
import { API_ENDPOINTS } from '../../../config/api';
import { notifySuccess, notifyError } from '../../../utils/notification';
import './detail-servadm.css';

const DetailPerbaikanAdm = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [service, setService] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Form state — biaya & catatan
    const [jasaPerbaikan, setJasaPerbaikan] = useState('0');
    const [sukuCadang, setSukuCadang] = useState('0');
    const [biayaPemeriksaan, setBiayaPemeriksaan] = useState('0');
    const [catatanMasalah, setCatatanMasalah] = useState('');

    // Nilai awal untuk deteksi perubahan
    const [initBiaya, setInitBiaya] = useState({ perbaikan: '0', sparepart: '0', pemeriksaan: '0' });
    const [initCatatan, setInitCatatan] = useState('');

    // Update state
    const [updateLoading, setUpdateLoading] = useState(false);

    // Lock: true jika biaya sudah pernah disimpan ke DB (payment.details ada)
    const [isLocked, setIsLocked] = useState(false);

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

    const totalBiaya = cleanNumber(jasaPerbaikan) + cleanNumber(sukuCadang) + cleanNumber(biayaPemeriksaan);

    const loadFormValues = (data) => {
        const details = data?.payment?.details || [];
        const perbaikan = details.find(d => d.kategori_biaya === 'perbaikan');
        const sparepart = details.find(d => d.kategori_biaya === 'sparepart');
        const pemeriksaan = details.find(d => d.kategori_biaya === 'pemeriksaan');

        const valP = perbaikan?.subtotal ? Number(perbaikan.subtotal).toLocaleString('id-ID') : '0';
        const valS = sparepart?.subtotal ? Number(sparepart.subtotal).toLocaleString('id-ID') : '0';
        const valPm = pemeriksaan?.subtotal ? Number(pemeriksaan.subtotal).toLocaleString('id-ID') : '0';
        const valCatatan = data?.catatan || '';

        setJasaPerbaikan(valP);
        setSukuCadang(valS);
        setBiayaPemeriksaan(valPm);
        setCatatanMasalah(valCatatan);

        setInitBiaya({ perbaikan: valP, sparepart: valS, pemeriksaan: valPm });
        setInitCatatan(valCatatan);

        // Lock jika sudah ada data payment di DB
        const sudahAdaBiaya = details.length > 0;
        setIsLocked(sudahAdaBiaya);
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

    const isBiayaChanged =
        jasaPerbaikan !== initBiaya.perbaikan ||
        sukuCadang !== initBiaya.sparepart ||
        biayaPemeriksaan !== initBiaya.pemeriksaan;

    const isCatatanChanged = catatanMasalah !== initCatatan;
    const hasChanges = isBiayaChanged || isCatatanChanged;

    const handleUpdate = async () => {
        if (!hasChanges) {
            notifyError('Tidak ada perubahan yang perlu disimpan.');
            return;
        }
        try {
            setUpdateLoading(true);

            if (isBiayaChanged) {
                const items = [
                    { kategori_biaya: 'perbaikan', keterangan: 'Biaya Jasa Perbaikan', price: cleanNumber(jasaPerbaikan), qty: 1 },
                    { kategori_biaya: 'sparepart', keterangan: 'Suku Cadang', price: cleanNumber(sukuCadang), qty: 1 },
                    { kategori_biaya: 'pemeriksaan', keterangan: 'Biaya Pemeriksaan Awal', price: cleanNumber(biayaPemeriksaan), qty: 1 },
                ].filter(item => item.price > 0);
                await axiosInstance.patch(API_ENDPOINTS.ADMIN.SERVICE_UPDATE_PAYMENT(id), { items });
            }

            if (isCatatanChanged) {
                await axiosInstance.patch(API_ENDPOINTS.ADMIN.SERVICE_UPDATE_CATATAN(id), {
                    catatan: catatanMasalah,
                });
            }

            notifySuccess('Data berhasil disimpan!');
            await fetchService();
        } catch (err) {
            notifyError(err.response?.data?.message || 'Gagal menyimpan. Coba lagi.');
        } finally {
            setUpdateLoading(false);
        }
    };

    const handleDiscard = () => {
        setJasaPerbaikan(initBiaya.perbaikan);
        setSukuCadang(initBiaya.sparepart);
        setBiayaPemeriksaan(initBiaya.pemeriksaan);
        setCatatanMasalah(initCatatan);
    };

    if (loading) {
        return (
            <div className="detailservice-container">
                <div className="maindetserv-wrapper"><p>Memuat data...</p></div>
            </div>
        );
    }

    if (error === 'not_found' || !service) {
        return (
            <div className="detailservice-container">
                <div className="maindetserv-wrapper">
                    <p>Service tidak ditemukan</p>
                    <button className="btn-discard-changedetail" onClick={() => navigate('/data-perbaikan')}>
                        Kembali ke Data Perbaikan
                    </button>
                </div>
            </div>
        );
    }

    // Biaya & catatan hanya bisa diedit jika belum pernah disimpan (belum locked)
    const canEdit = !isLocked;

    const statusColor = {
        selesai: '#16a34a',
        diproses: '#2563eb',
        ditugaskan: '#f59e0b',
    };

    return (
        <div className="detailservice-container">
            <div className="maindetserv-wrapper">
                <div className="headerdetserv">
                    {/* Breadcrumbs */}
                    <div className="breadcrumbs-detserv">
                        <span
                            className="breadcrumb-link"
                            onClick={() => navigate('/data-perbaikan')}
                        >
                            Data Service
                        </span>
                        <MdChevronRight className="breadcrumb-separator" />
                        <span className="breadcrumb-current">
                            {service?.kode_service || `#${id}`}
                        </span>
                    </div>

                    <h1>Data Perbaikan</h1>
                    <div className="text-and-button">
                        <p>Kelola data pelanggan di sini</p>
                        {canEdit && (
                            <div className="dua-button">
                                <button
                                    className="btn-discard-changedetail"
                                    onClick={handleDiscard}
                                    disabled={!hasChanges}
                                >
                                    Hapus Perubahan
                                </button>
                                <button
                                    className="btn-update-detper"
                                    onClick={handleUpdate}
                                    disabled={updateLoading || !hasChanges}
                                >
                                    {updateLoading ? 'Menyimpan...' : 'Update'}
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* notifikasi ditangani via toast */}

                <div className="isi-inti">
                    {/* ===== KOLOM KIRI ===== */}
                    <div className="bgian-kiri">
                        <div className="card-info">
                            <div className="header-card">
                                <MdPerson className="icon-headcard" />
                                <h3>DATA PELANGGAN</h3>
                            </div>
                            <div className="info-item">
                                <label>NAMA LENGKAP</label>
                                <p>{service?.user?.nm_user || '-'}</p>
                            </div>
                            <div className="info-item">
                                <label>PHONE NUMBER</label>
                                <p>{service?.no_telp || '-'}</p>
                            </div>
                            <div className="info-item">
                                <label>EMAIL</label>
                                <p>{service?.user?.email_user || '-'}</p>
                            </div>
                        </div>

                        <div className="card-info">
                            <label className="section-label">DEVICE DETAILS</label>
                            <div className="row-detail">
                                <span>Perangkat</span>
                                <strong>{service?.device?.nama_device || 'Laptop'}</strong>
                            </div>
                            <div className="row-detail">
                                <span>Merek</span>
                                <strong>{service?.merek || '-'}</strong>
                            </div>
                            <div className="row-detail">
                                <span>Type</span>
                                <strong>{service?.tipe || '-'}</strong>
                            </div>
                        </div>

                        <div className="card-info">
                            <label className="section-label">TIMELINE</label>
                            {service?.progress && service.progress.length > 0 ? (
                                service.progress.map((prog, index) => (
                                    <div
                                        key={index}
                                        className="row-detail-timeline"
                                        style={{ display: 'flex', gap: '16px', marginBottom: '12px', alignItems: 'flex-start' }}
                                    >
                                        <span style={{ fontSize: '12px', color: '#94a3b8', minWidth: '130px', whiteSpace: 'nowrap', marginTop: '2px' }}>
                                            {prog.created_at
                                                ? new Date(prog.created_at).toLocaleString('id-ID', {
                                                    day: '2-digit', month: '2-digit', year: 'numeric',
                                                    hour: '2-digit', minute: '2-digit'
                                                })
                                                : '-'}
                                        </span>
                                        <div style={{ flex: 1 }}>
                                            <strong style={{ display: 'block' }}>
                                                {prog.status === 'diproses' ? 'Diproses' :
                                                    prog.status === 'selesai' ? 'Selesai' :
                                                        prog.status || '-'}
                                            </strong>
                                            {prog.catatan && (
                                                <span className="timeline-note">
                                                    {prog.catatan}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="row-detail-timeline">
                                    <span>-</span>
                                    <strong>Belum ada progress</strong>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* ===== KOLOM KANAN ===== */}
                    <div className="bgian-kanan">
                        <div className="card-main">
                            <h3>DESKRIPSI KELUHAN</h3>
                            <p className="isi-keluhan">{service?.keluhan || '-'}</p>
                        </div>

                        {/* MASALAH — editable hanya jika belum locked */}
                        <div className="card-main">
                            <h3>MASALAH</h3>
                            {canEdit ? (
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
                            ) : (
                                <p style={{
                                    marginTop: '10px', padding: '10px', borderRadius: '5px',
                                    background: '#f8fafc', border: '1.5px solid #e2e8f0',
                                    fontSize: '12px', color: '#1e293b', lineHeight: '1.6', minHeight: '60px'
                                }}>
                                    {catatanMasalah || <span style={{ color: '#94a3b8' }}>Belum ada catatan masalah</span>}
                                </p>
                            )}
                        </div>

                        <div className="card-main-kontrol">
                            <div className="head-cardmain-detserv">
                                <MdBuildCircle className="icon-cardmain" />
                                <h3>KONTROL SERVICE</h3>
                            </div>

                            {/* STATUS */}
                            <div className="dd-status">
                                <label>SERVICE STATUS</label>
                                <div className="status-display" style={{
                                    padding: '10px 15px', backgroundColor: '#f5f5f5', borderRadius: '5px',
                                    fontWeight: 'bold', textTransform: 'uppercase', width: '100%', fontSize: '14px',
                                    boxSizing: 'border-box',
                                    color: statusColor[service?.status] || '#1e293b'
                                }}>
                                    {service?.status || '-'}
                                </div>
                            </div>

                            {/* TEKNISI — read-only */}
                            <div className="dd-status">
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

                            {/* RINCIAN BIAYA */}
                            <div className="rincian-biaya-service">
                                <label className="section-label-biaya">RINCIAN BIAYA</label>

                                {isLocked && (
                                    <p style={{ fontSize: '11px', color: '#94a3b8', marginBottom: '8px', marginTop: '2px' }}>
                                        Biaya sudah tersimpan dan tidak dapat diubah.
                                    </p>
                                )}

                                <div className="daftar-biaya-container">
                                    {[
                                        { label: 'Biaya Jasa Perbaikan', value: jasaPerbaikan, setter: setJasaPerbaikan },
                                        { label: 'Suku Cadang', value: sukuCadang, setter: setSukuCadang },
                                        { label: 'Biaya Pemeriksaan Awal', value: biayaPemeriksaan, setter: setBiayaPemeriksaan },
                                    ].map(({ label, value, setter }) => (
                                        <div className="daftar-biaya" key={label}>
                                            <span>{label}</span>
                                            <div className={`input-group-service ${!canEdit ? 'disabled-service' : ''}`}>
                                                <span className="prefix">Rp</span>
                                                <input
                                                    type="text"
                                                    placeholder="0"
                                                    value={value}
                                                    onChange={(e) => setter(formatRupiah(e.target.value))}
                                                    readOnly={!canEdit}
                                                />
                                            </div>
                                        </div>
                                    ))}

                                    <div className="daftar-biaya total-section">
                                        <span style={{ fontWeight: 'bold' }}>Total Keseluruhan</span>
                                        <div className="input-group-service disabled-service">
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

export default DetailPerbaikanAdm;
