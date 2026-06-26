import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./Completed.css";
import { FaArrowLeft, FaCheck, FaStar } from "react-icons/fa";

import axiosInstance from "../../../utils/axios";
import { API_ENDPOINTS } from "../../../config/api";
import { Loading } from "../../../components/common/Loading/Loading";

export const DetailLayananSelesai = () => {
  const { code } = useParams();
  const navigate = useNavigate();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (code) {
      fetchService();
    }
  }, [code]);

  const fetchService = async () => {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.SERVICE_DETAIL(code));
      const serviceData = response.data.service;

      // Only show if service is completed (selesai or diambil)
      if (serviceData.status !== 'selesai' && serviceData.status !== 'diambil') {
        setError("Service belum selesai");
      } else {
        setService(serviceData);
      }
    } catch (err) {
      setError("Gagal memuat data service");
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    const numAmount = Number(amount) || 0;
    return `Rp ${numAmount.toLocaleString('id-ID')}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <>
        <Loading message="Memuat informasi layanan..." />
      </>
    );
  }

  if (error || !service) {
    return (
      <>
        <div className="completed-page">
          <div className="error-message">{error || "Service tidak ditemukan"}</div>
          <button onClick={() => navigate("/riwayat")}>Kembali ke Riwayat</button>
        </div>
      </>
    );
  }

  const hasReview = service.review !== null;

  return (
    <>
      <div className="completed-page">

        {/* HEADER */}
        <div className="completed-header">
          <FaArrowLeft
            className="completed-back"
            onClick={() => navigate("/riwayat")}
            style={{ cursor: 'pointer' }}
          />
          <h2>Layanan Perbaikan</h2>
        </div>

        {/* STATUS */}
        <div className="completed-status">
          <div className="completed-circle">
            <FaCheck />
          </div>
          <span className="completed-badge">
            {service.status === 'diambil' ? 'Sudah Diambil' : 'Selesai'}
          </span>
          <h1>Service Selesai</h1>
          <p>
            Terima kasih telah menggunakan layanan kami.
            {service.status === 'diambil'
              ? ' Perangkat Anda telah diserahkan kembali dalam kondisi optimal.'
              : ' Perangkat Anda siap untuk diambil.'}
          </p>
        </div>

        {/* CARD */}
        <div className="completed-card">

          <div className="completed-row completed-between">
            <div>
              <small>ID PESANAN</small>
              <h4>#{service.kode_service}</h4>
            </div>
            <div className="completed-right">
              <small>TANGGAL {service.status === 'diambil' ? 'AMBIL' : 'SELESAI'}</small>
              <h4>{formatDate(service.updated_at).toUpperCase()}</h4>
            </div>
          </div>

          <div className="completed-device">
            <h3>{service.device?.nama_device}</h3>
            <p>{service.merek} {service.tipe}</p>
            <p style={{ fontSize: '14px', color: '#64748b', marginTop: '8px' }}>{service.keluhan}</p>
          </div>

          {service.payment && (
            <div className="completed-price">
              {service.payment.details && service.payment.details.length > 0 ? (
                service.payment.details.map((detail) => (
                  <div key={detail.id_detail} className="completed-row">
                    <span>{detail.deskripsi}</span>
                    <span>{formatCurrency(detail.harga)}</span>
                  </div>
                ))
              ) : (
                <div className="completed-row">
                  <span>Total Biaya</span>
                  <span>{formatCurrency(service.payment.total)}</span>
                </div>
              )}

              <div className="completed-total">
                <span>Total Pembayaran</span>
                <strong>{formatCurrency(service.payment.total)}</strong>
              </div>

              {service.payment.status === 'paid' && (
                <div style={{ marginTop: '12px', padding: '10px', backgroundColor: '#d1fae5', borderRadius: '8px', fontSize: '14px', color: '#065f46' }}>
                  ✓ Lunas dibayar pada {formatDate(service.payment.paid_at)}
                </div>
              )}
            </div>
          )}

        </div>

        {/* REVIEW SECTION */}
        {hasReview ? (
          <div className="completed-feedback" style={{ backgroundColor: '#f0f9ff', borderColor: '#0ea5e9' }}>
            <div className="completed-star" style={{ backgroundColor: '#0ea5e9' }}>
              <FaStar />
            </div>
            <h3>Terima Kasih atas Ulasan Anda!</h3>
            <div style={{ display: 'flex', gap: '5px', justifyContent: 'center', marginTop: '12px' }}>
              {[...Array(5)].map((_, i) => (
                <FaStar
                  key={i}
                  style={{ color: i < service.review.rating ? '#fbbf24' : '#e5e7eb', fontSize: '20px' }}
                />
              ))}
            </div>
            <p style={{ marginTop: '12px', fontSize: '14px', color: '#475569' }}>
              "{service.review.komentar}"
            </p>
          </div>
        ) : (
          <div className="completed-feedback">
            <div className="completed-star">
              <FaStar />
            </div>
            <h3>Bagaimana pengalaman Anda?</h3>
            <p>
              Ulasan Anda sangat membantu kami meningkatkan kualitas layanan teknisi kami.
            </p>
            <button
              className="completed-btn"
              onClick={() => navigate(`/ulasan/${service.kode_service}`)}
            >
              Beri Ulasan
            </button>
          </div>
        )}

      </div>
    </>
  );
};
