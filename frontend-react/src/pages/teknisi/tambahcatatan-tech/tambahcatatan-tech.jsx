import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../../utils/axios";
import { API_ENDPOINTS } from "../../../config/api";
import { notifySuccess, notifyError } from "../../../utils/notification";
import "./tambahcatatan-tech.css";

export default function TambahCatatanTech() {
    const navigate = useNavigate();

    const [services, setServices] = useState([]);
    const [formData, setFormData] = useState({
        id_service: "",
        tanggal: "",
        judul: "",
        kategori: "",
        solusi: "",
    });
    const [loading, setLoading] = useState(false);
    const [loadingServices, setLoadingServices] = useState(true);
    const [fieldErrors, setFieldErrors] = useState({});

    // Fetch services on mount untuk isi dropdown
    useEffect(() => {
        const fetchServices = async () => {
            try {
                setLoadingServices(true);
                const res = await axiosInstance.get(API_ENDPOINTS.TEKNISI.SERVICES);
                setServices(res.data.data || res.data || []);
            } catch (err) {
                console.error("Gagal memuat daftar service:", err);
            } finally {
                setLoadingServices(false);
            }
        };

        fetchServices();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        // Clear field error saat user mulai mengetik
        if (fieldErrors[name]) {
            setFieldErrors((prev) => ({ ...prev, [name]: null }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setFieldErrors({});

        // Validasi frontend
        if (!formData.id_service) {
            setFieldErrors({ id_service: "Pilih ID Service terlebih dahulu." });
            setLoading(false);
            return;
        }
        if (!formData.judul) {
            setFieldErrors({ judul: "Jenis kerusakan wajib diisi." });
            setLoading(false);
            return;
        }
        if (!formData.kategori) {
            setFieldErrors({ kategori: "Pilih kategori terlebih dahulu." });
            setLoading(false);
            return;
        }
        if (!formData.solusi) {
            setFieldErrors({ solusi: "Solusi wajib diisi." });
            setLoading(false);
            return;
        }

        try {
            await axiosInstance.post(API_ENDPOINTS.TEKNISI.NOTES, {
                id_service: formData.id_service,
                judul: formData.judul,
                kategori: formData.kategori,
                solusi: formData.solusi,
            });

            notifySuccess("Catatan berhasil disimpan!");
            setTimeout(() => {
                navigate("/catatan-tech");
            }, 1500);
        } catch (err) {
            const status = err.response?.status;

            if (status === 422) {
                const errors = err.response.data.errors || {};
                setFieldErrors(errors);
            } else if (status === 404) {
                notifyError("Service tidak ditemukan atau bukan milik Anda.");
            } else {
                notifyError(err.response?.data?.message || "Terjadi kesalahan. Silakan coba lagi.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="catatan-page">
            <div className="page-content">
                <div className="page-body">
                    <div className="tambah-container">
                        <h1>Tambah Catatan Teknisi</h1>
                        <p className="subtitle">
                            Dokumentasikan perbaikan dan solusi teknis dengan presisi.
                        </p>

                        <div className="form-wrapper">

                            {/* ================= LEFT ================= */}
                            <div className="left-panel">
                                <div className="info-box">
                                    <h3>Pentingnya Dokumentasi</h3>
                                    <p>
                                        Setiap catatan teknis membantu membangun basis data
                                        pengetahuan untuk mempercepat penanganan masalah
                                        serupa di masa depan.
                                    </p>
                                </div>

                                <div className="guide-box">
                                    <h4>Panduan Pengisian</h4>
                                    <ul>
                                        <li>Gunakan terminologi teknis yang akurat.</li>
                                        <li>Cantumkan nomor komponen jika ada pergantian.</li>
                                    </ul>
                                </div>
                            </div>

                            {/* ================= RIGHT ================= */}
                            <div className="right-panel">
                                <div className="form-card">

                                    <form onSubmit={handleSubmit}>

                                        <div className="row" style={{ marginBottom: "16px" }}>
                                            <div className="form-group">
                                                <label htmlFor="id_service">ID Service</label>
                                                <select
                                                    id="id_service"
                                                    name="id_service"
                                                    value={formData.id_service}
                                                    onChange={handleChange}
                                                    disabled={loadingServices}
                                                >
                                                    <option value="">
                                                        {loadingServices ? "Memuat..." : "Pilih ID Service"}
                                                    </option>
                                                    {services.map((s) => (
                                                        <option key={s.id_service} value={s.id_service}>
                                                            {s.kode_service}
                                                        </option>
                                                    ))}
                                                </select>
                                                {fieldErrors.id_service && (
                                                    <span style={{ color: "#dc2626", fontSize: "12px", marginTop: "4px" }}>
                                                        {Array.isArray(fieldErrors.id_service)
                                                            ? fieldErrors.id_service[0]
                                                            : fieldErrors.id_service}
                                                    </span>
                                                )}
                                            </div>

                                            <div className="form-group">
                                                <label htmlFor="tanggal">Tanggal</label>
                                                <input
                                                    id="tanggal"
                                                    type="date"
                                                    name="tanggal"
                                                    value={formData.tanggal}
                                                    onChange={handleChange}
                                                />
                                                {fieldErrors.tanggal && (
                                                    <span style={{ color: "#dc2626", fontSize: "12px", marginTop: "4px" }}>
                                                        {Array.isArray(fieldErrors.tanggal)
                                                            ? fieldErrors.tanggal[0]
                                                            : fieldErrors.tanggal}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        <div className="form-group" style={{ marginBottom: "16px" }}>
                                            <label htmlFor="judul">Jenis Kerusakan</label>
                                            <input
                                                id="judul"
                                                type="text"
                                                name="judul"
                                                value={formData.judul}
                                                onChange={handleChange}
                                                placeholder="Contoh: Laptop tidak menyala"
                                            />
                                            {fieldErrors.judul && (
                                                <span style={{ color: "#dc2626", fontSize: "12px", marginTop: "4px" }}>
                                                    {Array.isArray(fieldErrors.judul)
                                                        ? fieldErrors.judul[0]
                                                        : fieldErrors.judul}
                                                </span>
                                            )}
                                        </div>

                                        <div className="form-group" style={{ marginBottom: "16px" }}>
                                            <label htmlFor="kategori">Kategori</label>
                                            <select
                                                id="kategori"
                                                name="kategori"
                                                value={formData.kategori}
                                                onChange={handleChange}
                                            >
                                                <option value="">Pilih Kategori</option>
                                                <option value="Hardware">Hardware</option>
                                                <option value="Software">Software</option>
                                                <option value="Maintenance">Maintenance</option>
                                                <option value="Networking">Networking</option>
                                                <option value="Upgrade">Upgrade</option>
                                            </select>
                                            {fieldErrors.kategori && (
                                                <span style={{ color: "#dc2626", fontSize: "12px", marginTop: "4px" }}>
                                                    {Array.isArray(fieldErrors.kategori)
                                                        ? fieldErrors.kategori[0]
                                                        : fieldErrors.kategori}
                                                </span>
                                            )}
                                        </div>

                                        <div className="form-group" style={{ marginBottom: "16px" }}>
                                            <label htmlFor="solusi">Solusi</label>
                                            <textarea
                                                id="solusi"
                                                name="solusi"
                                                rows="4"
                                                value={formData.solusi}
                                                onChange={handleChange}
                                                placeholder="Jelaskan solusi yang dilakukan teknisi secara mendetail..."
                                            />
                                            {fieldErrors.solusi && (
                                                <span style={{ color: "#dc2626", fontSize: "12px", marginTop: "4px" }}>
                                                    {Array.isArray(fieldErrors.solusi)
                                                        ? fieldErrors.solusi[0]
                                                        : fieldErrors.solusi}
                                                </span>
                                            )}
                                        </div>

                                        <div className="button-group">
                                            <button
                                                type="button"
                                                className="btn-cancel"
                                                onClick={() => navigate("/catatan-tech")}
                                                disabled={loading}
                                            >
                                                Batal
                                            </button>

                                            <button
                                                type="submit"
                                                className="btn-save"
                                                disabled={loading}
                                            >
                                                {loading ? "Menyimpan..." : "Simpan Catatan"}
                                            </button>
                                        </div>

                                    </form>
                                </div>
                            </div>

                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
