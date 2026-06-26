import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { FaStar } from "react-icons/fa";

import "./Ulasan.css";
import { Loading } from "../../../components/common/Loading/Loading";
import axiosInstance from "../../../utils/axios";
import { API_ENDPOINTS } from "../../../config/api";

// Mock data untuk testing
const mockService = {
  id_service: 1,
  kode_service: "FL-992031",
  keluhan: "Keyboard & Trackpad Unresponsive",
  device_type: "laptop",
  device: {
    nm_device: "MacBook Pro M2 2023",
  },
};

export const Ulasan = () => {
  const { code } = useParams();
  const [service, setService] = useState(code ? null : mockService);
  const [loading, setLoading] = useState(code ? true : false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [alreadyReviewed, setAlreadyReviewed] = useState(false);

  const [form, setForm] = useState({
    rating: 5,
    komentar: "",
  });

  const fetchService = async () => {
    try {
      const res = await axiosInstance.get(API_ENDPOINTS.SERVICE_DETAIL(code));
      setService(res.data.service);

      // Cek apakah sudah ada review
      if (res.data.service.review) {
        setAlreadyReviewed(true);
      }
    } catch {
      setError("Gagal memuat data service");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (code) {
      fetchService();
    }
  }, [code]);

  const handleChange = (e) => {
    setError("");
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRating = (rating) => {
    setForm({ ...form, rating });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const payload = {
        id_service: service.id_service,
        rating: form.rating,
        komentar: form.komentar,
      };

      await axiosInstance.post(API_ENDPOINTS.REVIEWS, payload);

      setSuccess(true);
    } catch (err) {
      console.error("Review error:", err.response || err);

      // Handle validation errors
      if (err.response?.status === 422 && err.response?.data?.errors) {
        const errors = err.response.data.errors;
        const errorMessages = Object.values(errors).flat().join(', ');
        setError(errorMessages);
      } else {
        const msg = err.response?.data?.message || "Kirim ulasan gagal. Coba lagi.";
        setError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <>
        <Loading message="Memuat data layanan..." />
      </>
    );
  }

  if (alreadyReviewed) {
    return (
      <>
        <div className="ulasan">
          <div className="success-section">
            <div className="success-animation">
              <div className="already-reviewed-icon">
                <svg width="120" height="120" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="60" cy="60" r="58" fill="#D8E3F8" stroke="#0060AD" strokeWidth="3" />
                  <g transform="translate(35, 35)">
                    <path d="M25 5L19.5 0L14 5L8.5 0L3 5L0 2V50H50V2L47 5L41.5 0L36 5L30.5 0L25 5Z" fill="#0060AD" fillOpacity="0.2" />
                    <path d="M10 15H40M10 25H40M10 35H30" stroke="#0060AD" strokeWidth="3" strokeLinecap="round" />
                    <circle cx="40" cy="40" r="12" fill="#16A34A" />
                    <path d="M35 40L38 43L45 36" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </g>
                </svg>
              </div>
            </div>

            <h2 className="success-title">Ulasan Sudah Dikirim</h2>
            <p className="success-message">
              Anda sudah memberikan ulasan untuk layanan ini sebelumnya.<br />
              Terima kasih atas feedback Anda!
            </p>

            <div className="success-actions">
              <Link to={`/detail-layanan/${code}`} className="btn-primary">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ marginRight: '8px' }}>
                  <path d="M8 2L7 3L12 8L7 13L8 14L14 8L8 2Z" fill="currentColor" />
                  <path d="M2 7H13V9H2V7Z" fill="currentColor" />
                </svg>
                Lihat Detail Layanan
              </Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  if (success) {
    return (
      <>
        <div className="ulasan">
          <div className="success-section">
            <div className="success-animation">
              <div className="success-checkmark">
                <svg className="checkmark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 52 52">
                  <circle className="checkmark-circle" cx="26" cy="26" r="25" fill="none" />
                  <path className="checkmark-check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8" />
                </svg>
              </div>
            </div>

            <h2 className="success-title">Ulasan Berhasil Dikirim!</h2>
            <p className="success-message">
              Terima kasih atas ulasan Anda.<br />
              Feedback Anda sangat membantu kami meningkatkan kualitas layanan.
            </p>

            <div className="success-actions">
              <Link to="/riwayat" className="btn-primary">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ marginRight: '8px' }}>
                  <path d="M8 0C3.6 0 0 3.6 0 8s3.6 8 8 8 8-3.6 8-8-3.6-8-8-8zm0 14c-3.3 0-6-2.7-6-6s2.7-6 6-6 6 2.7 6 6-2.7 6-6 6z" fill="currentColor" />
                  <path d="M9 4H7v5l4.3 2.6.7-1.2-3-1.8V4z" fill="currentColor" />
                </svg>
                Lihat Riwayat
              </Link>
              <Link to="/" className="btn-secondary">
                Kembali ke Beranda
              </Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="ulasan">
        {/* Header - TopAppBar */}
        <div className="header-topappbar">
          <div className="container">
            <Link to={`/detail-layanan/${code}`} className="button-margin">
              <div className="button">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M3.825 9L9.425 14.6L8 16L0 8L8 0L9.425 1.4L3.825 7H16V9H3.825Z" fill="#0060AD" />
                </svg>
              </div>
            </Link>
            <div className="heading-1">
              <div className="beri-ulasan">Beri Ulasan</div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="main">
          {/* Progress Indicator */}
          <div className="progress-indicator">
            <div className="container">
              <div className="text">
                <span className="step-label">LANGKAH TERAKHIR</span>
              </div>
              <div className="text">
                <span className="step-status">Selesai</span>
              </div>
            </div>
            <div className="background">
              <div className="gradient"></div>
            </div>
          </div>

          {/* Service Summary Card */}
          {service && (
            <div className="service-summary-card">
              <div className="card-content">
                <div className="device-icon">
                  <svg width="30" height="22" viewBox="0 0 30 22" fill="none">
                    <path d="M2.5 21.25C1.8125 21.25 1.22396 21.0052 0.734375 20.5156C0.244792 20.026 0 19.4375 0 18.75H5C4.3125 18.75 3.72396 18.5052 3.23438 18.0156C2.74479 17.526 2.5 16.9375 2.5 16.25V2.5C2.5 1.8125 2.74479 1.22396 3.23438 0.734375C3.72396 0.244792 4.3125 0 5 0H25C25.6875 0 26.276 0.244792 26.7656 0.734375C27.2552 1.22396 27.5 1.8125 27.5 2.5V16.25C27.5 16.9375 27.2552 17.526 26.7656 18.0156C26.276 18.5052 25.6875 18.75 25 18.75H30C30 19.4375 29.7552 20.026 29.2656 20.5156C28.776 21.0052 28.1875 21.25 27.5 21.25H2.5ZM15 20C15.3542 20 15.651 19.8802 15.8906 19.6406C16.1302 19.401 16.25 19.1042 16.25 18.75C16.25 18.3958 16.1302 18.099 15.8906 17.8594C15.651 17.6198 15.3542 17.5 15 17.5C14.6458 17.5 14.349 17.6198 14.1094 17.8594C13.8698 18.099 13.75 18.3958 13.75 18.75C13.75 19.1042 13.8698 19.401 14.1094 19.6406C14.349 19.8802 14.6458 20 15 20ZM5 16.25H25V2.5H5V16.25ZM5 16.25V2.5V16.25Z" fill="#0060AD" />
                  </svg>
                </div>
                <div className="service-info">
                  <div className="service-id">ID Layanan: #{service.kode_service}</div>
                  <div className="device-name">{service.device?.nama_device}</div>
                  <div className="service-issue">{service.keluhan}</div>
                </div>
              </div>
            </div>
          )}

          {/* Rating Section */}
          <div className="rating-section">
            <div className="rating-title">
              <span>Bagaimana pelayanan kami?</span>
            </div>
            <div className="rating-helper">
              <span>Penilaian Anda membantu kami meningkatkan<br />kualitas layanan.</span>
            </div>
            <div className="stars-container">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className={`star-button ${form.rating >= star ? "active" : ""}`}
                  onClick={() => handleRating(star)}
                >
                  {form.rating >= star ? (
                    <FaStar className="star-icon" />
                  ) : (
                    <FaStar className="star-icon empty" />
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Feedback Form */}
          <form className="feedback-form" onSubmit={handleSubmit}>
            {error && <p className="error-message">{error}</p>}

            <div className="form-group">
              <label className="label">Komentar Feedback</label>
              <textarea
                name="komentar"
                value={form.komentar}
                onChange={handleChange}
                placeholder="Tuliskan pengalaman Anda menggunakan layanan kami..."
                className="textarea"
                rows="4"
                required
              />
            </div>

            <button type="submit" className="submit-button" disabled={submitting}>
              {submitting ? "Mengirim..." : "Kirim Ulasan"}
            </button>
          </form>
        </div>
      </div>
    </>
  );
};
