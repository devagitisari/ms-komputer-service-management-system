import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axiosInstance from "../../../utils/axios";
import { API_ENDPOINTS } from "../../../config/api";
import { notifySuccess, notifyError } from "../../../utils/notification";
import "../tambahcatatan-tech/tambahcatatan-tech.css";
import "../catatan-tech/catatan-tech.css";

export default function EditCatatanTech() {
    const navigate = useNavigate();
    const { id } = useParams();

    const [formData, setFormData] = useState({
        judul: "",
        kategori: "",
        solusi: "",
    });
    const [kodeService, setKodeService] = useState("");
    const [loading, setLoading] = useState(false);
    const [loadingData, setLoadingData] = useState(true);
    const [fieldErrors, setFieldErrors] = useState({});

    // Fetch existing note data
    useEffect(() => {
        const fetchNote = async () => {
            try {
                setLoadingData(true);
                // Ambil semua notes lalu cari yang sesuai id
                const res = await axiosInstance.get(API_ENDPOINTS.TEKNISI.NOTES);
                const notes = res.data.data || [];
                const note = notes.find((n) => String(n.id) === String(id));

                if (!note) {
                    notifyError("Catatan tidak ditemukan.");
                    return;
                }

                setFormData({
                    judul: note.judul || "",
                    kategori: note.kategori || "",
                    solusi: note.solusi || "",
                });
                setKodeService(note.service?.kode_service || "");
            } catch (err) {
                console.error("Gagal memuat catatan:", err);
                notifyError("Gagal memuat data catatan.");
            } finally {
                setLoadingData(false);
            }
        };

        fetchNote();
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        if (fieldErrors[name]) {
            setFieldErrors((prev) => ({ ...prev, [name]: null }));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setFieldErrors({});

        try {
            await axiosInstance.put(API_ENDPOINTS.TEKNISI.NOTE_DETAIL(id), {
                judul: formData.judul,
                kategori: formData.kategori,
                solusi: formData.solusi,
            });

            notifySuccess("Catatan berhasil diperbarui!");
            setTimeout(() => {
                navigate("/catatan-tech");
            }, 1500);
        } catch (err) {
            const status = err.response?.status;
            if (status === 422) {
                const errors = err.response.data.errors || {};
                setFieldErrors(errors);
            } else if (status === 404) {
                notifyError("Catatan tidak ditemukan.");
            } else {
                notifyError("Terjadi kesalahan. Silakan coba lagi.");
            }
        } finally {
            setLoading(false);
        }
    };

    if (loadingData) {
        return (
            <div className="catatan-page">
                <div className="page-content">
                    <div className="page-body">
                        <div className="loading-state">
                            <p>Memuat data catatan...</p>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="catatan-page">
            <div className="page-content">
                <div className="page-body">
                    <div className="tambah-container">
                        <h1>Edit Catatan Teknisi</h1>
                        <p className="subtitle">
                            Perbarui dokumentasi teknis perbaikan perangkat.
                        </p>

                        <div className="form-wrapper">

                            {/* LEFT PANEL */}
                            <div className="left-panel">
                                <div className="info-box">
                                    <h3>Perbarui Dokumentasi</h3>
                                    <p>
                                        Pastikan informasi yang diperbarui akurat dan lengkap
                                        agar dapat membantu penanganan masalah serupa di masa depan.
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

                            {/* RIGHT PANEL */}
                            <div className="right-panel">
                                <div className="form-card">

                                    <form onSubmit={handleSubmit}>

                                        {/* ID Service (read-only) */}
                                        {kodeService && (
                                            <div className="form-group" style={{ marginBottom: "16px" }}>
                                                <label>ID Service</label>
                                                <input
                                                    type="text"
                                                    value={kodeService}
                                                    disabled
                                                    style={{ opacity: 0.6, cursor: "not-allowed" }}
                                                />
                                            </div>
                                        )}

                                        {/* Jenis Kerusakan */}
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
                                                    {Array.isArray(fieldErrors.judul) ? fieldErrors.judul[0] : fieldErrors.judul}
                                                </span>
                                            )}
                                        </div>

                                        {/* Kategori */}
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
                                                    {Array.isArray(fieldErrors.kategori) ? fieldErrors.kategori[0] : fieldErrors.kategori}
                                                </span>
                                            )}
                                        </div>

                                        {/* Solusi */}
                                        <div className="form-group" style={{ marginBottom: "16px" }}>
                                            <label htmlFor="solusi">Solusi</label>
                                            <textarea
                                                id="solusi"
                                                name="solusi"
                                                rows="5"
                                                value={formData.solusi}
                                                onChange={handleChange}
                                                placeholder="Jelaskan solusi yang dilakukan teknisi secara mendetail..."
                                            />
                                            {fieldErrors.solusi && (
                                                <span style={{ color: "#dc2626", fontSize: "12px", marginTop: "4px" }}>
                                                    {Array.isArray(fieldErrors.solusi) ? fieldErrors.solusi[0] : fieldErrors.solusi}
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
                                                {loading ? "Menyimpan..." : "Simpan Perubahan"}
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
