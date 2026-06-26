import React, { useState } from 'react';
import { useNavigate } from "react-router-dom";
import { MdVisibility, MdVisibilityOff } from "react-icons/md";
import axiosInstance from "../../../utils/axios"; // Import axios buatanmu
import { API_ENDPOINTS } from "../../../config/api"; // Import endpoint
import bgLogin from '../../../assets/bg-loginAdm2.jpg';
import logoWhite from '../../../assets/white-logoMSKom.png';
import './login-tech.css';

export function LoginTech() {
    const navigate = useNavigate();
    const [showPassword, setShowPassword] = useState(false);

    // 1. State untuk input dan error
    const [errorMsg, setErrorMsg] = useState('');
    const [loading, setLoading] = useState(false);

    const togglePassword = () => {
        setShowPassword(!showPassword);
    };

    const [formTeknisi, setForm] = useState({
        email_teknisi: "",
        pw_teknisi: "",
    });

    const handleChange = (e) => {
        setErrorMsg("");
        setForm({ ...formTeknisi, [e.target.name]: e.target.value });
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await axiosInstance.post(API_ENDPOINTS.TEKNISI.LOGIN, formTeknisi);

            localStorage.setItem("teknisi_token", res.data.token);
            localStorage.setItem("teknisi_user", JSON.stringify(res.data.technician));


            navigate('/dashboard-tech');
        } catch (err) {
            // 3. Munculkan peringatan jika data tidak ada atau salah
            if (err.response && err.response.status === 401) {
                setErrorMsg('Email Teknisi atau Password salah. Silakan coba lagi.');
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
        <div className="login-container-admin">
            <div className="login-left-admin">
                <div className="form-box-admin">
                    <h1>Selamat Datang</h1>
                    <p>Masukkan Email dan Password Anda untuk mengakses akun</p>

                    {/* 4. Tampilkan Pesan Error di sini */}
                    {errorMsg && (
                        <div style={{ color: 'white', backgroundColor: '#e74c3c', padding: '10px', borderRadius: '5px', marginBottom: '15px', fontSize: '14px' }}>
                            {errorMsg}
                        </div>
                    )}

                    <form onSubmit={handleLogin}>
                        <div className="input-group-loginadmin">
                            <label>Email Teknisi</label>
                            <input
                                type="email"
                                name="email_teknisi" // HARUS SAMA dengan key di state
                                placeholder="Masukkan Email Teknisi"
                                value={formTeknisi.email_teknisi} // AMBIL DARI STATE formTeknisi
                                onChange={handleChange} // PAKAI fungsi handleChange yang sudah dibuat
                                required
                            />
                        </div>

                        <div className="input-group-loginadmin">
                            <label>Password</label>
                            <div className="password-wrapper-loginadmin">
                                <input
                                    type={showPassword ? "text" : "password"}
                                    name="pw_teknisi" // HARUS SAMA dengan key di state
                                    placeholder="Masukkan Password"
                                    value={formTeknisi.pw_teknisi} // AMBIL DARI STATE formTeknisi
                                    onChange={handleChange} // PAKAI fungsi handleChange
                                    required
                                />
                                <span className="eye-icon" onClick={togglePassword}>
                                    {showPassword ? <MdVisibility /> : <MdVisibilityOff />}
                                </span>
                            </div>
                        </div>

                        <div className="extra-options-loginadmin">
                            <label className="checkboxnya"><input type="checkbox" /> Ingat Saya</label>
                            <a href="#">Lupa Password?</a>
                        </div>

                        <button
                            type="submit"
                            className="login-btn-admin"
                            disabled={loading}
                        >
                            {loading ? "Sedang Memproses..." : "Login"}
                        </button>
                    </form>
                </div>
            </div>

            <div className="login-right">
                <div className="overlay-gradient"></div>
                <img src={bgLogin} alt="Background" className="bg-img" />
                <img src={logoWhite} alt="Logo MS Komputer" className="logo-overlay" />
            </div>
        </div>
    );
}