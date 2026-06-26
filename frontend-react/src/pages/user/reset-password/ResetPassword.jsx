import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { FiEye, FiEyeOff } from "react-icons/fi";
import "./ResetPassword.css";
import UserLayout from "../../../layouts/UserLayout";
import axiosInstance from "../../../utils/axios";
import { API_ENDPOINTS } from "../../../config/api";

export const ResetPassword = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const token = searchParams.get("token");
    const email = searchParams.get("email");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [form, setForm] = useState({
        password: "",
        password_confirmation: "",
    });

    const handleChange = (e) => {
        setError("");
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (form.password !== form.password_confirmation) {
            setError("Password dan konfirmasi password tidak cocok");
            return;
        }

        if (form.password.length < 6) {
            setError("Password minimal 6 karakter");
            return;
        }

        setLoading(true);

        try {
            await axiosInstance.post(API_ENDPOINTS.RESET_PASSWORD, {
                email_user: email,
                token: token,
                pw_user: form.password,
                pw_user_confirmation: form.password_confirmation,
            });

            navigate("/login-akun");
        } catch (err) {
            setError(
                err.response?.data?.message || "Gagal reset password. Token mungkin sudah kadaluarsa."
            );
        } finally {
            setLoading(false);
        }
    };

    if (!token || !email) {
        return (
            <UserLayout>
                <div className="reset-password">
                    <div className="main">
                        <div className="hero-section">
                            <h1 className="text-wrapper-2">Link Tidak Valid</h1>
                            <p className="p">
                                Link reset password tidak valid atau sudah kadaluarsa.
                            </p>
                        </div>

                        <div className="back-to-login">
                            <Link to="/forgot-password" className="back-link">
                                Kirim Ulang Link Reset
                            </Link>
                        </div>
                    </div>
                </div>
            </UserLayout>
        );
    }

    return (
        <UserLayout>
            <div className="reset-password">
                <div className="main">
                    {/* Hero */}
                    <div className="hero-section">
                        <h1 className="text-wrapper-2">Reset Kata Sandi</h1>
                        <p className="p">Masukkan password baru Anda.</p>
                    </div>

                    {/* Form */}
                    <form className="interactive-form" onSubmit={handleSubmit}>
                        <div className="form">
                            {error && (
                                <p style={{ color: "#e53e3e", fontSize: 13, margin: 0 }}>
                                    {error}
                                </p>
                            )}

                            {/* Password Baru */}
                            <div className="field">
                                <label className="text-wrapper-3">Password Baru</label>
                                <div className="input">
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        name="password"
                                        value={form.password}
                                        onChange={handleChange}
                                        placeholder="Masukkan password baru"
                                        className="container-5"
                                        required
                                    />
                                    <span
                                        className="eye-toggle"
                                        onClick={() => setShowPassword(!showPassword)}
                                    >
                                        {showPassword ? <FiEye /> : <FiEyeOff />}
                                    </span>
                                </div>
                            </div>

                            {/* Konfirmasi Password */}
                            <div className="field">
                                <label className="text-wrapper-3">Konfirmasi Password</label>
                                <div className="input">
                                    <input
                                        type={showConfirmPassword ? "text" : "password"}
                                        name="password_confirmation"
                                        value={form.password_confirmation}
                                        onChange={handleChange}
                                        placeholder="Masukkan ulang password baru"
                                        className="container-5"
                                        required
                                    />
                                    <span
                                        className="eye-toggle"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    >
                                        {showConfirmPassword ? <FiEye /> : <FiEyeOff />}
                                    </span>
                                </div>
                            </div>

                            {/* Button */}
                            <button type="submit" className="button" disabled={loading}>
                                <div className="button-shadow" />
                                <span className="text-wrapper-5">
                                    {loading ? "Memproses..." : "Reset Password"}
                                </span>
                            </button>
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
