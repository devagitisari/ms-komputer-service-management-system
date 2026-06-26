import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import SidebarTech from '../components/technician/Sidebar/Sidebar';
import HeaderTopnavbarTech from '../components/technician/Navbar/Navbar';
import ProtectedRoute from '../components/common/ProtectedRoute/ProtectedRoute';
import './TechnicianLayout.css';

const TechLayout = () => {
    return (
        <ProtectedRoute type="technician">
            <div className="tech-layout">
                <SidebarTech />

                <div className="main-area-teknisi">
                    <div className="navbar-container-teknisi">
                        <HeaderTopnavbarTech />
                    </div>

                    <main className="content-page-teknisi">
                        <Outlet />
                    </main>
                </div>
            </div>
        </ProtectedRoute>
    );
};

export default TechLayout;