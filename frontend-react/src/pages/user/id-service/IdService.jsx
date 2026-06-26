import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./IdService.css";
import { FaCheckCircle, FaWhatsapp, FaCopy, FaInfoCircle } from "react-icons/fa";

import axiosInstance from "../../../utils/axios";
import { API_ENDPOINTS } from "../../../config/api";
import { Loading } from "../../../components/common/Loading/Loading";
import LogoMS from "../../../assets/logo_MS.jpeg";
import { createAdminWhatsAppUrl } from "../../../utils/whatsapp";
import { notifySuccess } from "../../../utils/notification";

export const IdService = () => {
  const { code } = useParams();
  const navigate = useNavigate();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchService = async () => {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.SERVICE_DETAIL(code));
      setService(response.data.service);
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

  const handleCopy = async () => {
    if (service && service.kode_service) {
      try {
        await navigator.clipboard.writeText(service.kode_service);
        notifySuccess("Kode service berhasil disalin!");
      } catch {
        // Fallback untuk browser yang tidak support clipboard API
        const textArea = document.createElement("textarea");
        textArea.value = service.kode_service;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand("copy");
        document.body.removeChild(textArea);
        notifySuccess("Kode service berhasil disalin!");
      }
    }
  };

  if (loading) {
    return (
      <>
        <Loading message="Memuat kode service..." />
      </>
    );
  }

  if (error || !service) {
    return (
      <>
        <div className="ids-page">
          <div className="error-message">{error || "Service tidak ditemukan"}</div>
          <button onClick={() => navigate("/form-pengajuan")}>Kembali</button>
        </div>
      </>
    );
  }

  const isMaintenance = service.jenis_layanan === "maintenance";
  const adminWhatsAppUrl = createAdminWhatsAppUrl(
    `Halo MS Computer, saya ingin bertanya tentang pengajuan dengan ID ${service.kode_service}.`
  );

  return (
    <>
      <div className="ids-page">

        {/* SUCCESS BANNER */}
        <div className="ids-banner">
          <div className="ids-check">
            <FaCheckCircle />
          </div>
          <h2>Pengajuan Berhasil!</h2>
          <p>Layanan Anda telah kami terima. Simpan ID berikut untuk memantau status perbaikan.</p>
        </div>

        {/* ID CARD */}
        <div className="ids-id-card">
          <span className="ids-id-label">
            {isMaintenance ? "ID Pengajuan Maintenance" : "ID Pengajuan Layanan"}
          </span>
          <div className="ids-id-row">
            <h3 className="ids-id-number">{service.kode_service}</h3>
            <button className="ids-copy-btn" onClick={handleCopy}>
              <FaCopy /> Salin
            </button>
          </div>
        </div>

        {/* DETAIL */}
        {isMaintenance ? (
          <>
            {/* MAINTENANCE LAYOUT */}
            <div className="ids-detail-card">
              <div className="ids-detail-grid">
                <div className="ids-detail-item">
                  <span>Instansi</span>
                  <p>{service.nama_instansi || "-"}</p>
                </div>
                <div className="ids-detail-item">
                  <span>Tanggal Jadwal</span>
                  <p>{service.tanggal_maintenance ? new Date(service.tanggal_maintenance).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  }) + ' WIB' : "-"}</p>
                </div>
                <div className="ids-detail-item">
                  <span>Alamat</span>
                  <p>{service.alamat_instansi || "-"}</p>
                </div>
              </div>
            </div>

            {service.technician && (
              <div className="ids-detail-card">
                <p className="ids-detail-title">Teknisi Ditugaskan</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '12px' }}>
                  <img
                    src={service.technician.profile_picture_url || LogoMS}
                    alt="technician"
                    style={{ width: '50px', height: '50px', borderRadius: '50%', objectFit: 'cover' }}
                  />
                  <div>
                    <p style={{ fontWeight: '600', fontSize: '16px', marginBottom: '4px' }}>
                      {service.technician.nm_teknisi}
                    </p>
                    <p style={{ fontSize: '14px', color: '#64748b' }}>
                      {service.technician.spesialis_teknisi || 'Lead Tech'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </>
        ) : (
          /* SERVICE LAYOUT */
          <div className="ids-detail-card">
            <p className="ids-detail-title">Detail Perangkat</p>
            <div className="ids-detail-grid">
              <div className="ids-detail-item">
                <span>Device</span>
                <p>{service.device?.nama_device || "-"}</p>
              </div>
              <div className="ids-detail-item">
                <span>Merek</span>
                <p>{service.merek}</p>
              </div>
              <div className="ids-detail-item">
                <span>Tipe</span>
                <p>{service.tipe}</p>
              </div>
              <div className="ids-detail-item">
                <span>Keluhan</span>
                <p>{service.keluhan}</p>
              </div>
              <div className="ids-detail-item">
                <span>Status</span>
                <p style={{
                  textTransform: 'capitalize',
                  color: service.status === 'ditugaskan' ? '#0060AD' : '#16A34A',
                  fontWeight: '600'
                }}>
                  {service.status === 'ditugaskan' ? 'Teknisi Ditugaskan' : service.status}
                </p>
              </div>
              {service.approved_at && (
                <div className="ids-detail-item">
                  <span>Disetujui Pada</span>
                  <p>{new Date(service.approved_at).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}</p>
                </div>
              )}
              {service.assigned_at && (
                <div className="ids-detail-item">
                  <span>Ditugaskan Pada</span>
                  <p>{new Date(service.assigned_at).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* INFO */}
        <div className="ids-info-box">
          <FaInfoCircle className="ids-info-icon" />
          <p>Gunakan ID di atas untuk melacak status perbaikan di menu <b>Cek Status</b>. Admin kami akan segera menghubungi Anda.</p>
        </div>

        {/* BACK BUTTON */}
        <button
          onClick={() => navigate("/riwayat")}
          style={{
            width: '100%',
            padding: '14px',
            backgroundColor: '#0060AD',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '16px',
            fontWeight: '600',
            marginTop: '8px'
          }}
        >
          Kembali ke Riwayat
        </button>

        {/* WA FAB */}
        <a
          href={adminWhatsAppUrl}
          target="_blank"
          rel="noreferrer"
          className="ids-wa"
          aria-label="Tanya pengajuan via WhatsApp"
        >
          <FaWhatsapp />
        </a>

      </div>
    </>
  );
};
