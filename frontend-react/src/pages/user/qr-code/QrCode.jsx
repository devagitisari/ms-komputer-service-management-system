import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./QrCode.css";
import { FaArrowLeft, FaDownload, FaShareAlt, FaInfoCircle } from "react-icons/fa";

import axiosInstance from "../../../utils/axios";
import { API_ENDPOINTS } from "../../../config/api";
import QRCode from "qrcode";
import { Loading } from "../../../components/common/Loading/Loading";
import { notifyError } from "../../../utils/notification";

export const QrCode = () => {
  const { code } = useParams();
  const navigate = useNavigate();
  const [qrData, setQrData] = useState(null);
  const [qrImage, setQrImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchQRCode = async () => {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.SERVICE_QR(code));
      setQrData(response.data);

      // Generate QR Code image
      const qrImageUrl = await QRCode.toDataURL(response.data.qr_data || response.data.kode_service, {
        width: 300,
        margin: 2,
      });
      setQrImage(qrImageUrl);
    } catch (err) {
      setError(err.response?.data?.message || "Gagal memuat QR Code");
    } finally {
      setLoading(false);
    }
  };

  // 🔥 AUTO CHECK STATUS untuk sync payment dari Midtrans
  const autoCheckPaymentStatus = async () => {
    try {
      // Cek detail service untuk mendapatkan payment ID
      const serviceResponse = await axiosInstance.get(API_ENDPOINTS.SERVICE_DETAIL(code));
      const service = serviceResponse.data.service || serviceResponse.data;

      if (service.payment && service.payment.status !== 'paid') {
        // Lakukan check status pembayaran
        await axiosInstance.get(`${API_ENDPOINTS.PAYMENT(service.payment.id_payment)}/check-status`);
        // Refresh QR code data setelah check status
        await fetchQRCode();
      }
    } catch (err) {
      console.error("Auto check payment status error:", err);
      // Continue loading QR code even if check status fails
      await fetchQRCode();
    }
  };

  useEffect(() => {
    if (code) {
      // 🔥 Cek jika user datang dari Midtrans (ada parameter ?paid=1)
      const urlParams = new URLSearchParams(window.location.search);
      const fromMidtrans = urlParams.get('paid') === '1';

      if (fromMidtrans) {
        // Auto check payment status terlebih dahulu, lalu load QR
        autoCheckPaymentStatus();
      } else {
        // Load QR code biasa
        fetchQRCode();
      }

      // 🔥 Start Polling to detect if Admin has confirmed pickup
      const interval = setInterval(async () => {
        try {
          const response = await axiosInstance.get(API_ENDPOINTS.SERVICE_DETAIL(code));
          if (response.data.status === 'diambil') {
            clearInterval(interval);
            navigate(`/completed/${code}`);
          }
        } catch (err) {
          console.error("Polling error:", err);
        }
      }, 3000); // Check every 3 seconds

      return () => clearInterval(interval);
    }
  }, [code, navigate]);

  const handleDownload = () => {
    if (qrImage) {
      const link = document.createElement('a');
      link.href = qrImage;
      link.download = `QR-${qrData.kode_service}.png`;
      link.click();
    }
  };

  const handleShare = async () => {
    if (navigator.share && qrImage) {
      try {
        // Convert data URL to blob
        const response = await fetch(qrImage);
        const blob = await response.blob();
        const file = new File([blob], `QR-${qrData.kode_service}.png`, { type: 'image/png' });

        await navigator.share({
          title: 'QR Code Pengambilan',
          text: `QR Code untuk pengambilan service ${qrData.kode_service}`,
          files: [file]
        });
      } catch (err) {
        console.error('Error sharing:', err);
        notifyError('Gagal membagikan QR Code');
      }
    } else {
      notifyError('Fitur share tidak didukung di browser ini');
    }
  };

  if (loading) {
    return (
      <>
        <Loading message="Memuat QR Code..." />
      </>
    );
  }

  if (error || !qrData) {
    return (
      <>
        <div className="kode-container">
          <div className="error-message">{error || "QR Code tidak tersedia"}</div>
          <button onClick={() => navigate("/riwayat")}>Kembali</button>
        </div>
      </>
    );
  }

  return (
    <>
      <div className="kode-container">

        {/* HEADER */}
        <div className="header">
          <FaArrowLeft
            className="back"
            onClick={() => navigate(`/detail-layanan/${qrData.kode_service}`)}
            style={{ cursor: 'pointer' }}
          />
          <h2>Kode Pengambilan</h2>
        </div>

        {/* INFO */}
        <div className="info">
          <h3>#{qrData.kode_service}</h3>
          <p>Service telah selesai dan siap diambil</p>
        </div>

        {/* QR CARD */}
        <div className="qr-card">
          <div className="qr-box">
            {qrImage ? (
              <img src={qrImage} alt="QR Code" style={{ width: '100%', height: '100%' }} />
            ) : (
              <p>Generating QR Code...</p>
            )}
          </div>
          <p className="desc">
            Tunjukkan kode ini ke teknisi untuk mengambil perangkat Anda.
          </p>
        </div>

        {/* BUTTON */}
        <div className="actions">
          <button className="btn primary" onClick={handleDownload}>
            <FaDownload /> Simpan ke Galeri
          </button>

          <button className="btn secondary" onClick={handleShare}>
            <FaShareAlt /> Bagikan Kode
          </button>
        </div>

        {/* NOTE */}
        <div className="note">
          <FaInfoCircle />
          <p>
            Pastikan Anda membawa kartu identitas yang sesuai dengan data pendaftaran
            untuk verifikasi akhir oleh tim kami.
          </p>
        </div>

      </div>
    </>
  );
};
