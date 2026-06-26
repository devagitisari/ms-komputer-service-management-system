import React, { useState, useEffect } from 'react';
import { MdPeople, MdEdit, MdDelete, MdMoreVert, MdAdd, MdClose, MdChevronLeft, MdChevronRight } from 'react-icons/md';
import axiosInstance from '../../../utils/axios';
import { API_ENDPOINTS } from '../../../config/api';
import './data-karyawan.css';

const DataKaryawan = () => {
    const [karyawan, setKaryawan]     = useState([]);
    const [loading, setLoading]       = useState(true);
    const [error, setError]           = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterPosisi, setFilterPosisi] = useState('semua');
    const [openMenuId, setOpenMenuId] = useState(null);
    const [showModal, setShowModal]   = useState(false);
    const [editTarget, setEditTarget] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [halamanAktif, setHalamanAktif] = useState(1);
    const dataPerHalaman = 5;
    const [form, setForm]             = useState({
        nama: '', email: '', posisi: 'teknisi',
        password: '', spesialis: '', no_telp: '',
    });

    // ── Fetch ─────────────────────────────────────────────────────────────────
    const fetchKaryawan = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await axiosInstance.get(API_ENDPOINTS.OWNER.KARYAWAN);
            setKaryawan(res.data.data || []);
        } catch {
            setError('Gagal memuat data karyawan');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchKaryawan(); }, []);

    // ── Filter ────────────────────────────────────────────────────────────────
    const filtered = karyawan.filter((k) =>
        (filterPosisi === 'semua' || k.posisi === filterPosisi) &&
        (
            k.nama?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            k.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            k.posisi?.toLowerCase().includes(searchTerm.toLowerCase())
        )
    );

    // Pagination
    const totalData    = filtered.length;
    const totalHalaman = Math.max(1, Math.ceil(totalData / dataPerHalaman));
    const dataAwal     = totalData === 0 ? 0 : (halamanAktif - 1) * dataPerHalaman + 1;
    const dataAkhir    = Math.min(halamanAktif * dataPerHalaman, totalData);
    const currentTableData = filtered.slice((halamanAktif - 1) * dataPerHalaman, halamanAktif * dataPerHalaman);

    // ── Menu titik 3 ──────────────────────────────────────────────────────────
    const toggleMenu = (uid, e) => {
        e.stopPropagation();
        setOpenMenuId(prev => (prev === uid ? null : uid));
    };

    // ── Tambah ────────────────────────────────────────────────────────────────
    const handleTambah = () => {
        setEditTarget(null);
        setForm({ nama: '', email: '', posisi: 'teknisi', password: '', spesialis: '', no_telp: '' });
        setShowModal(true);
    };

    // ── Edit ──────────────────────────────────────────────────────────────────
    const handleEdit = (k) => {
        setOpenMenuId(null);
        setEditTarget(k);
        setForm({
            nama: k.nama, email: k.email, posisi: k.posisi,
            password: '', spesialis: k.spesialis_teknisi || '', no_telp: k.no_telp_teknisi || '',
        });
        setShowModal(true);
    };

    // ── Hapus ─────────────────────────────────────────────────────────────────
    const handleHapus = async (k) => {
        setOpenMenuId(null);
        if (!window.confirm(`Hapus ${k.nama}?`)) return;
        try {
            await axiosInstance.delete(API_ENDPOINTS.OWNER.KARYAWAN_DELETE(k.posisi, k.id));
            setKaryawan(prev => prev.filter(x => !(x.id === k.id && x.posisi === k.posisi)));
        } catch {
            alert('Gagal menghapus karyawan');
        }
    };

    // ── Submit form ───────────────────────────────────────────────────────────
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            if (editTarget) {
                const res = await axiosInstance.put(
                    API_ENDPOINTS.OWNER.KARYAWAN_UPDATE(editTarget.posisi, editTarget.id),
                    { nama: form.nama, email: form.email, spesialis: form.spesialis, no_telp: form.no_telp }
                );
                const updated = { ...res.data.data, posisi: editTarget.posisi, status: 'aktif' };
                setKaryawan(prev =>
                    prev.map(x => (x.id === editTarget.id && x.posisi === editTarget.posisi) ? updated : x)
                );
            } else {
                const res = await axiosInstance.post(API_ENDPOINTS.OWNER.KARYAWAN, form);
                setKaryawan(prev => [...prev, res.data.data]);
            }
            setShowModal(false);
        } catch (err) {
            const msg = err.response?.data?.message || 'Gagal menyimpan data';
            alert(msg);
        } finally {
            setSubmitting(false);
        }
    };

    // Unique key per baris (posisi+id karena id admin dan teknisi bisa sama)
    const uid = (k) => `${k.posisi}-${k.id}`;

    return (
        <div className="dk-container" onClick={() => setOpenMenuId(null)}>
            <div className="dk-wrapper">

                {/* ── Header ── */}
                <div className="dk-header">
                    <div className="dk-header-left">
                        <h1>Data Karyawan</h1>
                        <p>Kelola data admin dan teknisi MS Komputer</p>
                    </div>
                    <button className="dk-btn-tambah" onClick={handleTambah}>
                        <MdAdd /> Tambah Karyawan Baru
                    </button>
                </div>

                {/* ── Table panel ── */}
                <div className="dk-tablepanel">
                    <div className="dk-table-section">
                        <input
                            type="text"
                            className="dk-search"
                            placeholder="Cari nama, email, atau posisi..."
                            value={searchTerm}
                            onChange={(e) => { setSearchTerm(e.target.value); setHalamanAktif(1); }}
                        />

                        {/* ── Filter Posisi ── */}
                        <div className="dk-filter-group">
                            {['semua', 'admin', 'teknisi'].map((p) => (
                                <button
                                    key={p}
                                    className={`dk-filter-btn ${filterPosisi === p ? 'dk-filter-active' : ''}`}
                                    onClick={() => { setFilterPosisi(p); setHalamanAktif(1); }}
                                >
                                    {p.charAt(0).toUpperCase() + p.slice(1)}
                                </button>
                            ))}
                        </div>

                        <div className="dk-table-wrap">
                            {/* Info total */}
                            <div className="dk-table-info">
                                <MdPeople className="dk-info-icon" />
                                <span>Total Karyawan: <strong>{filtered.length} Karyawan</strong></span>
                            </div>

                            <table className="dk-table">
                                <colgroup>
                                    <col style={{ width: '40%' }} />
                                    <col style={{ width: '20%' }} />
                                    <col style={{ width: '20%' }} />
                                    <col style={{ width: '80px' }} />
                                </colgroup>
                                <thead>
                                    <tr>
                                        <th>Nama</th>
                                        <th>Posisi</th>
                                        <th>Status</th>
                                        <th>Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr><td colSpan="4" className="dk-center">Memuat data...</td></tr>
                                    ) : error ? (
                                        <tr><td colSpan="4" className="dk-center dk-error">{error}</td></tr>
                                    ) : filtered.length === 0 ? (
                                        <tr><td colSpan="4" className="dk-center">Data tidak ditemukan</td></tr>
                                    ) : currentTableData.map((k) => (
                                        <tr key={uid(k)}>
                                            <td>
                                                <div className="dk-info-user">
                                                    <div className="dk-ava">
                                                        {k.nama?.substring(0, 2).toUpperCase()}
                                                    </div>
                                                    <div className="dk-namanya">
                                                        <span className="dk-nama">{k.nama}</span>
                                                        <span className="dk-email">{k.email}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <span className={`dk-badge-posisi dk-posisi-${k.posisi}`}>
                                                    {k.posisi === 'admin' ? 'Admin' : 'Teknisi'}
                                                </span>
                                            </td>
                                            <td>
                                                <span className={`dk-badge-status dk-status-${k.status || 'aktif'}`}>
                                                    {(k.status || 'aktif') === 'aktif' ? '● Aktif' : '● Nonaktif'}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="dk-aksi-wrap">
                                                    <button
                                                        className="dk-btn-menu"
                                                        onClick={(e) => toggleMenu(uid(k), e)}
                                                        title="Opsi"
                                                    >
                                                        <MdMoreVert />
                                                    </button>

                                                    {openMenuId === uid(k) && (
                                                        <div
                                                            className="dk-floating-menu"
                                                            onClick={(e) => e.stopPropagation()}
                                                        >
                                                            <button
                                                                className="dk-menu-item dk-menu-edit"
                                                                onClick={() => handleEdit(k)}
                                                            >
                                                                <MdEdit /> Edit
                                                            </button>
                                                            <div className="dk-menu-divider" />
                                                            <button
                                                                className="dk-menu-item dk-menu-hapus"
                                                                onClick={() => handleHapus(k)}
                                                            >
                                                                <MdDelete /> Hapus
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {/* ── Pagination ── */}
                        <div className="dk-pagination-container">
                            <div className="dk-pagination">
                                <p className="dk-pagination-info">
                                    MENAMPILKAN {dataAwal} SAMPAI {dataAkhir} DARI {totalData} ENTRI
                                </p>
                                <div className="dk-pagination-buttons">
                                    <button
                                        className="dk-btn-page"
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
                                                className={`dk-btn-page ${halamanAktif === no ? 'active' : ''}`}
                                                onClick={() => setHalamanAktif(no)}
                                            >
                                                {no}
                                            </button>
                                        );
                                        return null;
                                    })}
                                    <button
                                        className="dk-btn-page"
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

            {/* ── Modal Tambah / Edit ── */}
            {showModal && (
                <div className="dk-modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="dk-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="dk-modal-header">
                            <h3>{editTarget ? 'Edit Karyawan' : 'Tambah Karyawan Baru'}</h3>
                            <button className="dk-modal-close" onClick={() => setShowModal(false)}>
                                <MdClose />
                            </button>
                        </div>
                        <form className="dk-modal-form" onSubmit={handleSubmit}>
                            <div className="dk-form-group">
                                <label>Nama Lengkap</label>
                                <input
                                    type="text"
                                    placeholder="Masukkan nama lengkap"
                                    value={form.nama}
                                    onChange={(e) => setForm({ ...form, nama: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="dk-form-group">
                                <label>Email</label>
                                <input
                                    type="email"
                                    placeholder="Masukkan email"
                                    value={form.email}
                                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                                    required
                                />
                            </div>

                            {/* Password hanya saat tambah baru */}
                            {!editTarget && (
                                <div className="dk-form-group">
                                    <label>Password</label>
                                    <input
                                        type="password"
                                        placeholder="Minimal 6 karakter"
                                        value={form.password}
                                        onChange={(e) => setForm({ ...form, password: e.target.value })}
                                        required
                                    />
                                </div>
                            )}

                            <div className="dk-form-row">
                                <div className="dk-form-group">
                                    <label>Posisi</label>
                                    <select
                                        value={form.posisi}
                                        onChange={(e) => setForm({ ...form, posisi: e.target.value })}
                                        disabled={!!editTarget}
                                    >
                                        <option value="teknisi">Teknisi</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                </div>

                                {/* No telp hanya untuk teknisi */}
                                {form.posisi === 'teknisi' && (
                                    <div className="dk-form-group">
                                        <label>No. Telepon</label>
                                        <input
                                            type="text"
                                            placeholder="08xxxxxxxxxx"
                                            value={form.no_telp}
                                            onChange={(e) => setForm({ ...form, no_telp: e.target.value })}
                                        />
                                    </div>
                                )}
                            </div>

                            {/* Spesialis hanya untuk teknisi */}
                            {form.posisi === 'teknisi' && (
                                <div className="dk-form-group">
                                    <label>Spesialis</label>
                                    <input
                                        type="text"
                                        placeholder="Contoh: Hardware Repair"
                                        value={form.spesialis}
                                        onChange={(e) => setForm({ ...form, spesialis: e.target.value })}
                                    />
                                </div>
                            )}

                            <div className="dk-modal-actions">
                                <button
                                    type="button"
                                    className="dk-btn-batal"
                                    onClick={() => setShowModal(false)}
                                    disabled={submitting}
                                >
                                    Batal
                                </button>
                                <button type="submit" className="dk-btn-simpan" disabled={submitting}>
                                    {submitting
                                        ? 'Menyimpan...'
                                        : editTarget ? 'Simpan Perubahan' : 'Tambah Karyawan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DataKaryawan;
