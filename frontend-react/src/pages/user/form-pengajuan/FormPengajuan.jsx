import { useState, useEffect } from "react";
import "./FormPengajuan.css";
import { FaWhatsapp, FaTools, FaCogs } from "react-icons/fa";
import UserLayout from "../../../layouts/UserLayout";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../../utils/axios";
import { API_ENDPOINTS } from "../../../config/api";
import { Loading } from "../../../components/common/Loading/Loading";
import { createAdminWhatsAppUrl } from "../../../utils/whatsapp";

export const FormLayanan = () => {
  const [type, setType] = useState("service");
  const [devices, setDevices] = useState([]);
  const [kategoriMaintenance, setKategoriMaintenance] = useState([]);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState("");
  const [userData, setUserData] = useState(null);
  const navigate = useNavigate();

  const [formService, setFormService] = useState({
    nama: "",
    email: "",
    no_telp: "",
    alamat: "",
    id_device: "",
    merek: "",
    tipe: "",
    keluhan: "",
    jenis_layanan: "service",
  });

  const [formMaintenance, setFormMaintenance] = useState({
    nama: "",
    email: "",
    no_telp: "",
    id_device: "",
    keluhan: "",
    jenis_layanan: "maintenance",
    id_kategori_maintenance: "",
    // Data tambahan untuk maintenance
    nama_instansi: "",
    alamat_instansi: "",
    no_telp_instansi: "",
    email_instansi: "",
    tanggal: "",
    jumlah: "",
  });

  useEffect(() => {
    const loadInitialData = async () => {
      await Promise.all([
        fetchUserProfile(),
        fetchDevices(),
        fetchKategoriMaintenance()
      ]);
      setInitialLoading(false);
    };
    loadInitialData();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.PROFILE);
      const user = response.data;
      setUserData(user);

      // Auto-fill form service dengan data user
      setFormService(prev => ({
        ...prev,
        nama: user.nm_user || "",
        email: user.email_user || "",
        no_telp: user.no_telp_user || "",
        alamat: user.almt_user || "",
      }));

      // Auto-fill form maintenance dengan data user
      setFormMaintenance(prev => ({
        ...prev,
        nama: user.nm_user || "",
        email: user.email_user || "",
        no_telp: user.no_telp_user || "",
      }));
    } catch (err) {
      console.error("Gagal memuat profile:", err);
    }
  };

  const fetchDevices = async () => {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.DEVICES);
      setDevices(response.data);
    } catch (err) {
      console.error("Gagal memuat devices:", err);
    }
  };

  const fetchKategoriMaintenance = async () => {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.KATEGORI_MAINTENANCE);
      setKategoriMaintenance(response.data);
    } catch (err) {
      console.error("Gagal memuat kategori maintenance:", err);
    }
  };

  const handleChangeService = (e) => {
    setError("");
    setFormService({ ...formService, [e.target.name]: e.target.value });
  };

  const handleChangeMaintenance = (e) => {
    setError("");
    setFormMaintenance({ ...formMaintenance, [e.target.name]: e.target.value });
  };

  const handleSubmitService = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await axiosInstance.post(API_ENDPOINTS.SERVICES, formService);
      // Redirect ke riwayat karena kode_service belum dibuat (menunggu approval admin)
      navigate('/riwayat', {
        state: {
          message: 'Pengajuan service berhasil dikirim. Menunggu persetujuan admin.'
        }
      });
    } catch (err) {
      const message = err.response?.data?.message || "Gagal mengajukan service. Coba lagi.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitMaintenance = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const payload = {
        nama: formMaintenance.nama,
        email: formMaintenance.email,
        no_telp: formMaintenance.no_telp,
        alamat: formMaintenance.alamat_instansi, // Gunakan alamat instansi sebagai alamat utama
        id_device: formMaintenance.id_device,
        merek: "-", // Default karena tidak ada input merek
        tipe: "-", // Default karena tidak ada input tipe
        keluhan: formMaintenance.keluhan, // Hanya deskripsi
        jenis_layanan: "maintenance",
        id_kategori_maintenance: formMaintenance.id_kategori_maintenance,
        // Data maintenance terpisah
        nama_instansi: formMaintenance.nama_instansi,
        alamat_instansi: formMaintenance.alamat_instansi,
        no_telp_instansi: formMaintenance.no_telp_instansi,
        email_instansi: formMaintenance.email_instansi,
        tanggal_maintenance: formMaintenance.tanggal,
        jumlah: formMaintenance.jumlah,
      };

      await axiosInstance.post(API_ENDPOINTS.SERVICES, payload);
      // Redirect ke riwayat karena kode_service belum dibuat (menunggu approval admin)
      navigate('/riwayat', {
        state: {
          message: 'Pengajuan maintenance berhasil dikirim. Menunggu persetujuan admin.'
        }
      });
    } catch (err) {
      const message = err.response?.data?.message || "Gagal mengajukan maintenance. Coba lagi.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const adminWhatsAppUrl = createAdminWhatsAppUrl(
    `Halo MS Computer, saya ingin bertanya tentang pengajuan ${type === "maintenance" ? "maintenance" : "service"}.`
  );

  if (initialLoading) {
    return (
      <>
        <Loading message="Memuat formulir..." />
      </>
    );
  }

  return (
    <>
      <div className="container">

        <h1>Ajukan Layanan</h1>
        <p>Pilih kategori layanan yang Anda butuhkan untuk perangkat digital Anda</p>

        {error && <div className="error-message" style={{ color: '#e53e3e', padding: '10px', marginBottom: '10px', backgroundColor: '#fee', borderRadius: '5px' }}>{error}</div>}

        {/* PILIHAN */}
        <div className="pilihan">
          <button
            className={type === "service" ? "active" : ""}
            onClick={() => setType("service")}
          >
            <div className="icon-circle">
              <FaTools />
            </div>
            <span className="title">Service</span>
            <small>Perbaikan kerusakan</small>
          </button>

          <button
            className={type === "maintenance" ? "active" : ""}
            onClick={() => setType("maintenance")}
          >
            <div className="icon-circle">
              <FaCogs />
            </div>
            <span className="title">Maintenance</span>
            <small>Perawatan rutin</small>
          </button>
        </div>

        {/* ================= SERVICE ================= */}
        {type === "service" && (
          <form className="form" onSubmit={handleSubmitService}>

            <h4>INFORMASI KONTAK</h4>

            <div className="field">
              <label>Nama Lengkap</label>
              <input
                name="nama"
                value={formService.nama}
                onChange={handleChangeService}
                placeholder="Nama lengkap Anda"
                required
              />
            </div>

            <div className="field">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={formService.email}
                onChange={handleChangeService}
                placeholder="email@example.com"
                required
              />
            </div>

            <div className="field">
              <label>No Telepon</label>
              <input
                name="no_telp"
                value={formService.no_telp}
                onChange={handleChangeService}
                placeholder="08xxxxxxxxxx"
                required
              />
            </div>

            <div className="field">
              <label>Alamat</label>
              <textarea
                name="alamat"
                value={formService.alamat}
                onChange={handleChangeService}
                placeholder="Alamat lengkap Anda"
                required
              />
            </div>

            <h4>DETAIL PERANGKAT</h4>

            <div className="field">
              <label>Perangkat</label>
              <select
                name="id_device"
                value={formService.id_device}
                onChange={handleChangeService}
                required
              >
                <option value="">Pilih Perangkat</option>
                {devices.map((device) => (
                  <option key={device.id_device} value={device.id_device}>
                    {device.nama_device}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid-2">
              <div className="field">
                <label>Merek</label>
                <input
                  name="merek"
                  value={formService.merek}
                  onChange={handleChangeService}
                  placeholder="Contoh: Asus, HP, Dell"
                  required
                />
              </div>

              <div className="field">
                <label>Tipe</label>
                <input
                  name="tipe"
                  value={formService.tipe}
                  onChange={handleChangeService}
                  placeholder="Contoh: ROG Strix G15"
                  required
                />
              </div>
            </div>

            <div className="field">
              <label>Keluhan</label>
              <textarea
                name="keluhan"
                value={formService.keluhan}
                onChange={handleChangeService}
                placeholder="Jelaskan masalah yang Anda alami..."
                required
              />
            </div>

            <button className="btn" type="submit" disabled={loading}>
              {loading ? "Mengirim..." : "Kirim"}
            </button>
          </form>
        )}

        {/* ================= MAINTENANCE ================= */}
        {type === "maintenance" && (
          <form className="form" onSubmit={handleSubmitMaintenance}>

            <h4>INFORMASI KONTAK</h4>
            <p style={{ fontSize: '0.9rem', color: '#666', marginTop: '-10px', marginBottom: '15px' }}>
              Data kontak person yang dapat dihubungi untuk maintenance ini
            </p>

            <div className="field">
              <label>Nama Lengkap</label>
              <input
                name="nama"
                value={formMaintenance.nama}
                onChange={handleChangeMaintenance}
                placeholder="Nama person in charge (PIC)"
                required
              />
            </div>

            <div className="field">
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={formMaintenance.email}
                onChange={handleChangeMaintenance}
                placeholder="email@example.com"
                required
              />
            </div>

            <div className="field">
              <label>No Telepon / WhatsApp</label>
              <input
                name="no_telp"
                value={formMaintenance.no_telp}
                onChange={handleChangeMaintenance}
                placeholder="08xxxxxxxxxx"
                required
              />
            </div>

            <h4>INFORMASI INSTANSI</h4>

            <div className="field">
              <label>Nama Instansi</label>
              <input
                name="nama_instansi"
                value={formMaintenance.nama_instansi}
                onChange={handleChangeMaintenance}
                required
              />
            </div>

            <div className="field">
              <label>Alamat Instansi</label>
              <textarea
                name="alamat_instansi"
                value={formMaintenance.alamat_instansi}
                onChange={handleChangeMaintenance}
                placeholder="Alamat lengkap instansi/kantor"
                required
              />
            </div>

            <div className="field">
              <label>No Telepon Instansi</label>
              <input
                name="no_telp_instansi"
                value={formMaintenance.no_telp_instansi}
                onChange={handleChangeMaintenance}
                placeholder="Nomor telepon instansi/kantor"
                required
              />
            </div>

            <div className="field">
              <label>Email Instansi</label>
              <input
                type="email"
                name="email_instansi"
                value={formMaintenance.email_instansi}
                onChange={handleChangeMaintenance}
                placeholder="email@instansi.com"
                required
              />
            </div>

            <h4>DETAIL LAYANAN</h4>

            <div className="field">
              <label>Tanggal Maintenance</label>
              <input
                type="date"
                name="tanggal"
                value={formMaintenance.tanggal}
                onChange={handleChangeMaintenance}
                min={new Date().toISOString().split('T')[0]}
                placeholder="Pilih tanggal"
                required
                style={{ cursor: 'pointer' }}
              />
            </div>

            <div className="field">
              <label>Kategori Maintenance</label>
              <select
                name="id_kategori_maintenance"
                value={formMaintenance.id_kategori_maintenance}
                onChange={handleChangeMaintenance}
                required
              >
                <option value="">Pilih Kategori</option>
                {kategoriMaintenance.map((kategori) => (
                  <option key={kategori.id_kategori} value={kategori.id_kategori}>
                    {kategori.nm_kategori}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Perangkat</label>
              <select
                name="id_device"
                value={formMaintenance.id_device}
                onChange={handleChangeMaintenance}
                required
              >
                <option value="">Pilih Perangkat</option>
                {devices.map((device) => (
                  <option key={device.id_device} value={device.id_device}>
                    {device.nama_device}
                  </option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Jumlah</label>
              <input
                type="number"
                name="jumlah"
                value={formMaintenance.jumlah}
                onChange={handleChangeMaintenance}
                placeholder="Jumlah perangkat"
                required
              />
            </div>

            <div className="field">
              <label>Keluhan</label>
              <textarea
                name="keluhan"
                value={formMaintenance.keluhan}
                onChange={handleChangeMaintenance}
                placeholder="Jelaskan kebutuhan maintenance..."
                required
              />
            </div>

            <button className="btn" type="submit" disabled={loading}>
              {loading ? "Mengirim..." : "Kirim"}
            </button>
          </form>
        )}

        {/* FLOAT WA */}
        <a
          href={adminWhatsAppUrl}
          target="_blank"
          rel="noreferrer"
          className="wa"
          aria-label="Tanya pengajuan via WhatsApp"
        >
          <FaWhatsapp />
        </a>

      </div>
    </>
  );
};
