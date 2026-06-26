import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./Pembayaran.css";
import { FaArrowLeft } from "react-icons/fa";

import axiosInstance from "../../../utils/axios";
import { API_ENDPOINTS } from "../../../config/api";
import { Loading } from "../../../components/common/Loading/Loading";
import { notifyError, notifyInfo, notifySuccess } from "../../../utils/notification";

export const Pembayaran = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [payment, setPayment] = useState(null);
    const [loading, setLoading] = useState(true);
    const [paying, setPaying] = useState(false);
    const [error, setError] = useState("");

    const fetchPayment = async () => {
        try {
            const response = await axiosInstance.get(API_ENDPOINTS.PAYMENT(id));
            setPayment(response.data.payment);
        } catch {
            setError("Gagal memuat data pembayaran");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) {
            fetchPayment();

            // 🔥 Start polling untuk mengecek status pembayaran setelah user kembali dari Midtrans
            const interval = setInterval(async () => {
                try {
                    const response = await axiosInstance.get(`${API_ENDPOINTS.PAYMENT(id)}/check-status`);
                    if (response.data.status === 'paid') {
                        clearInterval(interval);
                        navigate(getPaidRedirectPath());
                    }
                } catch (err) {
                    console.error("Payment status check error:", err);
                }
            }, 3000); // Check every 3 seconds - lebih responsif

            // Clear interval after 3 minutes untuk pembayaran
            setTimeout(() => clearInterval(interval), 180000);

            return () => clearInterval(interval);
        }
    }, [id, navigate]);

    useEffect(() => {
        // Load Midtrans Snap script
        const script = document.createElement('script');
        script.src = 'https://app.sandbox.midtrans.com/snap/snap.js';
        script.setAttribute('data-client-key', import.meta.env.VITE_MIDTRANS_CLIENT_KEY || 'SB-Mid-client-YOUR_CLIENT_KEY');
        document.body.appendChild(script);

        return () => {
            document.body.removeChild(script);
        };
    }, []);

    const getPaidRedirectPath = () => {
        const service = payment?.service;
        if (!service?.kode_service) return "/riwayat";

        return service.jenis_layanan === "maintenance"
            ? `/ulasan/${service.kode_service}`
            : `/qr-code/${service.kode_service}`;
    };

    const handlePay = async () => {
        setPaying(true);
        setError("");

        try {
            const response = await axiosInstance.get(API_ENDPOINTS.PAYMENT_PAY(id));
            const redirectUrl = response.data.redirect_url;

            if (redirectUrl) {
                // Alihkan ke halaman Midtrans (Full Screen)
                window.location.href = redirectUrl;
            } else {
                // Fallback ke Snap Popup jika redirect_url tidak ada
                const snapToken = response.data.snap_token;
                window.snap.pay(snapToken, {
                    onSuccess: function () {
                        navigate(getPaidRedirectPath());
                    },
                    onPending: function () {
                        notifyInfo('Pembayaran pending. Silakan selesaikan pembayaran Anda.');
                    },
                    onError: function () {
                        notifyError('Pembayaran gagal. Silakan coba lagi.');
                        setError('Pembayaran gagal. Silakan coba lagi.');
                    },
                    onClose: function () {
                        setPaying(false);
                    }
                });
            }
        } catch (err) {
            const message = err.response?.data?.message || "Gagal memproses pembayaran";
            setError(message);
            setPaying(false);
        }
    };

    const handleCheckStatus = async () => {
        setPaying(true);
        setError("");
        try {
            const response = await axiosInstance.get(`${API_ENDPOINTS.PAYMENT(id)}/check-status`);
            if (response.data.status === 'paid') {
                notifySuccess("Pembayaran berhasil dikonfirmasi!");
                navigate(getPaidRedirectPath());
            } else {
                notifyInfo(response.data.message, "Status Pembayaran");
            }
        } catch (err) {
            setError(err.response?.data?.message || "Gagal mengecek status");
        } finally {
            setPaying(false);
        }
    };

    const formatCurrency = (amount) => {
        const numAmount = Number(amount) || 0;
        return `Rp ${numAmount.toLocaleString('id-ID')}`;
    };

    if (loading) {
        return (
            <>
                <Loading message="Memuat metode pembayaran..." />
            </>
        );
    }

    if (error && !payment) {
        return (
            <>
                <div className="payment-container">
                    <div className="error-message">{error}</div>
                    <button onClick={() => navigate("/riwayat")}>Kembali</button>
                </div>
            </>
        );
    }

    if (!payment) {
        return (
            <>
                <div className="payment-container">
                    <div className="error-message">Data pembayaran tidak ditemukan</div>
                    <button onClick={() => navigate("/riwayat")}>Kembali</button>
                </div>
            </>
        );
    }

    return (
        <>
            <div className="payment-container">

                {/* HEADER */}
                <div className="header-clean">
                    <FaArrowLeft
                        className="back-icon"
                        onClick={() => navigate(`/detail-layanan/${payment.service.kode_service}`)}
                        style={{ cursor: 'pointer' }}
                    />
                    <h2>Pembayaran</h2>
                </div>

                {error && <div className="error-message" style={{ marginBottom: '20px', padding: '10px', backgroundColor: '#fee', color: '#e53e3e', borderRadius: '8px' }}>{error}</div>}

                {/* CARD SERVICE */}
                <div className="payment-card-premium">
                    <div className="card-header-premium">
                        <div className="id-section">
                            <span className="label-id">SERVICE ID</span>
                            <h3 className="kode-service">#{payment.service.kode_service}</h3>
                        </div>
                        <span className={`badge-premium ${payment.status}`}>
                            {payment.status === 'pending' ? 'MENUNGGU' : payment.status.toUpperCase()}
                        </span>
                    </div>

                    <div className="device-premium">
                        <div className="device-icon-premium">
                            {payment.service?.device?.nama_device?.toLowerCase().includes('laptop') ? '💻' :
                                payment.service?.device?.nama_device?.toLowerCase().includes('printer') ? '🖨️' : '🖥️'}
                        </div>
                        <div className="device-info-premium">
                            <span className="device-name">{payment.service?.device?.nama_device || 'Perangkat'}</span>
                            <span className="device-details">
                                {payment.service?.merek} {payment.service?.tipe}
                            </span>
                            <p className="device-complaint">{payment.service?.keluhan}</p>
                        </div>
                    </div>

                    <div className="cost-details-premium">
                        <label>Rincian Biaya</label>
                        {payment.details && payment.details.length > 0 ? (
                            payment.details.map((detail) => (
                                <div key={detail.id_detail || detail.id_detail_payment} className="cost-row">
                                    <span>{detail.deskripsi || detail.keterangan}</span>
                                    <b>{formatCurrency(detail.harga || detail.subtotal)}</b>
                                </div>
                            ))
                        ) : (
                            <div className="cost-row">
                                <span>Total Biaya</span>
                                <b>{formatCurrency(payment.total)}</b>
                            </div>
                        )}

                        <div className="total-premium">
                            <span>Total Pembayaran</span>
                            <b className="total-amount">{formatCurrency(payment.total)}</b>
                        </div>
                    </div>
                </div>

                {/* INFO METODE PEMBAYARAN */}
                <div className="method-section-premium">
                    <h3 className="section-title">Metode Pembayaran</h3>
                    <div className="method-box-premium">
                        <div className="method-item-boxed">
                            <div className="m-icon-box">💳</div>
                            <div className="m-text">
                                <b>Virtual Account / Transfer</b>
                                <p>BCA, Mandiri, BNI, BRI, dll</p>
                            </div>
                        </div>
                        <div className="method-item-boxed">
                            <div className="m-icon-box">📱</div>
                            <div className="m-text">
                                <b>E-Wallet / QRIS</b>
                                <p>GoPay, ShopeePay, Dana, dll</p>
                            </div>
                        </div>
                        <p className="method-note">
                            * Anda akan diarahkan ke halaman <strong>Midtrans</strong> untuk memilih metode pembayaran di atas.
                        </p>
                    </div>
                </div>

                {/* FIXED BUTTON */}
                <div className="payment-footer-premium">
                    <div className="footer-info-stacked">
                        <span>SERVICE ID: #{payment.service.kode_service}</span>
                        <b>{formatCurrency(payment.total)}</b>
                    </div>
                    <div className="footer-actions-stacked" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        <button
                            className={`btn-pay-now-full ${paying ? 'loading' : ''}`}
                            onClick={handlePay}
                            disabled={paying || payment.status === 'paid'}
                        >
                            {paying ? (
                                <div className="loader-pay"></div>
                            ) : payment.status === 'paid' ? "Selesai Dibayar" : "Bayar Sekarang"}
                        </button>

                        {payment.status === 'pending' && (
                            <button
                                className="btn-check-status"
                                onClick={handleCheckStatus}
                                disabled={paying}
                                style={{
                                    background: 'transparent',
                                    color: '#0060AD',
                                    border: '1.5px solid #0060AD',
                                    padding: '12px',
                                    borderRadius: '12px',
                                    fontWeight: '700',
                                    cursor: 'pointer'
                                }}
                            >
                                {paying ? "Mengecek..." : "Saya Sudah Bayar (Cek Status)"}
                            </button>
                        )}
                    </div>
                </div>

            </div>
        </>
    );
};
