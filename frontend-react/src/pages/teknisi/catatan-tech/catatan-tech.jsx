import { useState, useEffect } from 'react';
import { useNavigate } from "react-router-dom";

import { MdFilterList, MdAdd, MdLaptopMac, MdDelete, MdEdit, MdVisibility, MdClose } from 'react-icons/md';
import axiosInstance from '../../../utils/axios';
import { API_ENDPOINTS } from '../../../config/api';
import { notifySuccess, notifyError } from '../../../utils/notification';
import './catatan-tech.css';

export default function CatatanTeknisi() {
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [totalNotes, setTotalNotes] = useState(0);
    const [selectedNote, setSelectedNote] = useState(null);
    const [confirmNote, setConfirmNote] = useState(null);
    const [showFilter, setShowFilter] = useState(false);
    const [filterKategori, setFilterKategori] = useState('Semua');
    const navigate = useNavigate();
    const [halamanAktif, setHalamanAktif] = useState(1);
    const dataPerHalaman = 3;

    useEffect(() => {
        fetchNotes();
    }, []);

    const fetchNotes = async () => {
        try {
            setLoading(true);
            const response = await axiosInstance.get(API_ENDPOINTS.TEKNISI.NOTES);
            setNotes(response.data.data);
            setTotalNotes(response.data.total);
        } catch (err) {
            notifyError('Gagal memuat catatan. Silakan coba lagi.');
            console.error('Error fetching notes:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (note) => {
        setConfirmNote(note);
    };

    const confirmDelete = async () => {
        if (!confirmNote) return;
        try {
            await axiosInstance.delete(API_ENDPOINTS.TEKNISI.NOTE_DETAIL(confirmNote.id));
            setNotes((prev) => prev.filter((n) => n.id !== confirmNote.id));
            setTotalNotes((prev) => prev - 1);
            notifySuccess('Catatan berhasil dihapus!');
        } catch (err) {
            console.error('Error deleting note:', err);
            notifyError('Gagal menghapus catatan. Silakan coba lagi.');
        } finally {
            setConfirmNote(null);
        }
    };

    // Hitung catatan minggu ini
    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    const notesThisWeek = notes.filter(n => new Date(n.created_at) >= startOfWeek).length;

    // Hitung kategori terbanyak
    const kategoriCount = notes.reduce((acc, n) => {
        if (n.kategori) acc[n.kategori] = (acc[n.kategori] || 0) + 1;
        return acc;
    }, {});
    const topKategori = Object.entries(kategoriCount).sort((a, b) => b[1] - a[1])[0]?.[0] || '-';

    const statCards = [
        { id: 1, label: 'TOTAL CATATAN', value: totalNotes },
        { id: 2, label: 'MINGGU INI', value: `+${notesThisWeek}` },
        { id: 3, label: 'TOTAL KATEGORI', value: Object.keys(kategoriCount).length || 0 },
        {
            id: 4,
            label: 'KATEGORI UTAMA',
            value: filterKategori !== 'Semua' ? filterKategori : 'Semua'
        },
    ];

    // Daftar kategori tetap
    const KATEGORI_LIST = ['Semua', 'Hardware', 'Software', 'Maintenance', 'Networking', 'Upgrade'];

    // Filter notes berdasarkan kategori
    const filteredNotes = filterKategori === 'Semua'
        ? notes
        : notes.filter(n => n.kategori === filterKategori);

    const totalData = filteredNotes.length;
    const totalHalaman = Math.ceil(totalData / dataPerHalaman);

    const dataAwal =
        totalData === 0 ? 0 : (halamanAktif - 1) * dataPerHalaman + 1;

    const dataAkhir =
        Math.min(halamanAktif * dataPerHalaman, totalData);

    const currentTableData = filteredNotes.slice(
        (halamanAktif - 1) * dataPerHalaman,
        halamanAktif * dataPerHalaman
    );

    return (
        <div className="catatan-page">
            <div className="page-content">
                <div className="page-body">
                    <div className="page-heading">
                        <div className="heading-left">
                            <h1>Catatan Teknisi</h1>
                            <p className="subtitle">
                                Dokumentasi teknis untuk perbaikan perangkat keras dan perangkat lunak.
                            </p>
                        </div>

                        <div className="page-actions">
                            <div style={{ position: 'relative' }}>
                                <button className="filter-btn" onClick={() => setShowFilter(!showFilter)}>
                                    <MdFilterList className="icon-small" />
                                    Filter{filterKategori !== 'Semua' ? `: ${filterKategori}` : ''}
                                </button>

                                {showFilter && (
                                    <div className="filter-dropdown-catatan">
                                        {KATEGORI_LIST.map((kat) => (
                                            <div
                                                key={kat}
                                                className={`filter-dropdown-item ${filterKategori === kat ? 'active' : ''}`}
                                                onClick={() => {
                                                    setFilterKategori(kat);
                                                    setHalamanAktif(1);
                                                    setShowFilter(false);
                                                }}
                                            >
                                                {kat}
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <button
                                className="primary-btn"
                                onClick={() => navigate("/tambahcatatan-tech")}
                            >
                                <MdAdd className="icon-small" />
                                Tambah Catatan
                            </button>
                        </div>
                    </div>

                    <div className="stats-grid">
                        {statCards.map((item) => (
                            <article key={item.id} className="stat-card">
                                <span className="stat-label">{item.label}</span>
                                <span className="stat-value">{item.value}</span>
                            </article>
                        ))}
                    </div>

                    {/* Loading State */}
                    {loading && (
                        <div className="loading-state">
                            <p>Memuat catatan...</p>
                        </div>
                    )}

                    {/* Notes Table */}
                    {!loading && (
                        <section className="notes-table-card">
                            <div className="table-columns">
                                <span>Jenis Kerusakan</span>
                                <span>Solusi &amp; Tindakan</span>
                                <span>Tanggal Dibuat</span>
                                <span>Aksi</span>
                            </div>

                            <div className="notes-list">
                                {/* Empty State */}
                                {filteredNotes.length === 0 ? (
                                    <div className="empty-state">
                                        <p>{filterKategori !== 'Semua' ? `Tidak ada catatan dengan kategori "${filterKategori}"` : 'Tidak ada catatan'}</p>
                                    </div>
                                ) : (
                                    currentTableData.map((note) => (
                                        <div key={note.id} className="note-row">
                                            <div className="note-meta">
                                                <div className="note-icon-wrapper">
                                                    <MdLaptopMac className="note-icon" />
                                                </div>

                                                <div>
                                                    <h3>{note.judul}</h3>

                                                    <p style={{ fontSize: '11px', color: '#64748b' }}>
                                                        {note.kategori}
                                                    </p>

                                                    {note.service?.kode_service && (
                                                        <span className="note-kode-service">
                                                            {note.service.kode_service}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <p className="note-description note-description-short">
                                                {note.solusi}
                                            </p>

                                            <span className="note-updated">
                                                {new Date(note.created_at).toLocaleDateString('id-ID', {
                                                    day: 'numeric',
                                                    month: 'short',
                                                    year: 'numeric',
                                                })}
                                            </span>

                                            <div className="note-actions">
                                                <button
                                                    className="action-btn view-btn"
                                                    title="Lihat Detail"
                                                    onClick={() => setSelectedNote(note)}
                                                >
                                                    <MdVisibility size={18} />
                                                </button>
                                                <button
                                                    className="action-btn edit-btn"
                                                    title="Edit"
                                                    onClick={() => navigate(`/editcatatan-tech/${note.id}`)}
                                                >
                                                    <MdEdit size={18} />
                                                </button>
                                                <button
                                                    className="action-btn delete-btn"
                                                    onClick={() => handleDelete(note)}
                                                    title="Hapus catatan"
                                                >
                                                    <MdDelete size={18} />
                                                </button>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </section>                   
                    )}

                    <div className="pagination-container-catatan">
                        <div className="pagination-catatan">
                            <p className="pagination-info-catatan">
                                MENAMPILKAN {dataAwal} SAMPAI {dataAkhir} DARI {totalData} ENTRI
                            </p>

                            <div className="pagination-buttons-catatan">
                                <button
                                    className="btn-page-catatan"
                                    disabled={halamanAktif === 1}
                                    onClick={() => setHalamanAktif(halamanAktif - 1)}
                                >
                                    ‹
                                </button>

                                {[...Array(totalHalaman)].map((_, index) => {
                                    const nomorHalaman = index + 1;
                                    const rangeMulai = Math.max(1, halamanAktif - 2);
                                    const rangeAkhir = Math.min(totalHalaman, rangeMulai + 4);
                                    const rangeMulaiDisesuaikan = Math.max(1, rangeAkhir - 4);
                                    if (nomorHalaman >= rangeMulaiDisesuaikan && nomorHalaman <= rangeAkhir) {
                                        return (
                                            <button
                                                key={nomorHalaman}
                                                className={`btn-page-catatan ${halamanAktif === nomorHalaman ? 'active' : ''}`}
                                                onClick={() => setHalamanAktif(nomorHalaman)}
                                            >
                                                {nomorHalaman}
                                            </button>
                                        );
                                    }
                                    return null;
                                })}

                                <button
                                    className="btn-page-catatan"
                                    disabled={halamanAktif === totalHalaman}
                                    onClick={() => setHalamanAktif(halamanAktif + 1)}
                                >
                                    ›
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modal Detail Catatan */}
            {selectedNote && (
                <div className="modal-overlay" onClick={() => setSelectedNote(null)}>
                    <div className="modal-card" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <div className="modal-title-wrap">
                                <div className="note-icon-wrapper">
                                    <MdLaptopMac className="note-icon" />
                                </div>
                                <div>
                                    <h2>{selectedNote.judul}</h2>
                                    <span className="modal-kategori">{selectedNote.kategori}</span>
                                </div>
                            </div>
                            <button className="modal-close-btn" onClick={() => setSelectedNote(null)}>
                                <MdClose size={22} />
                            </button>
                        </div>

                        <div className="modal-body">
                            {selectedNote.service?.kode_service && (
                                <div className="modal-field">
                                    <span className="modal-label">ID Service</span>
                                    <span className="note-kode-service">{selectedNote.service.kode_service}</span>
                                </div>
                            )}
                            <div className="modal-field">
                                <span className="modal-label">Tanggal Dibuat</span>
                                <span className="modal-value">
                                    {new Date(selectedNote.created_at).toLocaleDateString('id-ID', {
                                        day: 'numeric', month: 'long', year: 'numeric'
                                    })}
                                </span>
                            </div>
                            <div className="modal-field">
                                <span className="modal-label">Solusi &amp; Tindakan</span>
                                <p className="modal-solusi">{selectedNote.solusi}</p>
                            </div>
                        </div>

                        <div className="modal-footer">
                            <button
                                className="action-btn edit-btn modal-edit-btn"
                                onClick={() => {
                                    setSelectedNote(null);
                                    navigate(`/editcatatan-tech/${selectedNote.id}`);
                                }}
                            >
                                <MdEdit size={16} /> Edit Catatan
                            </button>
                            <button className="primary-btn" onClick={() => setSelectedNote(null)}>
                                Tutup
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Konfirmasi Hapus */}
            {confirmNote && (
                <div className="modal-overlay" onClick={() => setConfirmNote(null)}>
                    <div className="modal-card modal-confirm" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <div className="modal-title-wrap">
                                <MdDelete size={22} style={{ color: '#dc2626' }} />
                                <h2>Hapus Catatan</h2>
                            </div>
                            <button className="modal-close-btn" onClick={() => setConfirmNote(null)}>
                                <MdClose size={22} />
                            </button>
                        </div>
                        <div className="modal-body">
                            <p style={{ color: '#4b5563', fontSize: '14px', lineHeight: '1.6' }}>
                                Apakah kamu yakin ingin menghapus catatan <strong>"{confirmNote.judul}"</strong>?
                                Tindakan ini tidak dapat dibatalkan.
                            </p>
                        </div>
                        <div className="modal-footer">
                            <button
                                className="btn-cancel"
                                onClick={() => setConfirmNote(null)}
                            >
                                Batal
                            </button>
                            <button
                                className="btn-delete-confirm"
                                onClick={confirmDelete}
                                style={{ backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '8px', padding: '10px 20px', fontWeight: '600', cursor: 'pointer' }}
                            >
                                Ya, Hapus
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
