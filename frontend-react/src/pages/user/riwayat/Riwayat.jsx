import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./Riwayat.css";
import { FaSearch, FaLaptop, FaDesktop, FaPrint, FaChevronRight } from "react-icons/fa";

import bannerImg from "../../../assets/Background.png";
import axiosInstance from "../../../utils/axios";
import { API_ENDPOINTS } from "../../../config/api";
import { Loading } from "../../../components/common/Loading/Loading";

export const Riwayat = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [services, setServices] = useState([]);
  const [filteredServices, setFilteredServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua");

  useEffect(() => {
    fetchHistory();

    // Show success message if coming from form submission
    if (location.state?.message) {
      setSuccessMessage(location.state.message);
      // Clear the message after 5 seconds
      setTimeout(() => setSuccessMessage(""), 5000);
      // Clear the state to prevent showing message on refresh
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  useEffect(() => {
    filterServices();
  }, [services, searchQuery, filterStatus]);

  const fetchHistory = async () => {
    try {
      const response = await axiosInstance.get(API_ENDPOINTS.HISTORY);
      setServices(response.data.data || []);
    } catch (err) {
      setError("Gagal memuat riwayat service");
    } finally {
      setLoading(false);
    }
  };

  const filterServices = () => {
    let filtered = [...services];

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(service => {
        const kodeService = service.kode_service || "Menunggu Persetujuan";
        return kodeService.toLowerCase().includes(searchQuery.toLowerCase()) ||
          service.device?.nama_device.toLowerCase().includes(searchQuery.toLowerCase()) ||
          service.merek.toLowerCase().includes(searchQuery.toLowerCase()) ||
          service.tipe.toLowerCase().includes(searchQuery.toLowerCase());
      });
    }

    // Filter by status
    if (filterStatus !== "Semua") {
      const statusMap = {
        "Menunggu": "menunggu",
        "Proses": "proses",
        "Selesai": "selesai"
      };
      filtered = filtered.filter(service => service.status === statusMap[filterStatus]);
    }

    setFilteredServices(filtered);
  };

  const getDeviceIcon = (deviceName) => {
    const name = deviceName?.toLowerCase() || "";
    if (name.includes("laptop")) return <FaLaptop />;
    if (name.includes("desktop") || name.includes("pc")) return <FaDesktop />;
    if (name.includes("printer")) return <FaPrint />;
    return <FaLaptop />;
  };

  const getStatusBadge = (status, hasKodeService) => {
    // Jika ditolak, tampilkan badge ditolak
    if (status === 'ditolak') {
      return { class: 'rejected', text: 'Ditolak' };
    }

    // Jika belum ada kode_service, berarti masih menunggu persetujuan
    if (!hasKodeService) {
      return { class: 'wait', text: 'Menunggu Persetujuan' };
    }

    const statusMap = {
      'menunggu': { class: 'wait', text: 'Menunggu' },
      'disetujui': { class: 'wait', text: 'Disetujui' },
      'ditugaskan': { class: 'wait-process', text: 'Ditugaskan' },
      'diproses': { class: 'process', text: 'Diproses' },
      'selesai': { class: 'done', text: 'Selesai' },
      'diambil': { class: 'done', text: 'Diambil' },
    };
    return statusMap[status] || { class: 'wait', text: status };
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const truncateText = (text, maxLength = 50) => {
    if (!text) return "-";
    return text.length > maxLength ? text.substring(0, maxLength) + "..." : text;
  };

  const handleAjukanService = () => {
    const token = localStorage.getItem('token');
    if (!token) {
      // User belum login, redirect ke login
      navigate('/login-akun');
    } else {
      // User sudah login, ke form pengajuan
      navigate('/form-pengajuan');
    }
  };

  if (loading) {
    return (
      <>
        <Loading message="Memuat riwayat service..." />
      </>
    );
  }

  return (
    <>
      <div className="rw-page">

        <div className="rw-header">
          <h1 className="rw-title">Riwayat Service</h1>
          <p className="rw-subtitle">Daftar service yang pernah kamu ajukan</p>
        </div>

        {/* SUCCESS MESSAGE */}
        {successMessage && (
          <div style={{
            backgroundColor: '#d4edda',
            color: '#155724',
            padding: '12px 16px',
            borderRadius: '8px',
            marginBottom: '20px',
            border: '1px solid #c3e6cb'
          }}>
            {successMessage}
          </div>
        )}

        {/* SEARCH */}
        <div className="rw-search">
          <FaSearch />
          <input
            placeholder="Cari ID Service atau Perangkat..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* BANNER - Tampil di atas jika belum ada riwayat */}
        {services.length === 0 && !loading && (
          <div
            className="rw-banner"
            style={{ backgroundImage: `url(${bannerImg})`, marginBottom: '24px' }}
          >
            <div className="rw-banner-overlay">
              <h3>Perlu Perbaikan Baru?</h3>
              <p>Tim ahli kami siap menangani masalah perangkat Anda dengan presisi tinggi.</p>
              <button
                className="rw-btn-banner"
                onClick={handleAjukanService}
              >
                Ajukan Service
              </button>
            </div>
          </div>
        )}

        {/* FILTER - Hanya tampil jika ada data */}
        {services.length > 0 && (
          <div className="rw-filter">
            <button
              className={filterStatus === "Semua" ? "active" : ""}
              onClick={() => setFilterStatus("Semua")}
            >
              Semua
            </button>
            <button
              className={filterStatus === "Menunggu" ? "active" : ""}
              onClick={() => setFilterStatus("Menunggu")}
            >
              Menunggu
            </button>
            <button
              className={filterStatus === "Proses" ? "active" : ""}
              onClick={() => setFilterStatus("Proses")}
            >
              Proses
            </button>
            <button
              className={filterStatus === "Selesai" ? "active" : ""}
              onClick={() => setFilterStatus("Selesai")}
            >
              Selesai
            </button>
          </div>
        )}

        {/* LIST */}
        <div className="rw-list">
          {error && <p style={{ color: '#e53e3e', textAlign: 'center' }}>{error}</p>}

          {services.length === 0 && !loading && !error ? (
            <p style={{ textAlign: 'center', color: '#64748b', padding: '40px 0' }}>
              Belum ada riwayat service. Mulai ajukan service pertama Anda!
            </p>
          ) : filteredServices.length === 0 && services.length > 0 ? (
            <p style={{ textAlign: 'center', color: '#64748b', padding: '40px 0' }}>
              Tidak ada service yang sesuai dengan filter
            </p>
          ) : (
            filteredServices.map((service) => {
              const hasKodeService = service.kode_service !== null;
              const isDitolak = service.status === 'ditolak';
              const statusBadge = getStatusBadge(service.status, hasKodeService);

              // Tampilan ID Service
              const displayKode = hasKodeService ? service.kode_service : "Menunggu Persetujuan";

              // Tampilan berbeda untuk service dan maintenance
              const isMaintenance = service.jenis_layanan === 'maintenance';

              let displayKeluhan = service.keluhan;

              // Untuk service yang ditolak, tampilkan alasan penolakan
              if (isDitolak && service.catatan) {
                displayKeluhan = `Alasan: ${service.catatan}`;
              }

              return (
                <div
                  key={service.id_service}
                  className="rw-card"
                  onClick={() => {
                    // Tidak bisa klik jika belum ada kode
                    if (!hasKodeService) return;

                    // Jika status selesai, redirect ke id-service
                    if (service.status === 'selesai') {
                      navigate(`/id-service/${service.kode_service}`);
                    }
                    // Jika status disetujui, ditugaskan, atau diproses, redirect ke id-service
                    else if (
                      service.status === 'disetujui' ||
                      service.status === 'ditugaskan' ||
                      service.status === 'diproses'
                    ) {
                      navigate(`/id-service/${service.kode_service}`);
                    }
                    // Status lain (termasuk ditolak), redirect ke detail-layanan
                    else {
                      navigate(`/detail-layanan/${service.kode_service}`);
                    }
                  }}
                  style={{
                    cursor: !hasKodeService ? 'default' : 'pointer',
                    opacity: !hasKodeService ? 0.7 : 1
                  }}
                >
                  <div className="rw-top">
                    <div className="rw-icon">
                      {getDeviceIcon(service.device?.nama_device)}
                    </div>
                    <div className="rw-info">
                      <h4>#{displayKode}</h4>
                      <span>
                        {isMaintenance
                          ? `${service.device?.nama_device} • ${service.kategori_maintenance?.nm_kategori || 'Maintenance'}`
                          : `${service.device?.nama_device} • ${service.merek} ${service.tipe}`
                        }
                      </span>
                    </div>
                    {hasKodeService && <FaChevronRight className="rw-arrow" />}
                  </div>
                  <p className="rw-desc">{truncateText(displayKeluhan)}</p>
                  <div className="rw-bottom">
                    <span className="rw-date">{formatDate(service.created_at)}</span>
                    <span className={`rw-badge ${statusBadge.class}`}>{statusBadge.text}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* BANNER - Tampil di bawah jika sudah ada riwayat */}
        {services.length > 0 && (
          <div
            className="rw-banner"
            style={{ backgroundImage: `url(${bannerImg})` }}
          >
            <div className="rw-banner-overlay">
              <h3>Perlu Perbaikan Baru?</h3>
              <p>Tim ahli kami siap menangani masalah perangkat Anda dengan presisi tinggi.</p>
              <button
                className="rw-btn-banner"
                onClick={handleAjukanService}
              >
                Ajukan Service
              </button>
            </div>
          </div>
        )}

      </div>
    </>
  );
};
