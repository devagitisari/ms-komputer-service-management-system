import React, { useState, useEffect } from 'react';
import {
    MdOutlineHomeRepairService,
    MdAttachMoney,
    MdAssignmentLate,
    MdCheckCircleOutline,
    MdCalendarToday
} from "react-icons/md";
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    AreaChart, Area
} from 'recharts';
import axiosInstance from "../../../utils/axios";
import { API_ENDPOINTS } from '../../../config/api';
import './dashboard.css';

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [adminName, setAdminName] = useState(
        JSON.parse(localStorage.getItem('admin_user'))?.nm_admin || 'Admin'
    );

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.DASHBOARD);
                console.log('Dashboard API response:', response.data);
                // API returns data wrapped in 'data' key
                const dashboardData = response.data?.data || response.data;
                setStats(dashboardData);
            } catch (err) {
                console.error("Gagal mengambil data dashboard", err);
                setError("Gagal memuat data dashboard");
            } finally {
                setLoading(false);
            }
        };
        fetchDashboardData();
    }, []);

    const getCurrentDate = () => {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date().toLocaleDateString('en-US', options);
    };

    return (
        <div className="dashboard-container">

            <div className="dashboardadm-content">
                <div className="headerdashboard-content">
                    <h1>Selamat Datang, {adminName}</h1>
                    <div className="text-tgl">
                        <p>Berikut adalah ringkasan aktivitas Anda hari ini</p>
                        <div className="tgl">
                            <MdCalendarToday /> <span>{getCurrentDate()}</span>
                        </div>
                    </div>
                </div>

                {error && (
                    <div className="error-message">
                        <p>{error}</p>
                    </div>
                )}

                {loading ? (
                    <p>Memuat data...</p>
                ) : (
                    <div className="statistik-dashboardadm">
                        <div className="card-dbadm total-service">
                            <div className="info-stat">
                                <div className="title-icon">
                                    <p>Total Service</p>
                                    <MdOutlineHomeRepairService className="icon icon-toser" />
                                </div>
                                <h2>{stats?.total_service}</h2>
                            </div>
                        </div>

                        <div className="card-dbadm pendapatan">
                            <div className="info-stat">
                                <div className="title-icon">
                                    <p>Pendapatan</p>
                                    <MdAttachMoney className="icon icon-pendapatan" />
                                </div>
                                <h2>{'Rp ' + Number(stats?.revenue || 0).toLocaleString('id-ID')}</h2>
                            </div>
                        </div>

                        <div className="card-dbadm serv-pend">
                            <div className="info-stat">
                                <div className="title-icon">
                                    <p>Service Pending</p>
                                    <MdAssignmentLate className="icon icon-servpend" />
                                </div>
                                <h2>{stats?.status?.menunggu}</h2>
                            </div>
                        </div>

                        <div className="card-dbadm serv-selesai">
                            <div className="info-stat">
                                <div className="title-icon">
                                    <p>Service Selesai</p>
                                    <MdCheckCircleOutline className="icon icon-servsel" />
                                </div>
                                <h2>{stats?.status?.selesai}</h2>
                            </div>
                        </div>
                    </div>
                )}

                <div className="charts-grid">
                    {/* Service Volume - Bar Chart */}
                    <div className="chart-card">
                        <h3>Volume Service</h3>
                        <p className="chart-sub">Rincian bulanan pesanan yang selesai</p>
                        <div className="chart-container">
                            {stats?.service_volume && stats.service_volume.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <BarChart data={stats.service_volume} margin={{ top: 10, right: 30, left: 0, bottom: 10 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                                        <XAxis
                                            dataKey="month"
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fill: '#64748b', fontSize: 12 }}
                                        />
                                        <YAxis
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fill: '#64748b', fontSize: 12 }}
                                        />
                                        <Tooltip
                                            cursor={{ fill: 'rgba(59, 130, 246, 0.1)' }}
                                            contentStyle={{
                                                backgroundColor: '#fff',
                                                border: '1px solid #e2e8f0',
                                                borderRadius: '8px',
                                                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
                                            }}
                                            formatter={(value) => [`${value} kasus`, 'Volume']}
                                        />
                                        <Bar
                                            dataKey="count"
                                            fill="#3b82f6"
                                            radius={[8, 8, 0, 0]}
                                            barSize={40}
                                        />
                                    </BarChart>
                                </ResponsiveContainer>
                            ) : (
                                <p className="chart-empty">Data grafik belum tersedia</p>
                            )}
                        </div>
                    </div>

                    {/* Revenue Trend - Area Chart */}
                    <div className="chart-card">
                        <h3>Tren Pendapatan</h3>
                        <p className="chart-sub">Performa keuangan harian</p>
                        <div className="chart-container">
                            {stats?.revenue_trend && stats.revenue_trend.length > 0 ? (
                                <ResponsiveContainer width="100%" height="100%">
                                    <AreaChart data={stats.revenue_trend} margin={{ top: 10, right: 30, left: 0, bottom: 10 }}>
                                        <defs>
                                            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                                                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                                            </linearGradient>
                                        </defs>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                                        <XAxis
                                            dataKey="date"
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fill: '#64748b', fontSize: 12 }}
                                        />
                                        <YAxis
                                            axisLine={false}
                                            tickLine={false}
                                            tick={{ fill: '#64748b', fontSize: 12 }}
                                        />
                                        <Tooltip
                                            contentStyle={{
                                                backgroundColor: '#fff',
                                                border: '1px solid #e2e8f0',
                                                borderRadius: '8px',
                                                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
                                            }}
                                            formatter={(value) => [`Rp ${value.toLocaleString('id-ID')}`, 'Pendapatan']}
                                        />
                                        <Area
                                            type="monotone"
                                            dataKey="total"
                                            stroke="#10b981"
                                            fillOpacity={1}
                                            fill="url(#colorRevenue)"
                                            strokeWidth={3}
                                            dot={{ fill: '#10b981', r: 4 }}
                                            activeDot={{ r: 6 }}
                                        />
                                    </AreaChart>
                                </ResponsiveContainer>
                            ) : (
                                <p className="chart-empty">Data grafik belum tersedia</p>
                            )}
                        </div>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Dashboard;
