import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MdPeople, MdVisibility, MdChevronLeft, MdChevronRight } from 'react-icons/md';
import axiosInstance from '../../../utils/axios';
import { API_ENDPOINTS } from '../../../config/api';
import './manajemen-pelanggan.css';

const ManajemenPelanggan = () => {
    const navigate = useNavigate();

    const [customers, setCustomers]   = useState([]);
    const [loading, setLoading]       = useState(true);
    const [error, setError]           = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [halamanAktif, setHalamanAktif] = useState(1);
    const dataPerHalaman = 5;

    // ── Fetch ─────────────────────────────────────────────────────────────────
    const fetchCustomers = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await axiosInstance.get(API_ENDPOINTS.OWNER.CUSTOMERS);
            setCustomers(res.data.data || []);
        } catch {
            setError('Gagal memuat data pelanggan');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchCustomers(); }, []);

    // ── Filter ────────────────────────────────────────────────────────────────
    const filtered = customers.filter((c) =>
        c.nm_user?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.email_user?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.no_telp_user?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Pagination
    const totalData    = filtered.length;
    const totalHalaman = Math.max(1, Math.ceil(totalData / dataPerHalaman));
    const dataAwal     = totalData === 0 ? 0 : (halamanAktif - 1) * dataPerHalaman + 1;
    const dataAkhir    = Math.min(halamanAktif * dataPerHalaman, totalData);
    const currentTableData = filtered.slice((halamanAktif - 1) * dataPerHalaman, halamanAktif * dataPerHalaman);

    // ── Navigasi ke detail ────────────────────────────────────────────────────
    const handleDetail = (customer) => {
        navigate(`/owner/manajemen-pelanggan/${customer.id_user}`);
    };

    return (
        <div className="mp-container">
            <div className="mp-wrapper">

                {/* ── Header ── */}
                <div className="mp-header">
                    <div className="mp-header-left">
                        <h1>Manajemen Pelanggan</h1>
                        <p>Lihat dan pantau data pelanggan MS Komputer</p>
                    </div>
                </div>

                {/* ── Table panel ── */}
                <div className="mp-tablepanel">
                    <div className="mp-table-section">
                        <input
                            type="text"
                            className="mp-search"
                            placeholder="Cari nama, email, atau telepon..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />

                        <div className="mp-table-wrap">
                            {/* Info total */}
                            <div className="mp-table-info">
                                <MdPeople className="mp-info-icon" />
                                <span>Total Pelanggan: <strong>{filtered.length} Pelanggan</strong></span>
                            </div>

                            <table className="mp-table">
                                <thead>
                                    <tr>
                                        <th className="th-center">ID</th>
                                        <th className="th-nama">Nama</th>
                                        <th className="th-contact">Email &amp; Telepon</th>
                                        <th className="th-center">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr><td colSpan="4" className="mp-center">Memuat data...</td></tr>
                                    ) : error ? (
                                        <tr><td colSpan="4" className="mp-center mp-error">{error}</td></tr>
                                    ) : filtered.length === 0 ? (
                                        <tr><td colSpan="4" className="mp-center">Data tidak ditemukan</td></tr>
                                    ) : currentTableData.map((c) => (
                                        <tr key={c.id_user}>
                                            <td className="mp-id">#{c.id_user}</td>
                                            <td>
                                                <div className="mp-info-user">
                                                    <div className="mp-ava">
                                                        {c.nm_user?.substring(0, 2).toUpperCase() || '--'}
                                                    </div>
                                                    <div className="mp-namanya">
                                                        <span className="mp-nama">{c.nm_user}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="mp-email-telp">
                                                    <span className="mp-email">{c.email_user}</span>
                                                    <span className="mp-telp">{c.no_telp_user || '-'}</span>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="mp-aksi-wrap">
                                                    <button
                                                        className="mp-btn-detail"
                                                        onClick={() => handleDetail(c)}
                                                        title="Lihat Detail"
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

                        {/* ── Pagination ── */}
                        <div className="mp-pagination-container">
                            <div className="mp-pagination">
                                <p className="mp-pagination-info">
                                    MENAMPILKAN {dataAwal} SAMPAI {dataAkhir} DARI {totalData} ENTRI
                                </p>
                                <div className="mp-pagination-buttons">
                                    <button
                                        className="mp-btn-page"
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
                                                className={`mp-btn-page ${halamanAktif === no ? 'active' : ''}`}
                                                onClick={() => setHalamanAktif(no)}
                                            >
                                                {no}
                                            </button>
                                        );
                                        return null;
                                    })}
                                    <button
                                        className="mp-btn-page"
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

export default ManajemenPelanggan;
