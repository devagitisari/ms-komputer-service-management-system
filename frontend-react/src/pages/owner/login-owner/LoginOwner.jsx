import React, { useState } from 'react';
import { useNavigate } from "react-router-dom";
import { MdVisibility, MdVisibilityOff } from "react-icons/md";
import axiosInstance from "../../../utils/axios";
import { API_ENDPOINTS } from "../../../config/api";
import bgLogin from '../../../assets/bg-loginAdm2.jpg';
import logoWhite from '../../../assets/white-logoMSKom.png';
import './LoginOwner.css';

const LoginOwner = () => {
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');
    const [loading, setLoading] = useState(false);

    const [formOwner, setForm] = useState({
        email_owner: "",
        pw_owner: "",
    });

    const togglePassword = () => {
        setShowPassword(!showPassword);
    };

    const handleChange = (e) => {
        setErrorMsg("");
        setForm({ ...formOwner, [e.target.name]: e.target.value });
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await axiosInstance.post(API_ENDPOINTS.OWNER.LOGIN, formOwner);

            localStorage.setItem("owner_token", res.data.token);
            localStorage.setItem("owner_data", JSON.stringify(res.data.owner));

            navigate('/dashboard-owner');
        } catch (err) {
            if (err.response && err.response.status === 401) {
                setErrorMsg('Email atau Password salah. Silakan coba lagi.');
            } else if (err.response && err.response.status === 404) {
                setErrorMsg('Data tidak tersedia di sistem.');
            } else {
                setErrorMsg('Terjadi kesalahan pada server. Coba lagi nanti.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container-owner">
            <div className="login-left-owner">
                <div className="form-box-owner">
                    <h1>Selamat Datang</h1>
                    <p>Masukkan Email dan Password Anda untuk mengakses akun</p>

                    {errorMsg && (
                        <div style={{ color: 'white', backgroundColor: '#e74c3c', padding: '10px', borderRadius: '5px', marginBottom: '15px', fontSize: '14px' }}>
                            {errorMsg}
                        </div>
                    )}

                    <form onSubmit={handleLogin}>
                        <div className="input-group-loginowner">
                            <label>Email Owner</label>
                            <input
                                type="email"
                                name="email_owner"
                                placeholder="Masukkan Email Owner"
                                value={formOwner.email_owner}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="input-group-loginowner">
                            <label>Password</label>
                            <div className="password-wrapper-loginowner">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="pw_owner"
                                    placeholder="Masukkan Password"
                                    value={formOwner.pw_owner}
                                    onChange={handleChange}
                                    required
                                />
                                <span className="eye-icon-owner" onClick={togglePassword}>
                                    {showPassword ? <MdVisibility /> : <MdVisibilityOff />}
                                </span>
                            </div>
                        </div>

                        <div className="extra-options-loginowner">
                            <label className="checkboxnya"><input type="checkbox" /> Ingat Saya</label>
                            <a href="#">Lupa Password?</a>
                        </div>

                        <button
                            type="submit"
                            className="login-btn-owner"
                            disabled={loading}
                        >
                            {loading ? "Sedang Memproses..." : "Login"}
                        </button>
                    </form>
                </div>
            </div>

            <div className="login-right-owner">
                <div className="overlay-gradient-owner"></div>
                <img src={bgLogin} alt="Background" className="bg-img-owner" />
                <img src={logoWhite} alt="Logo MS Komputer" className="logo-overlay-owner" />
            </div>
        </div>
    );
};

export default LoginOwner;
