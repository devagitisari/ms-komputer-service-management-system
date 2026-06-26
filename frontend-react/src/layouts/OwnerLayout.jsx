import React from 'react';
import { Outlet } from 'react-router-dom';
import OwnerSidebar from '../components/owner/Sidebar/Sidebar';
import OwnerNavbar from '../components/owner/Navbar/Navbar';
import ProtectedRoute from '../components/common/ProtectedRoute/ProtectedRoute';
import './OwnerLayout.css';

const OwnerLayout = () => {
    return (
        <ProtectedRoute type="owner">
            <div className="owner-layout">
                <OwnerSidebar />

                <div className="main-area">
                    <div className="navbar-container">
                        <OwnerNavbar />
                    </div>

                    <main className="content-page">
                        <Outlet />
                    </main>
                </div>
            </div>
        </ProtectedRoute>
    );
};

export default OwnerLayout;