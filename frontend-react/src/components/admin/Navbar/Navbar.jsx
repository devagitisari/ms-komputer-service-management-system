import { useNavigate } from "react-router-dom";
import {
    MdNotifications,
    MdHelpOutline,
    MdSettings
} from "react-icons/md";
import GlobalSearch from '../GlobalSearch/GlobalSearch';
import logo from '../../../assets/logo-MSKomputer.jpg';
import './Navbar.css';

function HeaderTopnavbar() {
    const navigate = useNavigate();
    const adminName = JSON.parse(localStorage.getItem('admin_user'))?.nm_admin || 'Admin';
    const adminEmail = JSON.parse(localStorage.getItem('admin_user'))?.email_admin || 'admin@example.com';

    return (
        <nav className="header-topnavbar-admin">
            <div className="search-wrapper-admin">
                <GlobalSearch />
            </div>

            <div className="navbar-actions-admin">
                <div className="action-icons-admin">
                    <div className="icon-badge-wrapper-admin">
                        <MdNotifications className="nav-icon-md-admin" />
                        <span className="notification-dot-admin"></span>
                    </div>
                    <MdHelpOutline className="nav-icon-md-admin" />
                    <button className="nav-icon-md-admin" onClick={() => navigate(`/profile-admin`)}>
                        <MdSettings />
                    </button>
                </div>

                <div className="vertical-divider-admin"></div>

                <div className="profile-details-admin">
                    <div className="user-info-admin">
                        <span className="user-name-admin">{adminName}</span>
                        <span className="user-email-admin">{adminEmail}</span>
                    </div>
                    <div className="profile-img-container-admin">
                        <img src={logo} alt="Admin" className="profile-img-admin" />
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default HeaderTopnavbar;
