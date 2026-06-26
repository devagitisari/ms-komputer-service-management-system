import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import "./DaftarAkun.css";
import UserLayout from "../../../layouts/UserLayout";
import axiosInstance from "../../../utils/axios";
import { API_ENDPOINTS } from "../../../config/api";

export const DaftarAkun = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    nm_user: "",
    email_user: "",
    pw_user: "",
  });

  // 🔥 HANDLE LOGIN GOOGLE (AUTO LOGIN)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");

    if (token) {
      localStorage.setItem("token", token);

      // hapus ?token biar URL bersih
      window.history.replaceState({}, document.title, "/home");

      navigate("/home");
    }
  }, [navigate]);

  const handleChange = (e) => {
    setError("");
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await axiosInstance.post(API_ENDPOINTS.REGISTER, form);
      navigate("/login-akun");
    } catch (err) {
      console.error("Register error:", err);
      console.error("Response data:", err.response?.data);

      // Get detailed error message
      let msg = "Register gagal. Coba lagi.";

      if (err.response?.data?.message) {
        msg = err.response.data.message;
      } else if (err.response?.data?.errors) {
        // Laravel validation errors
        const errors = Object.values(err.response.data.errors).flat();
        msg = errors.join(", ");
      } else if (err.message) {
        msg = err.message;
      }

      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <UserLayout>
      <div className="daftar-akun">
        <div className="main">

          {/* Hero */}
          <div className="hero-section">
            <h1 className="text-wrapper-2">Daftar Akun</h1>
            <p className="p">Silakan daftar untuk membuat akun baru.</p>
          </div>

          {/* Form */}
          <form className="interactive-form" onSubmit={handleSubmit}>
            <div className="form">

              {/* Error */}
              {error && (
                <p style={{ color: "#e53e3e", fontSize: 13, margin: 0 }}>
                  {error}
                </p>
              )}

              {/* Nama */}
              <div className="field">
                <label className="text-wrapper-3">Nama Lengkap</label>
                <div className="input">
                  <input
                    type="text"
                    name="nm_user"
                    value={form.nm_user}
                    onChange={handleChange}
                    placeholder="Contoh: Budi Santoso"
                    className="container-5"
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div className="field">
                <label className="text-wrapper-3">Email</label>
                <div className="input">
                  <input
                    type="email"
                    name="email_user"
                    value={form.email_user}
                    onChange={handleChange}
                    placeholder="budi@example.com"
                    className="container-5"
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div className="field">
                <label className="text-wrapper-3">Kata Sandi</label>
                <div className="input">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="pw_user"
                    value={form.pw_user}
                    onChange={handleChange}
                    placeholder="Minimal 6 karakter"
                    className="container-5"
                    required
                    minLength={6}
                  />
                  <span
                    className="eye-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <FiEye /> : <FiEyeOff />}
                  </span>
                </div>
              </div>

              {/* Submit */}
              <button type="submit" className="button" disabled={loading}>
                <div className="button-shadow" />
                <span className="text-wrapper-5">
                  {loading ? "Mendaftar..." : "Daftar Akun"}
                </span>
              </button>

              {/* Google Login */}
              <button
                type="button"
                className="button-google"
                onClick={() => {
                  window.location.href = API_ENDPOINTS.GOOGLE_LOGIN;
                }}
              >
                <FcGoogle size={20} />
                <span className="google-text">Lanjutkan dengan Google</span>
              </button>

            </div>
          </form>

          {/* Link login */}
          <p className="login-link">
            Sudah punya akun? <Link to="/login-akun">Masuk.</Link>
          </p>

        </div>
      </div>
    </UserLayout>
  );
};