import React from 'react';
import { NavLink, useLocation, useNavigate } from "react-router-dom";
// Import ikon sebagai komponen
import {
    MdDashboard,
    MdConstruction,
    MdGroup,
    MdQrCodeScanner,
    MdAssignment,
    MdDescription,
    MdRateReview,
    MdLogout
} from "react-icons/md";
import axiosInstance from '../../../utils/axios';
import { API_ENDPOINTS } from '../../../config/api';
import logo from '../../../assets/logo-MSKomputer.jpg';
import './Sidebar.css';

function SidebarTech() {
    const navigate = useNavigate();
    const location = useLocation();

    // DRY: Masukkan komponen ikon langsung ke dalam array
    const menuItems = [
        { label: 'Dashboard', icon: <MdDashboard />, url: '/dashboard-tech' },
        {
            label: 'Data Service',
            icon: <MdConstruction />,
            url: '/dtservice-tech',
            activePaths: ['/dtservice-tech', '/detail-servtech', '/detail-mainttech'],
        },
        { label: 'Catatan Teknisi', icon: <MdDescription />, url: '/catatan-tech' },
        { label: 'Ulasan', icon: <MdRateReview />, url: '/ulasan-teknisi' },
    ];

    const handleLogout = async () => {
        try {
            await axiosInstance.post(API_ENDPOINTS.TEKNISI.LOGOUT);
        } catch (err) {
            // Jika request gagal, tetap lanjutkan proses logout
            console.error('Logout request failed:', err);
        }
        localStorage.removeItem('teknisi_token');
        localStorage.removeItem('teknisi_user');
        navigate('/login-tech');
    };

    return (
        <aside className="sidebar-teknisi">
            <header className="header-sidebar-teknisi">
                <div className="img-text-teknisi">
                    <span className="image">
                        <img src={logo} alt="logo" />
                    </span>
                    <div className="text header-text-teknisi">
                        <span className="nmtoko">MS KOMPUTER</span>
                        <span className="jabatan">Technician Command Center</span>
                    </div>
                </div>
            </header>

            <div className="menu-bar-teknisi">
                <div className="menu-teknisi">
                    <ul className="nav-list-teknisi">
                        {menuItems.map((item, index) => (
                            <li className="nav-link-teknisi" key={index}>
                                {/* NavLink otomatis memberikan class 'active' jika URL sesuai */}
                                <NavLink
                                    to={item.url}
                                    className={({ isActive }) => {
                                        const isRelatedActive = item.activePaths?.some((path) => location.pathname.startsWith(path));
                                        return isActive || isRelatedActive ? 'active' : '';
                                    }}
                                >
                                    <span className="nav-icon-teknisi">
                                        {item.icon}
                                    </span>
                                    <span className="nav-label-teknisi">{item.label}</span>
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="bottom-content-teknisi">
                    <li className="danger-link-teknisi">
                        {/* Logout biasanya tombol, bukan link */}
                        <button onClick={handleLogout} className="logout-link-teknisi">
                            <span className="nav-icon-teknisi"><MdLogout /></span>
                            <span className="nav-label-teknisi">Logout</span>
                        </button>
                    </li>
                </div>
            </div>
        </aside>
    );
}

export default SidebarTech;
