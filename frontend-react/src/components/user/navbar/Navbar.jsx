import { useEffect, useState } from "react";
import "./Navbar.css";
import logo from "../../../assets/logo_MS.jpeg";
import { useNavigate, useLocation } from "react-router-dom";

export const Wireframe = ({ className }) => {
    const [open, setOpen] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    const menuItems = [
        { label: "Beranda", path: "/home", requireAuth: false },
        { label: "Pengajuan Layanan", path: "/form-pengajuan", requireAuth: true },
        { label: "Cek Status", path: "/cek-status", requireAuth: true },
        { label: "Riwayat", path: "/riwayat", requireAuth: true },
        { label: "Pengaturan Akun", path: "/profile", requireAuth: true }
    ];

    const isLoggedIn = () => {
        return !!localStorage.getItem("token");
    };

    useEffect(() => {
        document.body.style.overflow = open ? "hidden" : "";

        return () => {
            document.body.style.overflow = "";
        };
    }, [open]);

    const handleMenuClick = (path, requireAuth) => {
        // Jika menu butuh auth tapi user belum login, redirect ke login
        if (requireAuth && !isLoggedIn()) {
            navigate("/login-akun");
            setOpen(false);
            return;
        }

        navigate(path);
        setOpen(false);
    };

    return (
        <div className={`wireframe ${className}`}>

            {/* Overlay */}
            <div
                className={`overlay ${open ? "show" : ""}`}
                onClick={() => setOpen(false)}
            />

            {/* Navbar */}
            <div className="frame">
                <div className="brand">
                    <img src={logo} alt="logo" className="logo" />
                    <span className="text-wrapper">MS Computer</span>
                </div>

                <div
                    className="quill-hamburger"
                    onClick={() => setOpen(!open)}
                >
                    ☰
                </div>
            </div>

            {/* Menu */}
            <div className={`menu-full ${open ? "open" : ""}`}>
                {menuItems.map((item, index) => (
                    <p
                        key={index}
                        className={location.pathname === item.path ? "active" : ""}
                        onClick={() => handleMenuClick(item.path, item.requireAuth)}
                    >
                        {item.label}
                    </p>
                ))}
            </div>

        </div>
    );
};
