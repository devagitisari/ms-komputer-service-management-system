import React, { useState, useEffect } from 'react';
import { useNavigate } from "react-router-dom";
import {
    MdNotifications,
    MdHelpOutline,
    MdSettings
} from "react-icons/md";
import GlobalSearch from '../GlobalSearch/GlobalSearch';
import logo from '../../../assets/logo-MSKomputer.jpg';
import './Navbar.css';

function HeaderTopnavbarTech() {
    const navigate = useNavigate();

    const readTeknisiUser = () => {
        const raw = localStorage.getItem('teknisi_user');
        return raw ? JSON.parse(raw) : null;
    };

    const [teknisiUser, setTeknisiUser] = useState(readTeknisiUser);

    useEffect(() => {
        const handleUpdate = () => setTeknisiUser(readTeknisiUser());

        window.addEventListener('teknisi_user_updated', handleUpdate);
        window.addEventListener('storage', handleUpdate);

        return () => {
            window.removeEventListener('teknisi_user_updated', handleUpdate);
            window.removeEventListener('storage', handleUpdate);
        };
    }, []);

    const teknisiName = teknisiUser?.nm_teknisi || 'Teknisi';
    const teknisiEmail = teknisiUser?.email_teknisi || 'teknisi@example.com';
    const profilePicture = teknisiUser?.profile_picture || null;

    return (
        <nav className="header-topnavbar-teknisi">
            <div className="search-wrapper-teknisi">
                <GlobalSearch />
            </div>

            <div className="navbar-actions-teknisi">
                <div className="action-icons-teknisi">
                    <div className="icon-badge-wrapper-teknisi">
                        <MdNotifications className="nav-icon-md-teknisi" />
                        <span className="notification-dot"></span>
                    </div>
                    <MdHelpOutline className="nav-icon-md-teknisi" />
                    <button className="nav-icon-md-teknisi" onClick={() => navigate(`/teknisi-profile`)}>
                        <MdSettings />
                    </button>
                </div>

                <div className="vertical-divider-teknisi"></div>

                <div className="profile-details-teknisi">
                    <div className="user-info-teknisi">
                        <span className="user-name-teknisi">{teknisiName}</span>
                        <span className="user-email-teknisi">{teknisiEmail}</span>
                    </div>
                    <div className="profile-img-container-teknisi">
                        <img
                            src={profilePicture || logo}
                            alt="Teknisi"
                            className="profile-img-teknisi"
                        />
                    </div>
                </div>

            </div>
        </nav>
    );
};

export default HeaderTopnavbarTech;