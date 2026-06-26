import React, { useState, useEffect } from 'react';
import {
    MdPeopleAlt,
    MdAttachMoney,
    MdOutlineHomeRepairService,
    MdStar,
    MdVisibility
} from "react-icons/md";
import './dtpelanggan.css';
import axiosInstance from '../../../utils/axios';
import { API_ENDPOINTS } from '../../../config/api';

const DataPelanggan = () => {
    const [detailPelanggan, setDetailPelanggan] = useState(null);
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [halamanAktif, setHalamanAktif] = useState(1);
    const dataPerHalaman = 5;
    const [serviceHistory, setServiceHistory] = useState([]);
    const [detailLoading, setDetailLoading] = useState(false);
    const [totalTransaksi, setTotalTransaksi] = useState(0);
    const [stats, setStats] = useState({
        totalPelanggan: 0,
        totalPendapatan: 0,
        pelangganAktif: 0,
        ratingRataan: 0
    });

    // Fetch stats saat component mount
    useEffect(() => {
        const fetchStats = async () => {
            try {
                // 1. Total Pelanggan & Total Pendapatan dari Dashboard
                const dashRes = await axiosInstance.get(API_ENDPOINTS.ADMIN.DASHBOARD);
                console.log('Dashboard response:', dashRes.data);
                const dashData = dashRes.data?.data || dashRes.data || {};
                const totalCustomers = dashData.total_customer || 0;
                const totalRevenue = dashData.revenue || 0;

                // 2. Pelanggan Aktif (30 hari) - fetch dari SERVICES dan filter status diproses
                const servicesRes = await axiosInstance.get(API_ENDPOINTS.ADMIN.SERVICES);
                console.log('Services response:', servicesRes.data);
                const servicesData = servicesRes.data?.data || servicesRes.data || [];

                // Hitung pelanggan aktif: pelanggan yang punya service dalam 30 hari terakhir
                const thirtyDaysAgo = new Date();
                thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

                const activeCustomerIds = new Set();
                if (Array.isArray(servicesData)) {
                    servicesData.forEach(s => {
                        const serviceDate = new Date(s.created_at);
                        if (serviceDate >= thirtyDaysAgo) {
                            activeCustomerIds.add(s.id_user);
                        }
                    });
                }
                const pelangganAktif = activeCustomerIds.size;

                // 3. Rating Rata-rata dari reviews (ambil dari summary)
                const reviewsRes = await axiosInstance.get(API_ENDPOINTS.ADMIN.REVIEWS);
                console.log('Reviews response:', reviewsRes.data);
                const avgRating = reviewsRes.data?.summary?.avg_rating || 0;

                console.log('Final Stats:', { totalCustomers, totalRevenue, pelangganAktif, avgRating });

                setStats({
                    totalPelanggan: totalCustomers,
                    totalPendapatan: totalRevenue,
                    pelangganAktif: pelangganAktif,
                    ratingRataan: avgRating
                });
            } catch (err) {
                console.error('Gagal fetch stats:', err);
            }
        };
        fetchStats();
    }, []);

    // Task 11.2: Debounce search — fetch customers setelah user berhenti mengetik 500ms
    useEffect(() => {
        const timeout = setTimeout(() => {
            const fetchCustomers = async () => {
                setLoading(true);
                setError(null);
                try {
                    const url = searchTerm
                        ? `${API_ENDPOINTS.ADMIN.CUSTOMERS}?search=${encodeURIComponent(searchTerm)}`
                        : API_ENDPOINTS.ADMIN.CUSTOMERS;
                    const res = await axiosInstance.get(url);
                    setCustomers(res.data.data || res.data || []);
                } catch (err) {
                    setError('Gagal memuat data pelanggan');
                } finally {
                    setLoading(false);
                }
            };
            fetchCustomers();
        }, 500);

        return () => clearTimeout(timeout);
    }, [searchTerm]);

    // 🔥 RIWAYAT SERVICE CUSTOMER
    const handleViewDetail = async (customer) => {
        setDetailPelanggan(customer);
        setServiceHistory([]);
        setTotalTransaksi(0);
        setDetailLoading(true);
        try {
            const res = await axiosInstance.get(API_ENDPOINTS.ADMIN.CUSTOMER_SERVICES(customer.id_user));
            const history = res.data.data || res.data || [];
            setServiceHistory(history);
            // Parse payment.total as number to ensure proper calculation
            const total = history.reduce((sum, item) => {
                const paymentTotal = parseFloat(item.payment?.total || 0);
                return sum + paymentTotal;
            }, 0);
            setTotalTransaksi(total);
        } catch (err) {
            setServiceHistory([]);
            setTotalTransaksi(0);
        } finally {
            setDetailLoading(false);
        }
    };

    const totalData = customers.length;
    const totalHalaman = Math.ceil(totalData / dataPerHalaman);

    const indexAwal = (halamanAktif - 1) * dataPerHalaman;
    const indexAkhir = indexAwal + dataPerHalaman;

    const customersSaatIni = [...customers]
        .sort((a, b) => a.id_user - b.id_user)
        .slice(indexAwal, indexAkhir);

    const dataAwal =
        totalData === 0 ? 0 : indexAwal + 1;

    const dataAkhir =
        Math.min(indexAkhir, totalData);

    return (
        <div className="dtpelanggan-container">

            <div className="dtpelanggan-wrapper">
                <div className="headerplgn-content">
                    <h1>Data Pelanggan</h1>
                    <p>Kelola data pelanggan di sini</p>
                </div>

                <div className="performa-dtplgn">
                    <div className="card-dtplgnadm total-pelanggan">
                        <div className="info-stat">
                            <div className="title-icon">
                                <p>Total Pelanggan</p>
                                <MdPeopleAlt className="icon icon-topel" />
                            </div>
                            <h2>{stats.totalPelanggan}</h2>
                        </div>
                    </div>
                    <div className="card-dtplgnadm pendapatan-card">
                        <div className="info-stat">
                            <div className="title-icon">
                                <p>Total Pendapatan</p>
                                <MdAttachMoney className="icon icon-pendapatan" />
                            </div>
                            <h2>Rp {(stats.totalPendapatan || 0).toLocaleString('id-ID')}</h2>
                        </div>
                    </div>
                    <div className="card-dtplgnadm aktif-card">
                        <div className="info-stat">
                            <div className="title-icon">
                                <p>Pelanggan Aktif</p>
                                <MdOutlineHomeRepairService className="icon icon-aktif" />
                            </div>
                            <h2>{stats.pelangganAktif}</h2>
                        </div>
                    </div>
                    <div className="card-dtplgnadm rating-card">
                        <div className="info-stat">
                            <div className="title-icon">
                                <p>Rating Rata-rata</p>
                                <MdStar className="icon icon-rating" />
                            </div>
                            <h2>{stats.ratingRataan}</h2>
                        </div>
                    </div>
                </div>

                <div className="container-tablepanel-dtpelanggan">
                    <div className={`table-section ${detailPelanggan ? 'shrunk' : ''}`}>
                        {/* Task 11.2: Input pencarian dengan debounce */}
                        <input
                            type="text"
                            className="search-input-pelanggan"
                            placeholder="Cari pelanggan..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        <div className="tableplgn-container">
                            <table className="pelanggan-table">
                                <thead>
                                    <tr>
                                        <th>ID User</th>
                                        <th>Nama Pelanggan</th>
                                        <th>Email</th>
                                        <th>Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {/* Task 11.1: Tampilkan error jika gagal */}
                                    {error && (
                                        <tr>
                                            <td colSpan="4" style={{ textAlign: 'center', color: 'red' }}>
                                                {error}
                                            </td>
                                        </tr>
                                    )}
                                    {/* Task 11.1: Loading state */}
                                    {loading && !error && (
                                        <tr>
                                            <td colSpan="4" style={{ textAlign: 'center' }}>
                                                Memuat data...
                                            </td>
                                        </tr>
                                    )}
                                    {/* Task 11.1: Map dari state customers */}
                                    {!loading && !error && customersSaatIni.map((customer) => (
                                        <tr key={customer.id_user}>
                                            <td className="id-pelanggan">#{customer.id_user}</td>
                                            <td>
                                                <div className="info-customer">
                                                    <div className="ava">
                                                        {customer.nm_user ? customer.nm_user.substring(0, 2).toUpperCase() : '--'}
                                                    </div>
                                                    <div className="namanya">
                                                        <span className="nama">{customer.nm_user}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="email-telp">
                                                    <span className="email">{customer.email_user}</span>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="aksi-buttons">
                                                    <button className="btn-lihat" onClick={() => handleViewDetail(customer)}>
                                                        <MdVisibility />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="pagination-pelanggan">
                            <p className="pagination-info-pelanggan">
                                MENAMPILKAN {dataAwal} SAMPAI {dataAkhir} DARI {totalData} ENTRI
                            </p>

                            <div className="pagination-buttons-pelanggan">
                                <button
                                    className="btn-page-pelanggan"
                                    disabled={halamanAktif === 1}
                                    onClick={() => setHalamanAktif(halamanAktif - 1)}
                                >
                                    ‹
                                </button>

                                {[...Array(totalHalaman)].map((_, index) => (
                                    <button
                                        key={index}
                                        className={`btn-page ${halamanAktif === index + 1 ? 'active' : ''
                                            }`}
                                        onClick={() => setHalamanAktif(index + 1)}
                                    >
                                        {index + 1}
                                    </button>
                                ))}

                                <button
                                    className="btn-page"
                                    disabled={halamanAktif === totalHalaman}
                                    onClick={() => setHalamanAktif(halamanAktif + 1)}
                                >
                                    ›
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Sisi Kanan: Detail Panel (Hanya muncul jika detailPelanggan ada isinya) */}
                    {detailPelanggan && (
                        <div className="side-detail-panel">
                            <div className="detail-header-detailservadm">
                                <h3>Informasi Detail</h3>
                                <button onClick={() => setDetailPelanggan(null)}>X</button>
                            </div>

                            <div className="detail-body">
                                {/* Task 11.3: Avatar & Identitas dari data real */}
                                <div className="profile-section-detailservadm">
                                    <div className="ava-large">
                                        {detailPelanggan?.nm_user ? detailPelanggan.nm_user.substring(0, 2).toUpperCase() : '--'}
                                    </div>
                                    <h2>{detailPelanggan?.nm_user}</h2>
                                </div>

                                {/* Task 11.3: Total transaksi dari riwayat service */}
                                <div className="info-card-detailservadm">
                                    <span className="label-detailservadm">TOTAL TRANSAKSI</span>
                                    <p className="value">
                                        Rp {Math.round(totalTransaksi).toLocaleString('id-ID')}
                                    </p>
                                </div>

                                {/* Task 11.3: Riwayat Service dari API */}
                                <div className="history-section">
                                    <h4>RIWAYAT SERVICE TERAKHIR</h4>

                                    {detailLoading && <p>Memuat riwayat...</p>}

                                    {!detailLoading && serviceHistory.length === 0 && (
                                        <p>Belum ada riwayat service.</p>
                                    )}

                                    {!detailLoading && serviceHistory.map((item) => (
                                        <div className="history-item" key={item.id_service}>
                                            <div className="dot green"></div>
                                            <div className="history-content">
                                                <p className="service-name">{item.keluhan}</p>
                                                <p className="service-date">
                                                    #{item.kode_service} • {item.created_at ? new Date(item.created_at).toLocaleDateString('id-ID') : '-'} • {item.status}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
export default DataPelanggan;