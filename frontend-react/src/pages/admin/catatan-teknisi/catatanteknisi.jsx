import { useEffect, useMemo, useState } from 'react';
import { MdClose, MdFilterList, MdLaptopMac, MdVisibility } from 'react-icons/md';
import './catatanteknisi.css';
import axiosInstance from '../../../utils/axios';
import { API_ENDPOINTS } from '../../../config/api';

const KATEGORI_LIST = ['Semua', 'Hardware', 'Software', 'Maintenance', 'Networking', 'Upgrade'];

const getNoteId = (note) => note?.id ?? note?.id_note;
const getNoteTitle = (note) => note?.judul || note?.service?.keluhan || 'Catatan Teknisi';
const getNoteCategory = (note) => note?.kategori || note?.service?.kategori || 'Umum';
const getNoteSolution = (note) => note?.solusi || note?.catatan || 'Tidak ada catatan';
const getTechnicianName = (note) => note?.technician?.nm_teknisi || note?.teknisi?.nm_teknisi || '-';
const getServiceCode = (note) => note?.service?.kode_service || note?.kode_service;

const formatShortDate = (date) => {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

const formatLongDate = (date) => {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

export default function CatatanTeknisi() {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedNote, setSelectedNote] = useState(null);
  const [showFilter, setShowFilter] = useState(false);
  const [filterKategori, setFilterKategori] = useState('Semua');
  const [halamanAktif, setHalamanAktif] = useState(1);
  const dataPerHalaman = 3;

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.TECH_NOTES);
      const notesData = response.data.data || response.data || [];
      setNotes(Array.isArray(notesData) ? notesData : []);
    } catch (err) {
      console.error('Error fetching tech notes:', err);
      setError('Gagal memuat catatan. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const notesThisWeek = useMemo(() => {
    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    return notes.filter((note) => note.created_at && new Date(note.created_at) >= startOfWeek).length;
  }, [notes]);

  const kategoriCount = useMemo(() => {
    return notes.reduce((acc, note) => {
      const kategori = getNoteCategory(note);
      if (kategori) acc[kategori] = (acc[kategori] || 0) + 1;
      return acc;
    }, {});
  }, [notes]);

  const statCards = [
    { id: 1, label: 'TOTAL CATATAN', value: notes.length },
    { id: 2, label: 'MINGGU INI', value: `+${notesThisWeek}` },
    { id: 3, label: 'TOTAL KATEGORI', value: Object.keys(kategoriCount).length || 0 },
    {
      id: 4,
      label: 'KATEGORI UTAMA',
      value: filterKategori !== 'Semua' ? filterKategori : 'Semua',
    },
  ];

  const filteredNotes = useMemo(() => {
    if (filterKategori === 'Semua') return notes;
    return notes.filter((note) => getNoteCategory(note) === filterKategori);
  }, [filterKategori, notes]);


  const totalData = filteredNotes.length;
  const totalHalaman = Math.ceil(totalData / dataPerHalaman);

  const indexAwal = (halamanAktif - 1) * dataPerHalaman;
  const indexAkhir = indexAwal + dataPerHalaman;

  const notesSaatIni = filteredNotes.slice(indexAwal, indexAkhir);

  const dataAwal = totalData === 0 ? 0 : indexAwal + 1;
  const dataAkhir = Math.min(indexAkhir, totalData);

  const handleViewDetail = async (note) => {
    const noteId = getNoteId(note);

    if (!noteId) {
      setSelectedNote(note);
      return;
    }

    try {
      const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.TECH_NOTE_DETAIL(noteId));
      setSelectedNote(response.data.data || response.data || note);
    } catch (err) {
      console.error('Error fetching note detail:', err);
      setSelectedNote(note);
    }
  };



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
                          setShowFilter(false);
                        }}
                      >
                        {kat}
                      </div>
                    ))}
                  </div>
                )}
              </div>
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

          {loading && (
            <div className="loading-state">
              <p>Memuat catatan...</p>
            </div>
          )}

          {!loading && error && (
            <div className="error-state">
              <p>{error}</p>
              <button className="primary-btn" onClick={fetchNotes}>
                Coba Lagi
              </button>
            </div>
          )}

          {!loading && !error && (
            <section className="notes-table-card">
              <div className="table-columns">
                <span>Jenis Kerusakan</span>
                <span>Solusi &amp; Tindakan</span>
                <span>Tanggal Dibuat</span>
                <span>Aksi</span>
              </div>

              <div className="notes-list">
                {filteredNotes.length === 0 ? (
                  <div className="empty-state">
                    <p>
                      {filterKategori !== 'Semua'
                        ? `Tidak ada catatan dengan kategori "${filterKategori}"`
                        : 'Tidak ada catatan'}
                    </p>
                  </div>
                ) : (
                  notesSaatIni.map((note) => (
                    <div key={getNoteId(note)} className="note-row">
                      <div className="note-meta">
                        <div className="note-icon-wrapper">
                          <MdLaptopMac className="note-icon" />
                        </div>

                        <div>
                          <h3>{getNoteTitle(note)}</h3>
                          <p>{getNoteCategory(note)}</p>
                          {getServiceCode(note) && (
                            <span className="note-kode-service">
                              {getServiceCode(note)}
                            </span>
                          )}
                        </div>
                      </div>

                      <p className="note-description note-description-short">
                        {getNoteSolution(note)}
                      </p>

                      <span className="note-updated">
                        {formatShortDate(note.created_at)}
                      </span>

                      <div className="note-actions">
                        <button
                          className="action-btn view-btn"
                          title="Lihat Detail"
                          onClick={() => handleViewDetail(note)}
                        >
                          <MdVisibility size={18} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          )}

          {!loading && !error && (
            <div className="pagination-bar">
              <span>
                MENAMPILKAN {dataAwal} SAMPAI {dataAkhir} DARI {totalData} ENTRI
              </span>
              <div className="pagination-controls">
                <button
                  className="page-btn"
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
                        key={index}
                        className={`page-btn ${halamanAktif === nomorHalaman ? 'active' : ''}`}
                        onClick={() => setHalamanAktif(nomorHalaman)}
                      >
                        {nomorHalaman}
                      </button>
                    );
                  }
                  return null;
                })}
                <button
                  className="page-btn"
                  disabled={halamanAktif === totalHalaman}
                  onClick={() => setHalamanAktif(halamanAktif + 1)}
                >
                  ›
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {selectedNote && (
        <div className="modal-overlay" onClick={() => setSelectedNote(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-wrap">
                <div className="note-icon-wrapper">
                  <MdLaptopMac className="note-icon" />
                </div>
                <div>
                  <h2>{getNoteTitle(selectedNote)}</h2>
                  <span className="modal-kategori">{getNoteCategory(selectedNote)}</span>
                </div>
              </div>
              <button className="modal-close-btn" onClick={() => setSelectedNote(null)}>
                <MdClose size={22} />
              </button>
            </div>

            <div className="modal-body">
              {getServiceCode(selectedNote) && (
                <div className="modal-field">
                  <span className="modal-label">ID Service</span>
                  <span className="note-kode-service">{getServiceCode(selectedNote)}</span>
                </div>
              )}
              <div className="modal-field">
                <span className="modal-label">Teknisi</span>
                <span className="modal-value">{getTechnicianName(selectedNote)}</span>
              </div>
              <div className="modal-field">
                <span className="modal-label">Tanggal Dibuat</span>
                <span className="modal-value">{formatLongDate(selectedNote.created_at)}</span>
              </div>
              <div className="modal-field">
                <span className="modal-label">Solusi &amp; Tindakan</span>
                <p className="modal-solusi">{getNoteSolution(selectedNote)}</p>
              </div>
            </div>

            <div className="modal-footer">
              <button className="primary-btn" onClick={() => setSelectedNote(null)}>
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
