import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./DetailLayanan.css";
import {
  FaArrowLeft,
  FaInfoCircle,
  FaExclamationTriangle,
  FaCheckCircle,
  FaCommentDots,
  FaStar,
  FaCalendarAlt
} from "react-icons/fa";

import axiosInstance from "../../../utils/axios";
import { API_ENDPOINTS } from "../../../config/api";
import { Loading } from "../../../components/common/Loading/Loading";
import logoMS from "../../../assets/logo_MS.jpeg";
import { createWhatsAppUrl } from "../../../utils/whatsapp";

export const DetailLayanan = () => {
  const { code } = useParams();
  const navigate = useNavigate();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (code) {
      fetchServiceDetail();
    }
  }, [code]);

  const fetchServiceDetail = async () => {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.SERVICE_DETAIL(code));
      setService(response.data.service);
    } catch (err) {
      setError("Gagal memuat detail service");
    } finally {
      setLoading(false);
    }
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

  const formatCurrency = (amount) => {
    const numAmount = Number(amount) || 0;
    return `Rp ${numAmount.toLocaleString('id-ID')}`;
  };

  const formatVisitDate = (dateString) => {
    if (!dateString) return "-";

    return new Date(dateString).toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  };

  const getTechnicianWhatsAppUrl = () => {
    const rawNumber = service?.technician?.no_telp_teknisi
      || service?.technician?.no_telp
      || service?.technician?.phone
      || service?.technician?.telepon;

    if (!rawNumber) return null;

    const message = `Halo ${service.technician.nm_teknisi || 'Teknisi'}, saya ingin bertanya tentang layanan ${service.kode_service}.`;

    return createWhatsAppUrl(rawNumber, message);
  };

  if (loading) {
    return (
      <>
        <Loading message="Memuat detail layanan..." />
      </>
    );
  }

  if (error || !service) {
    return (
      <>
        <div className="detail-container">
          <div className="error-message">{error || "Service tidak ditemukan"}</div>
          <button onClick={() => navigate("/riwayat")}>Kembali ke Riwayat</button>
        </div>
      </>
    );
  }

  const isMaintenance = service.jenis_layanan === "maintenance";
  const canPay = service.status === "selesai" && service.payment && service.payment.status !== "paid";
  const isPaid = service.payment?.status === "paid";
  const canReview = !service.review && (
    (isMaintenance && service.status === "selesai" && isPaid) ||
    service.status === "diambil"
  );
  const canShowQR = !isMaintenance && service.status === "selesai" && isPaid;
  const technicianWhatsAppUrl = getTechnicianWhatsAppUrl();

  return (
    <>
      <div className="detail-container">

        {/* HEADER */}
        <div className="header header-clean">
          <FaArrowLeft className="back-icon" onClick={() => navigate("/riwayat")} style={{ cursor: 'pointer' }} />
          <h2>Detail Layanan</h2>
        </div>

        <div className="status-top" style={{
          background:
            service.status === 'ditugaskan' ? 'linear-gradient(135deg, #0060AD 0%, #0080FF 100%)' :
              service.status === 'diproses' ? 'linear-gradient(135deg, #F59E0B 0%, #FBBF24 100%)' :
                service.status === 'selesai' ? 'linear-gradient(135deg, #16A34A 0%, #22C55E 100%)' :
                  service.status === 'diambil' ? 'linear-gradient(135deg, #8B5CF6 0%, #A78BFA 100%)' :
                    service.status === 'ditolak' ? 'linear-gradient(135deg, #DC2626 0%, #EF4444 100%)' :
                      'linear-gradient(135deg, #6B7280 0%, #9CA3AF 100%)',
          boxShadow:
            service.status === 'ditugaskan' ? '0 8px 24px rgba(0, 96, 173, 0.25)' :
              service.status === 'diproses' ? '0 8px 24px rgba(245, 158, 11, 0.25)' :
                service.status === 'selesai' ? '0 8px 24px rgba(22, 163, 74, 0.25)' :
                  service.status === 'diambil' ? '0 8px 24px rgba(139, 92, 246, 0.25)' :
                    service.status === 'ditolak' ? '0 8px 24px rgba(220, 38, 38, 0.25)' :
                      '0 8px 24px rgba(107, 114, 128, 0.25)'
        }}>
          <div className="badge-pill">
            <FaCheckCircle /> {
              service.status === 'diproses' ? 'Diproses' :
                service.status === 'selesai' ? 'Selesai' :
                  service.status.charAt(0).toUpperCase() + service.status.slice(1)
            }
          </div>
          <p className="service-id" style={{ color: '#ffffff' }}>Service ID: #{service.kode_service}</p>
        </div>

        {canShowQR && (
          <div className="status-card">
            <div className="status-header">
              <div>
                <span className="label">Order ID</span>
                <h3>#{service.kode_service}</h3>
              </div>
              <div className="status-badge">Selesai</div>
            </div>

            <div className="status-body">
              <div className="status-icon">
                <FaCheckCircle />
              </div>
              <div>
                <span className="label">Status Terakhir</span>
                <p className="status-text">Perbaikan telah diselesaikan</p>
              </div>
            </div>

            <button
              className="pickup-btn"
              onClick={() => navigate(`/qr-code/${service.kode_service}`)}
            >
              Lihat Kode Pengambilan
            </button>
          </div>
        )}

        {/* INFORMASI */}
        <div className="detail-card">
          <div className="title info-title">
            <div className="icon-box">
              <FaInfoCircle />
            </div>
            <span>{isMaintenance ? 'Informasi Maintenance' : 'Informasi Service'}</span>
          </div>

          {isMaintenance ? (
            <>
              <span className="label">Informasi Instansi</span>
              <div className="box grey" style={{ marginTop: '8px', marginBottom: '16px' }}>
                <p style={{ fontSize: '14px', marginBottom: '4px' }}>Nama Instansi</p>
                <p style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px' }}>{service.nama_instansi || '-'}</p>

                <p style={{ fontSize: '14px', marginBottom: '4px' }}>Alamat Lengkap</p>
                <p style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px' }}>{service.alamat_instansi || '-'}</p>

                <p style={{ fontSize: '14px', marginBottom: '4px' }}>No. Telepon Instansi</p>
                <p style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px' }}>{service.no_telp_instansi || '-'}</p>

                <p style={{ fontSize: '14px', marginBottom: '4px' }}>Email Instansi</p>
                <p style={{ fontSize: '16px', fontWeight: '600' }}>{service.email_instansi || '-'}</p>
              </div>

              <span className="label">Kontak Person (PIC)</span>
              <div className="box grey" style={{ marginTop: '8px' }}>
                <p style={{ fontSize: '14px', marginBottom: '4px' }}>Nama Lengkap</p>
                <p style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px' }}>{service.nama || '-'}</p>

                <p style={{ fontSize: '14px', marginBottom: '4px' }}>Phone Number</p>
                <p style={{ fontSize: '16px', fontWeight: '600' }}>{service.no_telp || '-'}</p>
              </div>
            </>
          ) : (
            <>
              <span className="label">Nama Pemesan</span>
              <p style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', marginTop: '8px' }}>{service.nama}</p>

              <span className="label">Rincian Perangkat</span>
              <div className="box grey">
                <b style={{ display: 'block', marginBottom: '12px' }}>{service.device?.nama_device}</b>
                <p style={{ marginBottom: '8px' }}>Merek: {service.merek}</p>
                <p>Tipe: {service.tipe}</p>
              </div>
            </>
          )}
        </div>

        {/* KELUHAN */}
        <div className="detail-card">
          <div className="title info-title">
            <div className="icon-box">
              <FaExclamationTriangle />
            </div>
            <span>Keluhan Utama</span>
          </div>
          <div className="box grey">
            {service.keluhan}
          </div>
        </div>

        {/* CATATAN */}
        {service.catatan && (
          <div className="detail-card">
            <div className="title info-title">
              <div className="icon-box">
                <FaCommentDots />
              </div>
              <span>Catatan</span>
            </div>
            <div className="box grey">
              {service.catatan}
            </div>
          </div>
        )}

        {/* DETAIL LAYANAN - Hanya untuk Maintenance */}
        {isMaintenance && (
          <div className="detail-card">
            <div className="title">Detail Layanan</div>

            <div className="visit-date-card">
              <div className="visit-date-icon">
                <FaCalendarAlt />
              </div>
              <div>
                <span>Tanggal Kunjungan</span>
                <strong>{formatVisitDate(service.tanggal_maintenance)}</strong>
              </div>
            </div>

            <div className="box grey" style={{ marginTop: '12px' }}>
              <p style={{ fontSize: '14px', marginBottom: '4px', color: '#64748b' }}>Jenis Layanan</p>
              <p style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px', textTransform: 'capitalize' }}>
                {service.jenis_layanan || '-'}
              </p>

              <p style={{ fontSize: '14px', marginBottom: '4px', color: '#64748b' }}>Perangkat</p>
              <p style={{ fontSize: '16px', fontWeight: '600', marginBottom: '12px' }}>
                {service.device?.nama_device || '-'}
              </p>

              <p style={{ fontSize: '14px', marginBottom: '4px', color: '#64748b' }}>Jumlah</p>
              <p style={{ fontSize: '16px', fontWeight: '600' }}>
                {service.jumlah || '-'}
              </p>
            </div>
          </div>
        )}

        {/* STATUS PROGRESS */}
        <div className="detail-card">
          <div className="title">Status Perbaikan</div>

          <div className="progress-wrap">
            {service.progress && service.progress.length > 0 ? (
              service.progress.map((prog, index) => (
                <div key={prog.id_service_progress} className="progress-row">
                  <div className="progress-left">
                    <span className={`prog-dot ${index === service.progress.length - 1 ? 'active-dot' : 'done-dot'}`} />
                  </div>
                  <div className="progress-content">
                    <b style={{ color: index === service.progress.length - 1 ? "#0060AD" : "#000" }}>
                      {prog.status === 'diproses' ? 'Diproses' :
                        prog.status === 'selesai' ? 'Selesai' :
                          prog.status}
                    </b>
                    <p>{formatDate(prog.created_at)}</p>
                    {prog.catatan && (
                      <p style={{ fontSize: '13px', color: '#64748b' }}>
                        {prog.status === 'Ditolak' ? `Alasan: ${prog.catatan}` : prog.catatan}
                      </p>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <>
                <div className="progress-row">
                  <div className="progress-left">
                    <span className="prog-dot done-dot" />
                  </div>
                  <div className="progress-content">
                    <b>Pengajuan Diterima</b>
                    <p>{formatDate(service.created_at)}</p>
                  </div>
                </div>
                {service.approved_at && (
                  <div className="progress-row">
                    <div className="progress-left">
                      <span className="prog-dot done-dot" />
                    </div>
                    <div className="progress-content">
                      <b>Disetujui</b>
                      <p>{formatDate(service.approved_at)}</p>
                    </div>
                  </div>
                )}
                {service.assigned_at && (
                  <div className="progress-row">
                    <div className="progress-left">
                      <span className="prog-dot active-dot" />
                    </div>
                    <div className="progress-content">
                      <b style={{ color: "#0060AD" }}>Teknisi Ditugaskan</b>
                      <p>{formatDate(service.assigned_at)}</p>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* TEKNISI */}
        {service.technician && (
          <div className="detail-card tech-card">
            <img
              src={service.technician.profile_picture_url || service.technician.profile_picture || logoMS}
              alt={service.technician.nm_teknisi}
              onError={(e) => {
                e.target.src = logoMS;
              }}
            />
            <div className="tech-info">
              <span>Teknisi Bertugas</span>
              <b>{service.technician.nm_teknisi}</b>
              <p style={{ fontSize: '13px', color: '#64748b' }}>{service.technician.spesialis_teknisi}</p>
            </div>
            <a
              className={`chat-btn ${!technicianWhatsAppUrl ? 'disabled' : ''}`}
              href={technicianWhatsAppUrl || undefined}
              target="_blank"
              rel="noreferrer"
              aria-label="Chat teknisi via WhatsApp"
              onClick={(e) => {
                if (!technicianWhatsAppUrl) e.preventDefault();
              }}
            >
              <FaCommentDots />
            </a>
          </div>
        )}

        {/* BIAYA */}
        {service.payment && (
          <div className="detail-card cost">
            <div className="title">Rincian Biaya</div>

            {service.payment.details && service.payment.details.length > 0 ? (
              service.payment.details.map((detail) => (
                <div key={detail.id_detail_payment} className="row">
                  <span>{detail.keterangan} {detail.qty > 1 ? `(${detail.qty}x)` : ''}</span>
                  <b>{formatCurrency(detail.subtotal)}</b>
                </div>
              ))
            ) : (
              <div className="row">
                <span>Total Biaya</span>
                <b>{formatCurrency(service.payment.total)}</b>
              </div>
            )}

            <div className="total">
              <span>Total Pembayaran</span>
              <b>{formatCurrency(service.payment.total)}</b>
            </div>

            {/* STATUS PEMBAYARAN */}
            {service.payment.status === "paid" && (
              <div className="payment-box">
                <FaCheckCircle />
                <span>
                  Lunas Dibayar via {
                    service.payment.payment_type === 'bank_transfer' ? 'Transfer Bank' :
                      service.payment.payment_type === 'cstore' ? 'Gerai Retail' :
                        service.payment.payment_type === 'echannel' ? 'Mandiri Bill' :
                          service.payment.payment_type === 'qris' ? 'QRIS' :
                            service.payment.payment_type === 'gopay' ? 'GoPay' :
                              service.payment.payment_type === 'shopeepay' ? 'ShopeePay' :
                                service.payment.payment_type || 'Transfer Bank'
                  } pada {formatDate(service.payment.paid_at)}
                </span>
              </div>
            )}
          </div>
        )}

        {/* REVIEW SECTION - Prominent Box */}
        {canReview && (
          <div className="completed-feedback" style={{ margin: '20px 0', textAlign: 'center', padding: '30px 20px', backgroundColor: '#fff', borderRadius: '20px', boxShadow: '0 4px 15px rgba(0,0,0,0.05)', border: '1px solid #f1f5f9' }}>
            <div className="completed-star" style={{ width: '50px', height: '50px', backgroundColor: '#0060AD', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 15px', fontSize: '20px' }}>
              <FaStar />
            </div>
            <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '8px', color: '#1e293b' }}>Bagaimana pengalaman Anda?</h3>
            <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '20px', lineHeight: '1.5' }}>
              Ulasan Anda sangat membantu kami meningkatkan kualitas layanan teknisi kami.
            </p>
            <button
              className="completed-btn"
              onClick={() => navigate(`/ulasan/${service.kode_service}`)}
              style={{ width: '100%', padding: '14px', backgroundColor: '#0060AD', color: 'white', border: 'none', borderRadius: '12px', fontWeight: '700', fontSize: '15px', cursor: 'pointer' }}
            >
              Beri Ulasan
            </button>
          </div>
        )}

        {/* REVIEW VIEW - If already reviewed */}
        {service.review && (
          <div className="review-card-detail">
            <div className="review-card-header">
              <div className="review-card-icon">
                <FaStar />
              </div>
              <div className="review-card-title-section">
                <h3 className="review-card-title">Ulasan Anda</h3>
                <p className="review-card-date">{formatDate(service.review.created_at)}</p>
              </div>
            </div>

            <div className="review-card-body">
              <div className="review-card-rating">
                {[...Array(5)].map((_, i) => (
                  <FaStar
                    key={i}
                    className={i < service.review.rating ? 'review-star-filled' : 'review-star-empty'}
                  />
                ))}
                <span className="review-card-rating-text">{service.review.rating}.0</span>
              </div>

              <p className="review-card-comment">{service.review.komentar}</p>
            </div>
          </div>
        )}

        {/* BUTTON ACTIONS */}
        {canPay && (
          <div className="bottom">
            <button onClick={() => navigate(`/pembayaran/${service.payment.id_payment}`)}>
              Bayar Sekarang
            </button>
          </div>
        )}

      </div>
    </>
  );
};
