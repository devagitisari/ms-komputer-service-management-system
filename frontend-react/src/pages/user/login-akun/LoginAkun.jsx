import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import "./LoginAkun.css";
import UserLayout from "../../../layouts/UserLayout";
import axiosInstance from "../../../utils/axios";
import { API_ENDPOINTS } from "../../../config/api";

export const Login = () => {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    email_user: "",
    pw_user: "",
  });

  const handleChange = (e) => {
    setError("");
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await axiosInstance.post(API_ENDPOINTS.LOGIN, form);

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      // Redirect ke home
      navigate("/home");
    } catch (err) {
      setError(err.response?.data?.message || "Login gagal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <UserLayout>
      <div className="login">
        <div className="main">

          {/* Hero */}
          <div className="hero-section">
            <h1 className="text-wrapper-2">Masuk Akun</h1>
            <p className="p">Silakan masuk ke akun Anda untuk melanjutkan.</p>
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
                <label className="text-wrapper-3">Password</label>
                <div className="input">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="pw_user"
                    value={form.pw_user}
                    onChange={handleChange}
                    placeholder="Masukkan password"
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
                <Link
                  to="/forgot-password"
                  style={{
                    fontSize: '13px',
                    color: '#3b82f6',
                    textDecoration: 'none',
                    display: 'block',
                    marginTop: '8px',
                    textAlign: 'right'
                  }}
                >
                  Lupa Kata Sandi?
                </Link>
              </div>

              {/* Button */}
              <button type="submit" className="button" disabled={loading}>
                <div className="button-shadow" />
                <span className="text-wrapper-5">
                  {loading ? "Loading..." : "Masuk"}
                </span>
              </button>

              {/* Google */}
              <button
                type="button"
                className="button-google"
                onClick={() => {
                  window.location.href = API_ENDPOINTS.GOOGLE_LOGIN;
                }}
              >
                <FcGoogle size={20} />
                <span className="google-text">Login dengan Google</span>
              </button>

            </div>
          </form>

          {/* Link daftar */}
          <p className="daftar-link">
            Belum punya akun? <Link to="/daftar-akun">Daftar.</Link>
          </p>

        </div>
      </div>
    </UserLayout>
  );
};