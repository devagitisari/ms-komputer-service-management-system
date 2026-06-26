import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./CekStatus.css";
import { FaSearch, FaWhatsapp, FaTools } from "react-icons/fa";

import axiosInstance from "../../../utils/axios";
import { API_ENDPOINTS } from "../../../config/api";
import { Loading } from "../../../components/common/Loading/Loading";
import LogoMS from "../../../assets/logo_MS.jpeg";
import { createAdminWhatsAppUrl } from "../../../utils/whatsapp";

export const CekStatus = () => {
  const { code: urlCode } = useParams();
  const navigate = useNavigate();
  const [id, setId] = useState(urlCode || "");
  const [service, setService] = useState(null);
  const [progress, setProgress] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [show, setShow] = useState(false);

  const handleCheck = async () => {
    if (!id.trim()) {
      setError("Masukkan ID service");
      return;
    }

    setLoading(true);
    setError("");
    setShow(false);

    try {
      const [serviceRes, progressRes] = await Promise.all([
        axiosInstance.get(API_ENDPOINTS.SERVICE_DETAIL(id)),
        axiosInstance.get(API_ENDPOINTS.SERVICE_PROGRESS(id))
      ]);

      setService(serviceRes.data.service);
      setProgress(progressRes.data.progress || []);
      setShow(true);
    } catch (err) {
      setError(err.response?.data?.message || "Service tidak ditemukan");
      setShow(false);
    } finally {
      setLoading(false);
    }
  };

  // Auto check jika ada code di URL
  useState(() => {
    if (urlCode) {
      handleCheck();
    }
  }, [urlCode]);

  const getStatusPercentage = (status) => {
    const statusMap = {
      'menunggu': 20,
      'disetujui': 40,
      'ditugaskan': 60,
      'diproses': 80,
      'selesai': 100,
      'diambil': 100,
    };
    return statusMap[status] || 0;
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const adminWhatsAppUrl = createAdminWhatsAppUrl(
    id.trim()
      ? `Halo MS Computer, saya ingin bertanya tentang status layanan dengan ID ${id.trim()}.`
      : "Halo MS Computer, saya ingin bertanya tentang status layanan saya."
  );

  return (
    <>
      {loading ? (
        <Loading message="Mencari data service..." />
      ) : (
        <div className="status-container">

          <h1>Lacak Perbaikan</h1>
          <p>Masukkan ID Pengajuan Layanan Anda untuk melihat perkembangan terbaru teknisi kami.</p>

          {/* INPUT CARD */}
          <div className="input-card">
            <label>ID PENGAJUAN LAYANAN</label>
            <input
              placeholder="Contoh: SRV-992031"
              value={id}
              onChange={(e) => {
                setId(e.target.value);
                setError("");
              }}
            />

            <button className="btn" onClick={handleCheck} disabled={loading}>
              <FaSearch /> {loading ? "Mencari..." : "Cek Status"}
            </button>

            {error && <p style={{ color: '#e53e3e', marginTop: '10px' }}>{error}</p>}
          </div>

          {/* RESULT */}
          {show && service && (
            <>
              {/* STATUS CARD */}
              <div className="status-card">
                <div className="status-row">
                  <div>
                    <small>STATUS SAAT INI</small>
                    <h3>
                      {service.status === 'diproses' ? 'DIPROSES' :
                        service.status === 'selesai' ? 'SELESAI' :
                          service.status.toUpperCase()}
                    </h3>
                  </div>

                  <div className="icon-status">
                    <FaTools />
                  </div>
                </div>

                <div className="progress-bar">
                  <div
                    className="progress-fill"
                    style={{ width: `${getStatusPercentage(service.status)}%` }}
                  ></div>
                </div>

                {service.payment && (
                  <div
                    className="row"
                    onClick={() => navigate(`/detail-layanan/${service.kode_service}`)}
                    style={{ cursor: 'pointer' }}
                  >
                    <span>Estimasi Biaya</span>
                    <b>Rp {Number(service.payment.total || 0).toLocaleString('id-ID')}</b>
                  </div>
                )}
              </div>

              {/* DETAIL */}
              <div
                className="detail-card"
                onClick={() => navigate(`/detail-layanan/${service.kode_service}`)}
                style={{ cursor: 'pointer' }}
              >

                <div className="detail-header">
                  <h3>Ringkasan Layanan</h3>
                  <span className="id">{service.kode_service}</span>
                </div>

                {/* Teknisi Ditugaskan - khusus maintenance */}
                {service.jenis_layanan === 'maintenance' && service.technician && (
                  <div style={{ marginBottom: '20px', padding: '15px', backgroundColor: '#EAF3FF', borderRadius: '8px', border: '1px solid rgba(0,96,173,0.15)' }}>
                    <p style={{ fontSize: '11px', fontWeight: '700', color: '#0060AD', letterSpacing: '0.5px', marginBottom: '10px' }}>TEKNISI DITUGASKAN</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
                      <img
                        src={service.technician.profile_picture_url || LogoMS}
                        alt="teknisi"
                        style={{ width: '44px', height: '44px', borderRadius: '50%', objectFit: 'cover', border: '2px solid #0060AD' }}
                      />
                      <div>
                        <p style={{ fontWeight: '600', fontSize: '15px', margin: 0 }}>{service.technician.nm_teknisi}</p>
                        <p style={{ fontSize: '12px', color: '#64748b', margin: 0 }}>{service.technician.spesialis_teknisi || 'Teknisi'}</p>
                      </div>
                    </div>
                    {service.tanggal_maintenance && (
                      <p style={{ fontSize: '13px', color: '#1e293b', margin: 0 }}>
                        Akan menangani perbaikan Anda pada tanggal{' '}
                        <strong>
                          {new Date(service.tanggal_maintenance).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'long',
                            year: 'numeric'
                          })}
                        </strong>
                      </p>
                    )}
                  </div>
                )}

                {/* Timeline Progress */}
                <div className="timeline">
                  {progress.length > 0 ? (
                    progress.map((item, index) => (
                      <div key={item.id_service_progress} className="tl-row tl-active">
                        <div className="tl-left">
                          <span className={`tl-dot ${index === progress.length - 1 ? 'tl-current' : 'tl-done'}`} />
                        </div>
                        <div className="tl-content">
                          <h4>
                            {item.status === 'diproses' ? 'Diproses' :
                              item.status === 'selesai' ? 'Selesai' :
                                item.status}
                          </h4>
                          <p>{formatDate(item.created_at)}</p>
                          {item.catatan && (
                            <span className="tl-note">{item.catatan}</span>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <>
                      <div className="tl-row tl-active">
                        <div className="tl-left">
                          <span className="tl-dot tl-done" />
                        </div>
                        <div className="tl-content">
                          <h4>Pengajuan Diterima</h4>
                          <p>{formatDate(service.created_at)}</p>
                        </div>
                      </div>
                      {service.approved_at && (
                        <div className="tl-row tl-active">
                          <div className="tl-left">
                            <span className="tl-dot tl-done" />
                          </div>
                          <div className="tl-content">
                            <h4>Disetujui</h4>
                            <p>{formatDate(service.approved_at)}</p>
                          </div>
                        </div>
                      )}
                      {service.assigned_at && (
                        <div className="tl-row tl-active">
                          <div className="tl-left">
                            <span className="tl-dot tl-current" />
                          </div>
                          <div className="tl-content">
                            <h4>Teknisi Ditugaskan</h4>
                            <p>{formatDate(service.assigned_at)}</p>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Payment Info */}
                {service.payment && (
                  <div className="cost-box">
                    {service.payment.details && service.payment.details.length > 0 ? (
                      <>
                        {service.payment.details.map((detail) => (
                          <div key={detail.id_detail_payment} className="row">
                            <span>{detail.keterangan} {detail.qty > 1 ? `(${detail.qty}x)` : ''}</span>
                            <span>Rp {Number(detail.subtotal || 0).toLocaleString('id-ID')}</span>
                          </div>
                        ))}
                        <div className="total">
                          <span>Total Tagihan</span>
                          <b>Rp {Number(service.payment.total || 0).toLocaleString('id-ID')}</b>
                        </div>
                      </>
                    ) : (
                      <div className="row">
                        <span>Total Tagihan</span>
                        <b>Rp {Number(service.payment.total || 0).toLocaleString('id-ID')}</b>
                      </div>
                    )}
                  </div>
                )}

                {/* Action Buttons */}
                {service.status === 'selesai' && service.payment && (
                  <div
                    style={{ marginTop: '20px', display: 'flex', gap: '10px' }}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {service.payment.status !== 'paid' && (
                      <button
                        onClick={() => navigate(`/pembayaran/${service.payment.id_payment}`)}
                        style={{ flex: 1, padding: '12px', backgroundColor: '#0060AD', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                      >
                        Bayar Sekarang
                      </button>
                    )}
                    {service.payment.status === 'paid' && (
                      <button
                        onClick={() => navigate(service.jenis_layanan === 'maintenance' ? `/ulasan/${service.kode_service}` : `/qr-code/${service.kode_service}`)}
                        style={{ flex: 1, padding: '12px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer' }}
                      >
                        {service.jenis_layanan === 'maintenance' ? 'Beri Ulasan' : 'Lihat QR Code'}
                      </button>
                    )}
                  </div>
                )}

              </div>
            </>
          )}

          {/* FLOAT WA */}
          <a
            href={adminWhatsAppUrl}
            target="_blank"
            rel="noreferrer"
            className="wa"
            aria-label="Tanya status layanan via WhatsApp"
          >
            <FaWhatsapp />
          </a>

        </div>
      )}
    </>
  );
};
