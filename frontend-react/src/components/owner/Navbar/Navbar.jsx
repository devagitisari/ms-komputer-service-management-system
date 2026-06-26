import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
    MdNotifications,
    MdHelpOutline,
    MdSettings
} from "react-icons/md";
import GlobalSearch from '../GlobalSearch/GlobalSearch';
import logoPlaceholder from '../../../assets/logo-MSKomputer.jpg';
import './Navbar.css';

function OwnerNavbar() {
    const navigate = useNavigate();

    const getOwnerData = () => {
        try {
            return JSON.parse(localStorage.getItem('owner_data')) || {};
        } catch {
            return {};
        }
    };

    const [ownerInfo, setOwnerInfo] = useState(getOwnerData);

    // Sinkronisasi saat localStorage berubah (dari tab lain atau custom event)
    useEffect(() => {
        const handleStorageChange = () => {
            setOwnerInfo(getOwnerData());
        };

        // Event standar browser (antar tab)
        window.addEventListener('storage', handleStorageChange);
        // Custom event untuk update dalam tab yang sama
        window.addEventListener('owner_profile_updated', handleStorageChange);

        return () => {
            window.removeEventListener('storage', handleStorageChange);
            window.removeEventListener('owner_profile_updated', handleStorageChange);
        };
    }, []);

    const ownerName = ownerInfo.nm_owner || 'Owner';
    const ownerEmail = ownerInfo.email_owner || 'owner@example.com';
    const ownerAvatar = ownerInfo.profile_picture || logoPlaceholder;

    return (
        <nav className="header-topnavbar-owner">
            <div className="search-wrapper-owner">
                <GlobalSearch />
            </div>

            <div className="navbar-actions-owner">
                <div className="action-icons-owner">
                    <div className="icon-badge-wrapper-owner">
                        <MdNotifications className="nav-icon-md-owner" />
                        <span className="notification-dot-owner"></span>
                    </div>
                    <MdHelpOutline className="nav-icon-md-owner" />
                    <button className="nav-icon-md-owner" onClick={() => navigate('/owner/profile-owner')}>
                        <MdSettings />
                    </button>
                </div>

                <div className="vertical-divider-owner"></div>

                <div className="profile-details-owner">
                    <div className="user-info-owner">
                        <span className="user-name-owner">{ownerName}</span>
                        <span className="user-email-owner">{ownerEmail}</span>
                    </div>
                    <div className="profile-img-container-owner">
                        <img src={ownerAvatar} alt="Owner" className="profile-img-owner" />
                    </div>
                </div>
            </div>
        </nav>
    );
}

export default OwnerNavbar;
