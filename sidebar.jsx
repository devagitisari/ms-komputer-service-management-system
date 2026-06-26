import React from 'react';
import { NavLink, useNavigate } from "react-router-dom";

// Import ikon sebagai komponen
import { 
    MdDashboard, 
    MdConstruction, 
    MdGroup, 
    MdQrCodeScanner, 
    MdAssignment, 
    MdDescription,
    MdRateReview, // ✅ ICON ULASAN
    MdLogout 
} from "react-icons/md";

import logo from '../../assets/logo-MSKomputer.jpg'; 
import './sidebar.css';

function Sidebar() {
    const navigate = useNavigate();

    // DRY: Masukkan komponen ikon langsung ke dalam array
    const menuItems = [
        { label: 'Dashboard', icon: <MdDashboard />, url: '/dashboard-admin' },
        { label: 'Data Service', icon: <MdConstruction />, url: '/data-perbaikan' },
        { label: 'Data Pelanggan', icon: <MdGroup />, url: '/data-pelanggan' },
        { label: 'QR Scanner', icon: <MdQrCodeScanner />, url: '/admin/scanner' },
        { label: 'Laporan', icon: <MdAssignment />, url: '/laporan-adm' },

        // ✅ MENU BARU ULASAN
        { label: 'Ulasan', icon: <MdRateReview />, url: '/admin/ulasan' },

        { label: 'Catatan Teknisi', icon: <MdDescription />, url: '/admin/catatan' },
    ];

    const handleLogout = () => {
        // Logika logout kamu (hapus token/session)
        console.log("Logging out...");
        navigate('/');
    };

    return (
        <aside className="sidebar">
            <header>
                <div className="img-text">
                    <span className="image">
                        <img src={logo} alt="logo" />
                    </span>

                    <div className="text header-text">
                        <span className="nmtoko">MS KOMPUTER</span>
                        <span className="jabatan">Admin Command Center</span>
                    </div>
                </div>
            </header>

            <div className="menu-bar">
                <div className="menu">

                    <ul className="nav-list">
                        {menuItems.map((item, index) => (
                            <li className="nav-link" key={index}>

                                {/* NavLink otomatis memberikan class 'active' jika URL sesuai */}
                                <NavLink 
                                    to={item.url} 
                                    className={({ isActive }) => isActive ? 'active' : ''}
                                >
                                    <span className="nav-icon">
                                        {item.icon}
                                    </span>

                                    <span className="nav-label">
                                        {item.label}
                                    </span>
                                </NavLink>

                            </li>
                        ))}
                    </ul>

                </div>

                <div className="bottom-content">

                    <li className="danger-link">

                        {/* Logout biasanya tombol, bukan link */}
                        <button onClick={handleLogout} className="logout-link">

                            <span className="nav-icon">
                                <MdLogout />
                            </span>

                            <span className="nav-label">
                                Logout
                            </span>

                        </button>

                    </li>

                </div>
            </div>
        </aside>
    );
}

export default Sidebar;