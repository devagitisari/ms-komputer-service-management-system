import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaEye, FaEyeSlash, FaLock } from "react-icons/fa";

import axiosInstance from "../../../utils/axios";
import { API_ENDPOINTS } from "../../../config/api";
import { Loading } from "../../../components/common/Loading/Loading";
import "./UbahKataSandi.css";

export const UbahKataSandi = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [loadingProfile, setLoadingProfile] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);
    const [hasPassword, setHasPassword] = useState(true); // Default true
    const [showPasswords, setShowPasswords] = useState({
        old: false,
        new: false,
        confirm: false
    });

    const [formData, setFormData] = useState({
        old_password: '',
        new_password: '',
        new_password_confirmation: ''
    });

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await axiosInstance.get(API_ENDPOINTS.PROFILE);
            setHasPassword(response.data.has_password);
        } catch (err) {
            console.error("Gagal memuat profile:", err);
        } finally {
            setLoadingProfile(false);
        }
    };

    const handleChange = (e) => {
        setError("");
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const togglePassword = (field) => {
        setShowPasswords({ ...showPasswords, [field]: !showPasswords[field] });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        // Validation
        if (formData.new_password.length < 6) {
            setError("Password baru minimal 6 karakter");
            setLoading(false);
            return;
        }

        if (formData.new_password !== formData.new_password_confirmation) {
            setError("Konfirmasi password tidak cocok");
            setLoading(false);
            return;
        }

        try {
            const payload = hasPassword
                ? formData // Include old_password if user has password
                : { // Only new password if user doesn't have password
                    new_password: formData.new_password,
                    new_password_confirmation: formData.new_password_confirmation
                };

            await axiosInstance.put(API_ENDPOINTS.CHANGE_PASSWORD, payload);
            setSuccess(true);
            setTimeout(() => {
                navigate("/profile");
            }, 2000);
        } catch (err) {
            const message = err.response?.data?.message || "Gagal mengubah password";
            setError(message);
        } finally {
            setLoading(false);
        }
    };

    if (loadingProfile) {
        return (
            <>
                <Loading message="Memuat informasi..." />
            </>
        );
    }

    if (success) {
        return (
            <>
                <div className="change-password-page">
                    <div className="success-message">
                        <div className="success-icon">✓</div>
                        <h2>{hasPassword ? 'Password Berhasil Diubah!' : 'Password Berhasil Dibuat!'}</h2>
                        <p>Anda akan diarahkan ke halaman profile...</p>
                    </div>
                </div>
            </>
        );
    }

    return (
        <>
            <div className="change-password-page">

                {/* INFO */}
                <div className="cp-info">
                    <FaLock className="info-icon" />
                    <p>
                        {hasPassword
                            ? 'Pastikan password baru Anda kuat dan mudah diingat. Minimal 6 karakter.'
                            : 'Anda login menggunakan Google. Buat password untuk dapat login dengan email dan password.'
                        }
                    </p>
                </div>

                {/* FORM */}
                <form className="cp-form" onSubmit={handleSubmit}>

                    {error && (
                        <div className="error-message" style={{ marginBottom: '20px', padding: '12px', backgroundColor: '#fee', color: '#e53e3e', borderRadius: '8px' }}>
                            {error}
                        </div>
                    )}

                    {/* Password Lama - Only show if user has password */}
                    {hasPassword && (
                        <div className="form-group">
                            <label>Password Lama</label>
                            <div className="password-input">
                                <input
                                    type={showPasswords.old ? "text" : "password"}
                                    name="old_password"
                                    value={formData.old_password}
                                    onChange={handleChange}
                                    placeholder="Masukkan password lama"
                                    required
                                />
                                <button
                                    type="button"
                                    className="toggle-password"
                                    onClick={() => togglePassword('old')}
                                >
                                    {showPasswords.old ? <FaEye /> : <FaEyeSlash />}
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Password Baru */}
                    <div className="form-group">
                        <label>{hasPassword ? 'Password Baru' : 'Password'}</label>
                        <div className="password-input">
                            <input
                                type={showPasswords.new ? "text" : "password"}
                                name="new_password"
                                value={formData.new_password}
                                onChange={handleChange}
                                placeholder="Minimal 6 karakter"
                                required
                                minLength={6}
                            />
                            <button
                                type="button"
                                className="toggle-password"
                                onClick={() => togglePassword('new')}
                            >
                                {showPasswords.new ? <FaEye /> : <FaEyeSlash />}
                            </button>
                        </div>
                    </div>

                    {/* Konfirmasi Password */}
                    <div className="form-group">
                        <label>Konfirmasi Password {hasPassword ? 'Baru' : ''}</label>
                        <div className="password-input">
                            <input
                                type={showPasswords.confirm ? "text" : "password"}
                                name="new_password_confirmation"
                                value={formData.new_password_confirmation}
                                onChange={handleChange}
                                placeholder={hasPassword ? "Ulangi password baru" : "Ulangi password"}
                                required
                            />
                            <button
                                type="button"
                                className="toggle-password"
                                onClick={() => togglePassword('confirm')}
                            >
                                {showPasswords.confirm ? <FaEye /> : <FaEyeSlash />}
                            </button>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        className="submit-btn"
                        disabled={loading}
                    >
                        {loading ? "Menyimpan..." : hasPassword ? "Ubah Password" : "Buat Password"}
                    </button>

                    <button
                        type="button"
                        className="cancel-btn"
                        onClick={() => navigate("/profile")}
                    >
                        Batal
                    </button>
                </form>

            </div>
        </>
    );
};
