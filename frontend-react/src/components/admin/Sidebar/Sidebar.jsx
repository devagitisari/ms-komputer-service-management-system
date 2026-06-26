import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
    MdDashboard,
    MdConstruction,
    MdGroup,
    MdBuild,
    MdQrCodeScanner,
    MdAssignment,
    MdRateReview,
    MdMenuBook,
    MdLogout
} from "react-icons/md";
import axiosInstance from '../../../utils/axios';
import { API_ENDPOINTS } from '../../../config/api';
import logo from '../../../assets/logo-MSKomputer.jpg';
import './Sidebar.css';

function Sidebar() {
    const navigate = useNavigate();
    const location = useLocation();

    const menuItems = [
        { label: 'Dashboard', icon: <MdDashboard />, url: '/dashboard-admin' },
        {
            label: 'Data Service',
            icon: <MdConstruction />,
            url: '/data-perbaikan',
            activePaths: ['/data-perbaikan', '/admin/detail-perbaikan', '/detail-maintenanceadm'],
        },
        { label: 'Data Pelanggan', icon: <MdGroup />, url: '/data-pelanggan' },
        { label: 'Data Teknisi', icon: <MdBuild />, url: '/data-teknisi' },
        { label: 'QR Scan', icon: <MdQrCodeScanner />, url: '/admin/scanner' },
        { label: 'Catatan Teknisi', icon: <MdMenuBook />, url: '/catatan-teknisi'},
        { label: 'Laporan', icon: <MdAssignment />, url: '/laporan-adm' },
        { label: 'Ulasan', icon: <MdRateReview />, url: '/admin/ulasan' },
    ];

    const handleLogout = async () => {
        try {
            await axiosInstance.post(API_ENDPOINTS.ADMIN.LOGOUT);
        } catch (err) {
            console.error('Logout request failed:', err);
        }
        localStorage.removeItem('admin_token');
        localStorage.removeItem('admin_user');
        navigate('/login-admin');
    };

    return (
        <aside className="sidebar-admin">
            <header className="header-sidebar-admin">
                <div className="img-text-admin">
                    <span className="image-admin">
                        <img src={logo} alt="logo" />
                    </span>
                    <div className="text header-text-admin">
                        <span className="nmtoko-admin">MS KOMPUTER</span>
                        <span className="jabatan-admin">Admin Command Center</span>
                    </div>
                </div>
            </header>

            <div className="menu-bar-admin">
                <div className="menu-admin">
                    <ul className="nav-list-admin">
                        {menuItems.map((item, index) => (
                            <li className="nav-link-admin" key={index}>
                                <NavLink
                                    to={item.url}
                                    className={({ isActive }) => {
                                        const isRelatedActive = item.activePaths?.some((path) => location.pathname.startsWith(path));
                                        return isActive || isRelatedActive ? 'active' : '';
                                    }}
                                >
                                    <span className="nav-icon-admin">
                                        {item.icon}
                                    </span>
                                    <span className="nav-label-admin">{item.label}</span>
                                </NavLink>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="bottom-content-admin">
                    <li className="danger-link-admin">
                        <button onClick={handleLogout} className="logout-link-admin">
                            <span className="nav-icon-admin"><MdLogout /></span>
                            <span className="nav-label-admin">Logout</span>
                        </button>
                    </li>
                </div>
            </div>
        </aside>
    );
}

export default Sidebar;
