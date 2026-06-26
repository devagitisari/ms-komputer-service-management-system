import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
    MdDashboard,
    MdBuild,
    MdHistory,
    MdBadge,
    MdPeople,
    MdBarChart,
    MdLogout,
    MdStarRate
} from "react-icons/md";
import axiosInstance from '../../../utils/axios';
import { API_ENDPOINTS } from '../../../config/api';
import logo from '../../../assets/logo-MSKomputer.jpg';
import './Sidebar.css';

function OwnerSidebar() {
    const navigate = useNavigate();
    const location = useLocation();

    const menuItems = [
        { label: 'Dashboard', icon: <MdDashboard />, url: '/dashboard-owner' },
        {
            label: 'Performa Teknisi',
            icon: <MdBuild />,
            url: '/owner/performa-teknisi',
            activePaths: ['/owner/performa-teknisi'],
        },
        {
            label: 'Data Karyawan',
            icon: <MdBadge />,
            url: '/owner/data-karyawan',
            activePaths: ['/owner/data-karyawan'],
        },
        {
            label: 'Manajemen Pelanggan',
            icon: <MdPeople />,
            url: '/owner/manajemen-pelanggan',
            activePaths: ['/owner/manajemen-pelanggan'],
        },
        {
            label: 'Laporan Keuangan',
            icon: <MdBarChart />,
            url: '/owner/laporan-keuangan',
            activePaths: ['/owner/laporan-keuangan'],
        },
        {
            label: 'Evaluasi Bisnis',
            icon: <MdStarRate />,
            url: '/owner/evaluasi-owner',
            activePaths: ['/owner/evaluasi-owner'],
        },
    ];

    const handleLogout = async () => {
        try {
            await axiosInstance.post(API_ENDPOINTS.OWNER.LOGOUT);
        } catch (err) {
            console.error('Logout request failed:', err);
        }
        localStorage.removeItem('owner_token');
        localStorage.removeItem('owner_data');
        navigate('/login-owner');
    };

    return (
        <aside className="sidebar-owner">
            <header className="header-sidebar-owner">
                <div className="img-text-owner">
                    <span className="image-owner">
                        <img src={logo} alt="logo" />
                    </span>
                    <div className="text header-text-owner">
                        <span className="nmtoko-owner">MS KOMPUTER</span>
                        <span className="jabatan-owner">Owner Command Center</span>
                    </div>
                </div>
            </header>

            <div className="menu-bar-owner">
                <div className="menu-owner">
                    <ul className="nav-list-owner">
                        {menuItems.map((item, index) => (
                            <li className="nav-link-owner" key={index}>
                                <NavLink
                                    to={item.url}
                                    className={({ isActive }) => {
                                        const isRelatedActive = item.activePaths?.some((path) =>
                                            location.pathname.startsWith(path)
                                        );
                                        return isActive || isRelatedActive ? 'active' : '';
                                    }}
                                >
                                    <span className="nav-icon-owner">
                                        {item.icon}
                                    </span>
                                    <span className="nav-label-owner">{item.label}</span>
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="bottom-content-owner">
                    <li className="danger-link-owner">
                        <button onClick={handleLogout} className="logout-link-owner">
                            <span className="nav-icon-owner"><MdLogout /></span>
                            <span className="nav-label-owner">Logout</span>
                        </button>
                    </li>
                </div>
            </div>
        </aside>
    );
}

export default OwnerSidebar;
