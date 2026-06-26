import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "./VirtualAccount.css";
import {
    FaArrowLeft,
    FaChevronDown,
    FaChevronUp,
    FaClock,
    FaUniversity,
    FaMobileAlt,
    FaLaptop,
    FaRegCopy
} from "react-icons/fa";

import axiosInstance from "../../../utils/axios";
import { API_ENDPOINTS } from "../../../config/api";
import bca from "../../../assets/bank-bca.jpg";
import mandiri from "../../../assets/bank-mandiri.jpg";
import bni from "../../../assets/bank-bni.jpg";
import { Loading } from "../../../components/common/Loading/Loading";
import { notifySuccess } from "../../../utils/notification";

export const VirtualAccount = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [open, setOpen] = useState("mbca");
    const [payment, setPayment] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [vaNumber, setVaNumber] = useState("");
    const [bankType] = useState("bca");

    const fetchPayment = async () => {
        try {
            const response = await axiosInstance.get(API_ENDPOINTS.PAYMENT(id));
            setPayment(response.data.payment);

            // Simulate VA number (in real app, this comes from Midtrans)
            setVaNumber("8077 0822 " + Math.random().toString().slice(2, 10));
        } catch {
            setError("Gagal memuat data pembayaran");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (id) {
            fetchPayment();
        }
    }, [id]);

    const toggle = (menu) => {
        setOpen(open === menu ? "" : menu);
    };

    const handleCopy = () => {
        navigator.clipboard.writeText(vaNumber.replace(/\s/g, ''));
        notifySuccess("Nomor VA berhasil disalin!");
    };

    const formatCurrency = (amount) => {
        const numAmount = Number(amount) || 0;
        return `Rp ${numAmount.toLocaleString('id-ID')}`;
    };

    const getExpiryTime = () => {
        if (!payment?.created_at) return "23:59:59";
        const created = new Date(payment.created_at);
        const expiry = new Date(created.getTime() + 24 * 60 * 60 * 1000); // +24 hours
        return expiry.toLocaleTimeString('id-ID');
    };

    const getBankImage = () => {
        switch (bankType) {
            case "bca": return bca;
            case "mandiri": return mandiri;
            case "bni": return bni;
            default: return bca;
        }
    };

    const getBankName = () => {
        switch (bankType) {
            case "bca": return "Bank BCA";
            case "mandiri": return "Bank Mandiri";
            case "bni": return "Bank BNI";
            default: return "Bank BCA";
        }
    };

    if (loading) {
        return (
            <>
                <Loading message="Memuat informasi pembayaran..." />
            </>
        );
    }

    if (error || !payment) {
        return (
            <>
                <div className="va-container">
                    <div className="error-message">{error || "Data pembayaran tidak ditemukan"}</div>
                    <button onClick={() => navigate("/riwayat")}>Kembali</button>
                </div>
            </>
        );
    }

    return (
        <>
            <div className="va-container">

                {/* HEADER */}
                <div className="va-header">
                    <FaArrowLeft
                        className="back-icon"
                        onClick={() => navigate(`/pembayaran/${id}`)}
                        style={{ cursor: 'pointer' }}
                    />
                    <h2>Pembayaran Virtual Account</h2>
                </div>

                {/* CARD WAKTU */}
                <div className="card grey">
                    <div className="top-info">
                        <div>
                            <p className="label">Batas Waktu Pembayaran</p>
                            <p className="time">
                                <FaClock className="icon" /> {getExpiryTime()}
                            </p>
                        </div>

                        <div className="right">
                            <p className="label">Service ID</p>
                            <p className="service">#{payment.service?.kode_service}</p>
                        </div>
                    </div>

                    <div className="total-box">
                        <span>Total Tagihan</span>
                        <b>{formatCurrency(payment.total)}</b>
                    </div>
                </div>

                {/* CARD BANK */}
                <div className="card white">
                    <div className="bank-info">
                        <img src={getBankImage()} alt={getBankName()} />
                        <div>
                            <p className="bank-name">{getBankName()}</p>
                            <p className="bank-type">Virtual Account</p>
                        </div>
                    </div>

                    <p className="va-title">NOMOR VIRTUAL ACCOUNT</p>

                    <div className="va-box">
                        <span>{vaNumber}</span>
                        <button onClick={handleCopy}><FaRegCopy /> Salin</button>
                    </div>
                </div>

                {/* TITLE */}
                <h3 className="section-title">Petunjuk Pembayaran</h3>

                {/* ATM */}
                <div className="accordion">
                    <div className="accordion-head" onClick={() => toggle("atm")}>
                        <div className="acc-left">
                            <FaUniversity /> <span>ATM {getBankName()}</span>
                        </div>
                        {open === "atm" ? <FaChevronUp /> : <FaChevronDown />}
                    </div>
                    {open === "atm" && (
                        <div className="accordion-body">
                            <div className="step"><span>1</span> Masukkan kartu ATM dan PIN Anda.</div>
                            <div className="step"><span>2</span> Pilih menu Transaksi Lainnya.</div>
                            <div className="step"><span>3</span> Pilih Transfer.</div>
                            <div className="step"><span>4</span> Pilih Ke Rekening {getBankName()}.</div>
                            <div className="step"><span>5</span> Masukkan nomor VA {vaNumber}.</div>
                            <div className="step"><span>6</span> Pastikan nominal sesuai {formatCurrency(payment.total)}.</div>
                            <div className="step"><span>7</span> Konfirmasi dan selesaikan transaksi.</div>
                        </div>
                    )}
                </div>

                {/* Mobile Banking */}
                <div className={`accordion ${open === "mbca" ? "active" : ""}`}>
                    <div className="accordion-head" onClick={() => toggle("mbca")}>
                        <div className="acc-left">
                            <FaMobileAlt /> <span>Mobile Banking</span>
                        </div>
                        {open === "mbca" ? <FaChevronUp /> : <FaChevronDown />}
                    </div>

                    {open === "mbca" && (
                        <div className="accordion-body">
                            <div className="step"><span>1</span> Pilih m-Transfer pada menu utama.</div>
                            <div className="step"><span>2</span> Pilih {getBankName()} Virtual Account.</div>
                            <div className="step"><span>3</span> Masukkan nomor VA {vaNumber}.</div>
                            <div className="step"><span>4</span> Pastikan nominal sesuai {formatCurrency(payment.total)}.</div>
                            <div className="step"><span>5</span> Masukkan PIN dan selesaikan transaksi.</div>
                        </div>
                    )}
                </div>

                {/* Internet Banking */}
                <div className="accordion">
                    <div className="accordion-head" onClick={() => toggle("klik")}>
                        <div className="acc-left">
                            <FaLaptop /> <span>Internet Banking</span>
                        </div>
                        {open === "klik" ? <FaChevronUp /> : <FaChevronDown />}
                    </div>
                    {open === "klik" && (
                        <div className="accordion-body">
                            <div className="step"><span>1</span> Login ke Internet Banking.</div>
                            <div className="step"><span>2</span> Pilih menu Transfer.</div>
                            <div className="step"><span>3</span> Pilih Transfer ke {getBankName()} Virtual Account.</div>
                            <div className="step"><span>4</span> Masukkan nomor VA {vaNumber}.</div>
                            <div className="step"><span>5</span> Pastikan nominal sesuai {formatCurrency(payment.total)}.</div>
                            <div className="step"><span>6</span> Konfirmasi dengan token/OTP.</div>
                        </div>
                    )}
                </div>

                {/* BUTTON */}
                <div className="bottom">
                    <button
                        className="primary"
                        onClick={() => navigate(`/detail-layanan/${payment.service?.kode_service}`)}
                    >
                        Saya Sudah Bayar
                    </button>
                    <button
                        onClick={() => navigate(`/cek-status/${payment.service?.kode_service}`)}
                        className="link-btn"
                        style={{ background: 'transparent', border: 'none', color: '#0060AD', cursor: 'pointer', marginTop: '10px' }}
                    >
                        Lihat Status Pembayaran
                    </button>
                </div>

            </div>
        </>
    );
};
