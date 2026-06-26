import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/admin/Sidebar/Sidebar';
import HeaderTopnavbar from '../components/admin/Navbar/Navbar';
import ProtectedRoute from '../components/common/ProtectedRoute/ProtectedRoute';
import './AdminLayout.css';

const AdminLayout = () => {
    return (
        <ProtectedRoute type="admin">
            <div className="admin-layout">
                <Sidebar />

                <div className="main-area-admin">
                    <div className="navbar-container-admin">
                        <HeaderTopnavbar />
                    </div>

                    <main className="content-page-admin">
                        <Outlet />
                    </main>
                </div>
            </div>
        </ProtectedRoute>
    );
};

export default AdminLayout;