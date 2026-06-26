import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    MdHourglassEmpty,
    MdSettingsSuggest,
    MdInventory2,
    MdCheckCircleOutline,
    MdVisibility,
    MdEditNote,
    MdFilterList,
    MdCheck,
    MdChevronLeft,
    MdChevronRight,
    MdClose,
    MdPendingActions,
} from "react-icons/md";
import axiosInstance from '../../../utils/axios';
import { API_ENDPOINTS } from '../../../config/api';
import './dtservice-tech.css';

const FILTER_OPTIONS = [
    { value: 'Semua', label: 'Semua' },
    { value: 'ditugaskan', label: 'Ditugaskan' },
    { value: 'menunggu', label: 'Menunggu' },
    { value: 'diproses', label: 'Diproses' },
    { value: 'selesai', label: 'Selesai' },
    { value: 'diambil', label: 'Diambil' },
];

const ServiceTech = () => {

    const navigate = useNavigate();
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showFilter, setShowFilter] = useState(false);
    const [selectedstatserv, setSelectedstatserv] = useState('Semua');

    // State untuk Pagination
    const [halamanAktif, setHalamanAktif] = useState(1);
    const dataPerHalaman = 5;

    // Fetch services on mount
    useEffect(() => {
        const fetchServices = async () => {
            try {
                setLoading(true);
                setError(null);
                const response = await axiosInstance.get(API_ENDPOINTS.TEKNISI.SERVICES);
                setServices(response.data.data || []);
            } catch (err) {
                if (!err.response) {
                    setError('Gagal terhubung ke server. Periksa koneksi internet Anda.');
                } else {
                    setError('Terjadi kesalahan pada server. Coba lagi nanti.');
                }
            } finally {
                setLoading(false);
            }
        };

        fetchServices();
    }, []);

    // Hitung statistik per status
    const ditugaskanCount = services.filter(s => s.status === 'ditugaskan').length;
    const diprosesCount = services.filter(s => s.status === 'diproses').length;
    const selesaiCount = services.filter(s => s.status === 'selesai').length;
    const diambilCount = services.filter(s => s.status === 'diambil').length;
    // Filter client-side berdasarkan status
    const filteredData = services.filter(item =>
        selectedstatserv === 'Semua' || item.status === selectedstatserv
    );

    const totalData = filteredData.length;
    const totalHalaman = Math.ceil(totalData / dataPerHalaman);
    const dataAwal = totalData === 0 ? 0 : (halamanAktif - 1) * dataPerHalaman + 1;
    const dataAkhir = Math.min(halamanAktif * dataPerHalaman, totalData);
    const currentTableData = filteredData.slice((halamanAktif - 1) * dataPerHalaman, halamanAktif * dataPerHalaman);

    // Reset ke halaman 1 saat filter berubah
    const handleFilterChange = (value) => {
        setSelectedstatserv(value);
        setHalamanAktif(1);
        setShowFilter(false);
    };

    const selectedFilterLabel = FILTER_OPTIONS.find(opt => opt.value === selectedstatserv)?.label || 'Semua';

    return (
        <div className="servicetech-container">

            <div className="service-teknisi-wrapper">
                <div className="headerservicetech-content">
                    <h1>Data Perbaikan</h1>
                    <p>Kelola data perbaikan laptop di sini</p>
                </div>

                <div className="data-servicetech">
                    <div className="card-servicetech">
                        <div className="info-servtech info-ditugaskan">
                            <MdPendingActions className="iconservtech icon-tugas-tech" />
                            <div className="title-textservtech">
                                <p>Ditugaskan</p>
                                <h2>{loading ? '...' : `${ditugaskanCount} Kasus`}</h2>
                            </div>
                        </div>
                    </div>
                    <div className="card-servicetech">
                        <div className="info-servtech info-diproses">
                            <MdSettingsSuggest className="iconservtech icon-progress-tech" />
                            <div className="title-textservtech">
                                <p>Diproses</p>
                                <h2>{loading ? '...' : `${diprosesCount} Kasus`}</h2>
                            </div>
                        </div>
                    </div>
                    <div className="card-servicetech">
                        <div className="info-servtech info-selesai">
                            <MdCheckCircleOutline className="iconservtech icon-selesai-tech" />
                            <div className="title-textservtech">
                                <p>Selesai</p>
                                <h2>{loading ? '...' : `${selesaiCount} Kasus`}</h2>
                            </div>
                        </div>
                    </div>
                    <div className="card-servicetech">
                        <div className="info-servtech info-diambil">
                            <MdInventory2 className="iconservtech icon-diambil-tech" />
                            <div className="title-textservtech">
                                <p>Diambil</p>
                                <h2>{loading ? '...' : `${diambilCount} Kasus`}</h2>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="filter-container-tech">
                    {/* Tombol Utama */}
                    <button className="btn-filterservtech" onClick={() => setShowFilter(!showFilter)}>
                        <MdFilterList className="icon-filter-tech" />
                        <span>Filter: {selectedFilterLabel}</span>
                    </button>

                    {/* Dropdown Menu */}
                    {showFilter && (
                        <div className="dropdown-filter-tech">
                            {FILTER_OPTIONS.map((opt) => (
                                <div
                                    key={opt.value}
                                    className={`dropdown-item ${selectedstatserv === opt.value ? 'active' : ''}`}
                                    onClick={() => handleFilterChange(opt.value)}
                                >
                                    {opt.label}
                                    {selectedstatserv === opt.value && <MdCheck className="check-icon" />}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {loading ? (
                    <div className="loading-text-center">Memuat data...</div>
                ) : error ? (
                    <div className="error-message">{error}</div>
                ) : (
                    <>
                        <div className="table-container-servicetech">
                            <table className="service-table-tech">
                                <thead>
                                    <tr>
                                        <th>ID Service</th>
                                        <th>Nama Pelanggan</th>
                                        <th>Kerusakan</th>
                                        <th>Status</th>
                                        <th>Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {currentTableData.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} style={{ textAlign: 'center', padding: '24px' }}>
                                                Tidak ada data service
                                            </td>
                                        </tr>
                                    ) : (
                                        currentTableData.map((item, index) => {
                                            const statusLower = item.status ? item.status.toLowerCase() : '';

                                            return (
                                                <tr key={item.id_service || index}>
                                                    <td className="id-service">#{item.kode_service || 'N/A'}</td>
                                                    <td>
                                                        <div className="customer-info">
                                                            <div className="avatar">
                                                                {item.nama ? item.nama.substring(0, 2).toUpperCase() : '??'}
                                                            </div>
                                                            <div className="name-details">
                                                                <span className="name">{item.nama || '-'}</span>
                                                                <span className="email">{item.email || 'No Email'}</span>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="issue-text">{item.keluhan || '-'}</td>
                                                    <td>
                                                        <span className={`badgeservtech statservtechnician-${statusLower.replace(' ', '-')}`}>
                                                            {item.status ? item.status.toUpperCase() : '-'}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <div className="action-buttons">
                                                            <button
                                                                className="btn-edit"
                                                                onClick={() => {
                                                                    // Route based on service type
                                                                    if (item.jenis_layanan === 'maintenance') {
                                                                        navigate(`/detail-mainttech/${item.id_service}`);
                                                                    } else {
                                                                        navigate(`/detail-servtech/${item.id_service}`);
                                                                    }
                                                                }}
                                                                title="Lihat Detail"
                                                            >
                                                                <MdEditNote size={20} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>

                        <div className="pagination-container-tech">
                            <div className="pagination-servtech">
                                <p className="pagination-info">
                                    MENAMPILKAN {dataAwal} SAMPAI {dataAkhir} DARI {totalData} ENTRI
                                </p>

                                {totalHalaman > 1 && (
                                    <div className="pagination-buttons">
                                        <button
                                            className="btn-page"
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
                                                        className={`btn-page ${halamanAktif === nomorHalaman ? 'active' : ''}`}
                                                        onClick={() => setHalamanAktif(nomorHalaman)}
                                                    >
                                                        {nomorHalaman}
                                                    </button>
                                                );
                                            }
                                            return null;
                                        })}

                                        <button
                                            className="btn-page"
                                            onClick={() => setHalamanAktif(prev => Math.min(prev + 1, totalHalaman))}
                                            disabled={halamanAktif === totalHalaman}
                                        >
                                            <MdChevronRight />
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                )}

            </div>
        </div>
    )
}

export default ServiceTech;