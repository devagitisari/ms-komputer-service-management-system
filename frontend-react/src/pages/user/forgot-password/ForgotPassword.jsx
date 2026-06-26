import { useState } from "react";
import { Link } from "react-router-dom";
import "./ForgotPassword.css";
import UserLayout from "../../../layouts/UserLayout";
import axiosInstance from "../../../utils/axios";
import { API_ENDPOINTS } from "../../../config/api";
import { notifyInfo } from "../../../utils/notification";

export const ForgotPassword = () => {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        console.log('Sending forgot password request...');
        console.log('Email:', email);
        console.log('API Endpoint:', API_ENDPOINTS.FORGOT_PASSWORD);

        try {
            const res = await axiosInstance.post(API_ENDPOINTS.FORGOT_PASSWORD, {
                email_user: email,
            });

            console.log('Success response:', res.data);

            // Jika ada reset_url di response (development mode), tampilkan
            if (res.data.reset_url) {
                notifyInfo(res.data.reset_url, 'Link Reset Password');
            }

            setSuccess(true);
        } catch (err) {
            console.error('Error response:', err.response);
            console.error('Error message:', err.response?.data?.message);
            console.error('Full error:', err);

            setError(
                err.response?.data?.message || "Gagal mengirim email reset password"
            );
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <UserLayout>
                <div className="forgot-password">
                    <div className="main">
                        <div className="hero-section">
                            <h1 className="text-wrapper-2">Email Terkirim</h1>
                            <p className="p">
                                Kami telah mengirimkan link reset password ke email Anda.
                                Silakan cek inbox atau folder spam Anda.
                            </p>
                        </div>

                        <div className="back-to-login">
                            <Link to="/login-akun" className="back-link">
                                Kembali ke Login
                            </Link>
                        </div>
                    </div>
                </div>
            </UserLayout>
        );
    }

    return (
        <UserLayout>
            <div className="forgot-password">
                <div className="main">
                    {/* Hero */}
                    <div className="hero-section">
                        <h1 className="text-wrapper-2">Lupa Kata Sandi?</h1>
                        <p className="p">
                            Masukkan email Anda dan kami akan mengirimkan link untuk reset
                            password.
                        </p>
                    </div>

                    {/* Form */}
                    <form className="interactive-form" onSubmit={handleSubmit}>
                        <div className="form">
                            {error && (
                                <p style={{ color: "#e53e3e", fontSize: 13, margin: 0 }}>
                                    {error}
                                </p>
                            )}

                            {/* Email */}
                            <div className="field">
                                <label className="text-wrapper-3">Email</label>
                                <div className="input">
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="budi@example.com"
                                        className="container-5"
                                        required
                                    />
                                </div>
                            </div>

                            {/* Button */}
                            <button type="submit" className="button" disabled={loading}>
                                <div className="button-shadow" />
                                <span className="text-wrapper-5">
                                    {loading ? "Mengirim email... (mohon tunggu)" : "Kirim Link Reset"}
                                </span>
                            </button>

                            {loading && (
                                <p style={{
                                    color: "#718096",
                                    fontSize: 13,
                                    textAlign: "center",
                                    margin: "10px 0 0 0"
                                }}>
                                    Proses pengiriman email membutuhkan waktu 5-15 detik...
                                </p>
                            )}
                        </div>
                    </form>

                    {/* Link kembali */}
                    <p className="daftar-link">
                        Ingat password Anda? <Link to="/login-akun">Login.</Link>
                    </p>
                </div>
            </div>
        </UserLayout>
    );
};
