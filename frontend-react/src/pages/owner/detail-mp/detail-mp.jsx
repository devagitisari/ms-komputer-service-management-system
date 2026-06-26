import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    MdEmail,
    MdAttachMoney,
    MdOutlineHomeRepairService,
} from 'react-icons/md';
import {
    AreaChart, Area, XAxis, YAxis, Tooltip,
    ResponsiveContainer, CartesianGrid,
} from 'recharts';
import axiosInstance from '../../../utils/axios';
import { API_ENDPOINTS } from '../../../config/api';
import './detail-mp.css';

const DetailMP = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    const [customer, setCustomer] = useState(null);
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // ── Fetch customer + riwayat service ─────────────────────────────────────
    useEffect(() => {
        const fetchAll = async () => {
            setLoading(true);
            setError(null);
            try {
                const [custRes, svcRes] = await Promise.all([
                    axiosInstance.get(API_ENDPOINTS.OWNER.CUSTOMER_DETAIL(id)),
                    axiosInstance.get(API_ENDPOINTS.OWNER.CUSTOMER_SERVICES(id)),
                ]);
                setCustomer(custRes.data.data || custRes.data);
                setServices(svcRes.data.data || svcRes.data || []);
            } catch {
                setError('Gagal memuat data pelanggan');
            } finally {
                setLoading(false);
            }
        };
        fetchAll();
    }, [id]);

    // ── Kalkulasi statistik ───────────────────────────────────────────────────
    const totalSpending = services.reduce((sum, s) => {
        return sum + parseFloat(s.payment?.total || 0);
    }, 0);

    const totalOrders = services.length;

    // ── Chart: spending per bulan dari payment.paid_at ────────────────────────
    const monthlySpending = (() => {
        const map = {};
        services.forEach((s) => {
            if (!s.payment?.paid_at) return;
            const d = new Date(s.payment.paid_at);
            const key = d.toLocaleString('id-ID', { month: 'short', year: '2-digit' });
            map[key] = (map[key] || 0) + parseFloat(s.payment.total || 0);
        });
        return Object.entries(map)
            .slice(-8)
            .map(([month, total]) => ({ month, total }));
    })();

    // ── Loading / Error ───────────────────────────────────────────────────────
    if (loading) {
        return (
            <div className="dmp-container">
                <div className="dmp-wrapper">
                    <p className="dmp-loading">Memuat data...</p>
                </div>
            </div>
        );
    }

    if (error || !customer) {
        return (
            <div className="dmp-container">
                <div className="dmp-wrapper">
                    <p className="dmp-error">{error || 'Data tidak ditemukan'}</p>
                </div>
            </div>
        );
    }

    const initials = customer.nm_user?.substring(0, 2).toUpperCase() || '--';

    return (
        <div className="dmp-container">
            <div className="dmp-wrapper">

                {/* ── Header: Breadcrumb + Title ── */}
                <div className="dmp-topbar">
                    <nav className="dmp-breadcrumb">
                        <span
                            className="dmp-breadcrumb-link"
                            onClick={() => navigate('/owner/manajemen-pelanggan')}
                        >
                            Manajemen Pelanggan
                        </span>
                        <span className="dmp-breadcrumb-sep">/</span>
                        <span className="dmp-breadcrumb-current">{customer.nm_user}</span>
                    </nav>
                    <h1>Detail Pelanggan</h1>
                    <p>Informasi lengkap dan riwayat servis pelanggan</p>
                </div>

                {/* ── Main grid ── */}
                <div className="dmp-main">

                    {/* ── Kolom Kiri ── */}
                    <div className="dmp-left">

                        {/* Customer Information */}
                        <div className="dmp-card dmp-info-card">
                            <div className="dmp-card-header">
                                <span className="dmp-card-title">👤 Customer Information</span>
                            </div>

                            <div className="dmp-profile-top">
                                <div className="dmp-ava-xl">
                                    {customer.profile_picture ? (
                                        <img src={customer.profile_picture} alt={customer.nm_user} />
                                    ) : initials}
                                </div>
                                <div className="dmp-profile-info">
                                    <h2>{customer.nm_user}</h2>
                                    <span className="dmp-customer-id">Customer ID: #{customer.id_user}</span>
                                </div>
                            </div>

                            <div className="dmp-info-list">
                                <div className="dmp-info-item">
                                    <span className="dmp-info-label">
                                        <MdEmail className="dmp-info-icon" /> Email
                                    </span>
                                    <span className="dmp-info-val">{customer.email_user}</span>
                                </div>
                            </div>
                        </div>

                        {/* 2 Stat Cards */}
                        <div className="dmp-stat-row">
                            <div className="dmp-stat-card dmp-stat-green">
                                <div className="dmp-stat-header">
                                    <p className="dmp-stat-label">Total Spending</p>
                                    <div className="dmp-stat-icon-wrap dmp-icon-green">
                                        <MdAttachMoney className="dmp-stat-icon" />
                                    </div>
                                </div>
                                <p className="dmp-stat-val">
                                    Rp {Math.round(totalSpending).toLocaleString('id-ID')}
                                </p>
                            </div>

                            <div className="dmp-stat-card dmp-stat-blue">
                                <div className="dmp-stat-header">
                                    <p className="dmp-stat-label">Total Orders</p>
                                    <div className="dmp-stat-icon-wrap dmp-icon-blue">
                                        <MdOutlineHomeRepairService className="dmp-stat-icon" />
                                    </div>
                                </div>
                                <p className="dmp-stat-val">{totalOrders}</p>
                            </div>
                        </div>
                    </div>

                    {/* ── Kolom Kanan ── */}
                    <div className="dmp-right">

                        {/* Spending Over Time */}
                        <div className="dmp-card dmp-chart-card">
                            <div className="dmp-card-header">
                                <span className="dmp-card-title">📈 Spending Over Time</span>
                            </div>

                            {monthlySpending.length === 0 ? (
                                <p className="dmp-no-data">Belum ada data pembayaran</p>
                            ) : (
                                <ResponsiveContainer width="100%" height={200}>
                                    <AreaChart
                                        data={monthlySpending}
                                        margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                                    >
                                        <defs>
                                            <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid
                                            strokeDasharray="3 3"
                                            stroke="#f1f5f9"
                                            vertical={false}
                                        />
                                        <XAxis
                                            dataKey="month"
                                            tick={{ fill: '#94a3b8', fontSize: 11 }}
                                            axisLine={false}
                                            tickLine={false}
                                        />
                                        <YAxis
                                            tick={{ fill: '#94a3b8', fontSize: 11 }}
                                            axisLine={false}
                                            tickLine={false}
                                            tickFormatter={(v) =>
                                                v >= 1000000
                                                    ? `${(v / 1000000).toFixed(1)}jt`
                                                    : v >= 1000
                                                        ? `${(v / 1000).toFixed(0)}rb`
                                                        : v
                                            }
                                        />
                                        <Tooltip
                                            formatter={(v) => [
                                                `Rp ${Math.round(v).toLocaleString('id-ID')}`,
                                                'Spending',
                                            ]}
                                            contentStyle={{
                                                background: '#1e2535',
                                                border: 'none',
                                                borderRadius: 8,
                                                color: '#e2e8f0',
                                                fontSize: 12,
                                            }}
                                        />
                                        <Area
                                            type="monotone"
                                            dataKey="total"
                                            stroke="#3b82f6"
                                            strokeWidth={2.5}
                                            fill="url(#spendGrad)"
                                            dot={{ r: 4, fill: '#3b82f6', strokeWidth: 0 }}
                                            activeDot={{ r: 6 }}
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            )}
                        </div>

                        {/* Order History */}
                        <div className="dmp-card dmp-history-card">
                            <div className="dmp-card-header">
                                <span className="dmp-card-title">Order History</span>
                            </div>

                            {services.length === 0 ? (
                                <p className="dmp-no-data">Belum ada riwayat servis</p>
                            ) : (
                                <div className="dmp-history-table-wrap">
                                    <table className="dmp-history-table">
                                        <thead>
                                            <tr>
                                                <th>Kode Servis</th>
                                                <th>Perangkat</th>
                                                <th>Tanggal</th>
                                                <th>Total</th>
                                                <th>Status</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {services.map((s) => (
                                                <tr key={s.id_service}>
                                                    <td className="dmp-kode">{s.kode_service || '-'}</td>
                                                    <td>
                                                        <span className="dmp-device">
                                                            {s.merek} {s.tipe}
                                                        </span>
                                                    </td>
                                                    <td className="dmp-date">
                                                        {s.created_at
                                                            ? new Date(s.created_at).toLocaleDateString('id-ID', {
                                                                day: '2-digit',
                                                                month: 'short',
                                                                year: 'numeric',
                                                            })
                                                            : '-'}
                                                    </td>
                                                    <td className="dmp-amount">
                                                        {s.payment?.total
                                                            ? `Rp ${Math.round(s.payment.total).toLocaleString('id-ID')}`
                                                            : '-'}
                                                    </td>
                                                    <td>
                                                        <span className={`dmp-badge dmp-status-${s.status}`}>
                                                            {s.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DetailMP;
