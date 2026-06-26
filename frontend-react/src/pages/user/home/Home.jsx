import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import "./Home.css";
import {
  FaStore,
  FaTools,
  FaCogs,
  FaStar,
  FaShareAlt,
  FaGlobe,
  FaEnvelope,
  FaWhatsapp,
  FaInfoCircle,
  FaTimes,
  FaMapMarkerAlt,
  FaClock,
  FaCheckCircle,
  FaWrench,
  FaLaptop
} from "react-icons/fa";
import LogoMS from "../../../assets/logo_MS.jpeg";
import axiosInstance from "../../../utils/axios";
import { API_ENDPOINTS } from "../../../config/api";
import { createAdminWhatsAppUrl } from "../../../utils/whatsapp";

export const Home = () => {
  const navigate = useNavigate();
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const scrollRef = useRef(null);
  const stepsScrollRef = useRef(null);
  const [activeCard, setActiveCard] = useState('service'); // 'service' atau 'maintenance'
  const [showServiceModal, setShowServiceModal] = useState(false);
  const [showMaintenanceModal, setShowMaintenanceModal] = useState(false);

  useEffect(() => {
    fetchLatestReviews();
  }, []);

  useEffect(() => {
    // Toggle card aktif setiap 2 detik
    const cardInterval = setInterval(() => {
      setActiveCard(prev => prev === 'service' ? 'maintenance' : 'service');
    }, 2000);

    return () => clearInterval(cardInterval);
  }, []);

  useEffect(() => {
    // Auto scroll untuk testimonial dengan reset
    const scrollContainer = scrollRef.current;
    if (!scrollContainer || reviews.length === 0) return;

    let scrollInterval;

    const startAutoScroll = () => {
      scrollInterval = setInterval(() => {
        const cardWidth = 280 + 16; // width card + gap
        const maxScroll = scrollContainer.scrollWidth - scrollContainer.clientWidth;
        const currentScroll = scrollContainer.scrollLeft;

        // Jika sudah sampai akhir, reset ke awal
        if (currentScroll >= maxScroll - 10) {
          scrollContainer.scrollLeft = 0; // Direct assignment untuk instant reset
        } else {
          // Scroll 1 card penuh
          scrollContainer.scrollBy({ left: cardWidth, behavior: 'smooth' });
        }
      }, 5000); // Scroll setiap 5 detik
    };

    startAutoScroll();

    return () => {
      clearInterval(scrollInterval);
    };
  }, [reviews]);

  useEffect(() => {
    // Animasi sequential untuk steps - muncul 1, 2, 3, hilang semua, lalu repeat
    const stepsContainer = stepsScrollRef.current;
    if (!stepsContainer) return;

    const stepElements = stepsContainer.querySelectorAll('.step-row');

    // Set initial state untuk semua steps
    stepElements.forEach(step => {
      step.style.transform = 'translateY(20px)';
      step.style.opacity = '0';
      step.style.transition = 'transform 0.6s ease, opacity 0.6s ease';
    });

    let animationTimeout;

    // Tampilkan steps satu per satu
    const showStepsSequentially = () => {
      // Reset semua ke hidden dulu
      stepElements.forEach(step => {
        step.style.transform = 'translateY(20px)';
        step.style.opacity = '0';
      });

      // Reset garis ke 0
      stepsContainer.style.setProperty('--line-height', '0%');

      // Tampilkan satu per satu dengan delay
      stepElements.forEach((step, index) => {
        setTimeout(() => {
          step.style.transform = 'translateY(0)';
          step.style.opacity = '1';

          // Animasi garis mengikuti step
          if (index === 0) {
            stepsContainer.style.setProperty('--line-height', '33%');
          } else if (index === 1) {
            stepsContainer.style.setProperty('--line-height', '66%');
          } else if (index === 2) {
            stepsContainer.style.setProperty('--line-height', '100%');
          }
        }, index * 1000); // Step 1: 0s, Step 2: 1s, Step 3: 2s
      });

      // Setelah step 3 muncul (2s) + tampil sebentar (2s) = 4s, hilangkan semua
      animationTimeout = setTimeout(() => {
        stepElements.forEach(step => {
          step.style.transform = 'translateY(20px)';
          step.style.opacity = '0';
        });
        // Reset garis
        stepsContainer.style.setProperty('--line-height', '0%');
      }, 4000);
    };

    // Jalankan pertama kali setelah 100ms
    setTimeout(() => {
      showStepsSequentially();
    }, 100);

    // Repeat setiap 6 detik (3s muncul + 2s tampil + 1s hilang)
    const repeatInterval = setInterval(() => {
      showStepsSequentially();
    }, 6000);

    return () => {
      clearInterval(repeatInterval);
      if (animationTimeout) clearTimeout(animationTimeout);
    };
  }, []);

  const fetchLatestReviews = async () => {
    try {
      console.log('Fetching reviews from:', API_ENDPOINTS.LATEST_REVIEWS);
      const response = await axiosInstance.get(API_ENDPOINTS.LATEST_REVIEWS);
      console.log('Reviews response:', response.data);
      setReviews(response.data.data || []);
    } catch (err) {
      console.error("Gagal memuat ulasan:", err);
      console.error("Error details:", err.response?.data);
    } finally {
      setLoadingReviews(false);
    }
  };

  const renderStars = (rating) => {
    return [...Array(5)].map((_, index) => (
      <FaStar key={index} style={{ color: index < rating ? '#FFD700' : '#E5E7EB' }} />
    ));
  };

  const getInitials = (name) => {
    if (!name) return "?";
    const parts = name.split(" ");
    if (parts.length >= 2) {
      return parts[0][0] + parts[1][0];
    }
    return name.substring(0, 2);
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

  const adminWhatsAppUrl = createAdminWhatsAppUrl(
    "Halo MS Computer, saya ingin bertanya tentang layanan service dan maintenance."
  );

  // Data informasi layanan yang sesuai dengan sistem
  const serviceInfo = {
    title: "Service",
    description: "Layanan Service merupakan layanan perbaikan perangkat yang dilakukan di toko MS Computer. Pelanggan dapat membawa laptop, komputer, maupun printer yang mengalami kendala untuk dilakukan pemeriksaan oleh teknisi. Setelah proses diagnosis selesai, pelanggan akan mendapatkan informasi mengenai kerusakan, estimasi biaya, serta perkiraan waktu pengerjaan sebelum proses perbaikan dilakukan.",
    suitableFor: "Layanan ini cocok bagi pelanggan yang mengalami kerusakan perangkat keras maupun perangkat lunak, membutuhkan penggantian komponen, instalasi ulang sistem operasi, pembersihan virus, upgrade perangkat, maupun penanganan masalah lainnya yang memerlukan pemeriksaan langsung oleh teknisi.",
    dataRequired: [
      "Nama lengkap",
      "Nomor telepon yang dapat dihubungi",
      "Jenis perangkat",
      "Merek perangkat",
      "Deskripsi kerusakan atau kendala yang dialami",
      "Informasi tambahan yang dapat membantu teknisi dalam melakukan diagnosis awal"
    ],
    devices: [
      { name: "Laptop", description: "Berbagai merek dan tipe" },
      { name: "Komputer Desktop", description: "PC dari berbagai merek" },
      { name: "Printer", description: "Semua jenis dan merek printer" }
    ],
    process: [
      "Isi form pengajuan service online",
      "Bawa perangkat ke toko MS Computer",
      "Teknisi melakukan diagnosis dan perbaikan",
      "Notifikasi selesai dan pembayaran"
    ],
    benefits: [
      "Pemeriksaan awal perangkat",
      "Konsultasi terkait kerusakan",
      "Estimasi biaya yang transparan",
      "Penanganan langsung oleh teknisi yang berpengalaman",
      "Proses dilakukan dengan mengutamakan kualitas pelayanan dan kepuasan pelanggan"
    ]
  };

  const maintenanceInfo = {
    title: "Maintenance",
    description: "Layanan Maintenance merupakan layanan kunjungan teknisi langsung ke lokasi pelanggan untuk melakukan instalasi, perbaikan, maupun perawatan perangkat komputer. Layanan ini dirancang untuk membantu sekolah, kantor, instansi, maupun perusahaan yang membutuhkan dukungan teknis tanpa harus membawa perangkat ke toko.",
    additionalDescription: "Melalui layanan maintenance, pelanggan dapat memperoleh bantuan teknis secara langsung di lokasi sehingga proses penanganan perangkat menjadi lebih praktis dan efisien, terutama untuk perangkat yang digunakan dalam jumlah banyak atau terhubung dalam satu jaringan kerja.",
    dataRequired: [
      "Nama instansi atau perusahaan",
      "Nama penanggung jawab",
      "Nomor telepon yang dapat dihubungi",
      "Alamat lengkap lokasi maintenance",
      "Jumlah perangkat yang akan ditangani",
      "Jenis layanan yang dibutuhkan",
      "Deskripsi kebutuhan atau kendala yang sedang dialami"
    ],
    devices: [
      { name: "Laptop", description: "Berbagai merek untuk kebutuhan instansi" },
      { name: "Komputer Desktop", description: "PC Desktop untuk kantor dan instansi" },
      { name: "Printer", description: "Printer kantor dan multifungsi" }
    ],
    categories: [
      {
        name: "Instalasi",
        description: "Layanan instalasi mencakup pemasangan dan konfigurasi sistem operasi, aplikasi, perangkat jaringan, printer, maupun perangkat pendukung lainnya agar siap digunakan sesuai kebutuhan pengguna.",
        icon: <FaLaptop />
      },
      {
        name: "Perbaikan",
        description: "Layanan perbaikan ditujukan untuk menangani berbagai kerusakan perangkat keras maupun perangkat lunak secara langsung di lokasi pelanggan, termasuk troubleshooting sistem, jaringan, dan perangkat pendukung.",
        icon: <FaWrench />
      },
      {
        name: "Perawatan",
        description: "Layanan perawatan dilakukan untuk menjaga kondisi perangkat tetap optimal melalui pembersihan perangkat, pemeriksaan kondisi hardware, pembaruan sistem, optimasi performa, dan tindakan pencegahan kerusakan lainnya.",
        icon: <FaCogs />
      }
    ],
    process: [
      "Setelah formulir dikirim, tim MS Computer akan melakukan verifikasi data dan kebutuhan pelanggan",
      "Selanjutnya teknisi akan menjadwalkan kunjungan sesuai waktu yang disepakati",
      "Setelah pekerjaan selesai, pelanggan akan menerima laporan hasil pekerjaan yang telah dilakukan"
    ],
    benefits: [
      "Membantu menjaga perangkat tetap berfungsi secara optimal",
      "Mengurangi risiko kerusakan mendadak",
      "Meningkatkan produktivitas kerja",
      "Memberikan kemudahan karena teknisi datang langsung ke lokasi pelanggan"
    ]
  };

  return (
    <div className="wrapper">

      {/* HERO */}
      <section className="hero">
        <span className="badge">PREMIUM DEVICE CARE</span>

        <h1>
          Service <br />
          Hardware <br />
          <span className="blue">Mudah & Cepat</span>
        </h1>

        <p>
          Kami menghadirkan standar baru dalam perawatan komputer.
          Dari perbaikan hardware hingga optimasi software,
          semua ditangani oleh ahli bersertifikat.
        </p>

        <button className="btn-primary" onClick={handleAjukanService}>
          Ajukan Service
        </button>
      </section>

      {/* INFO CARD */}
      <section className="section">
        <div className="info-card-new">

          <div className="info-icon-new">
            <FaStore />
          </div>

          <div className="info-text-new">
            <h3>Pusat Service Terpercaya</h3>
            <p>Melayani ribuan pelanggan sejak 2005 dengan garansi resmi.</p>
          </div>

        </div>
      </section>

      {/* LAYANAN */}
      <section className="layanan">
        <div className="layanan-header">
          <span className="label">PILIHAN LAYANAN</span>
          <h2>Solusi Terbaik</h2>
        </div>

        <div className="layanan-list">

          <div className={`card service ${activeCard === 'service' ? 'active' : ''}`}>
            <div className="icon-box">
              <FaTools />
            </div>
            <div>
              <h4>Service</h4>
              <p>Perbaikan hardware & penggantian part.</p>
            </div>
            <button
              className="info-btn"
              onClick={() => setShowServiceModal(true)}
              title="Info lengkap layanan Service"
            >
              <FaInfoCircle />
            </button>
          </div>

          <div className={`card maintenance ${activeCard === 'maintenance' ? 'active' : ''}`}>
            <div className="icon-box light">
              <FaCogs />
            </div>
            <div>
              <h4>Maintenance</h4>
              <p>Pembersihan debu, pasta & optimasi OS.</p>
            </div>
            <button
              className="info-btn"
              onClick={() => setShowMaintenanceModal(true)}
              title="Info lengkap layanan Maintenance"
            >
              <FaInfoCircle />
            </button>
          </div>

        </div>
      </section>

      {/* STEPS */}
      <section className="steps">
        <h2>3 Langkah Mudah</h2>

        <div className="steps-list" ref={stepsScrollRef}>

          <div className="step-row">
            <div className="step-left">
              <span className="step-num" style={{ background: '#0060AD', color: '#fff' }}>1</span>
            </div>
            <div className="step-content">
              <h4>Pilih Layanan</h4>
              <p>Tentukan jenis kerusakan atau kebutuhan laptop Anda melalui katalog</p>
            </div>
          </div>

          <div className="step-row">
            <div className="step-left">
              <span className="step-num" style={{ background: '#68ABFF', color: '#002B52' }}>2</span>
            </div>
            <div className="step-content">
              <h4>Isi Form</h4>
              <p>Lengkapi data diri dan spesifikasi laptop untuk penanganan yang tepat</p>
            </div>
          </div>

          <div className="step-row">
            <div className="step-left">
              <span className="step-num" style={{ background: '#D8E3F8', color: '#475263' }}>3</span>
            </div>
            <div className="step-content">
              <h4>Tunggu Proses</h4>
              <p>Teknisi kami akan segera menghubungi Anda untuk estimasi dan proses pengerjaan selanjutnya</p>
            </div>
          </div>

        </div>
      </section>

      {/* TESTIMONI */}
      <section className="section">
        <h2>Ulasan Pelanggan</h2>

        {loadingReviews ? (
          <p style={{ textAlign: 'center', color: '#64748b' }}>Memuat ulasan...</p>
        ) : reviews.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#64748b' }}>Belum ada ulasan</p>
        ) : (
          <div className="testi-wrapper" ref={scrollRef}>
            {reviews.slice(0, 5).map((review) => (
              <div className="testimonial" key={review.id}>
                <div className="stars">
                  {renderStars(review.rating)}
                </div>

                <p className="review">
                  "{review.komentar}"
                </p>

                <div className="user">
                  <div className="user-avatar">
                    {getInitials(review.user_name)}
                  </div>
                  <div>
                    <span className="user-name">{review.user_name}</span>
                    <span className="user-date">{review.created_at}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* MAP */}
      <section className="section">
        <h2>Kunjungi Kami</h2>

        <div className="map-card">

          <div className="map">
            <iframe src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3965.632813227201!2d106.79171137586916!3d-6.3118736617702424!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x2e69ef88e3b53583%3A0xa95807324461ca9e!2sMs%20Computer%20Pondok%20Labu!5e0!3m2!1sid!2sid!4v1777597447680!5m2!1sid!2sid" width="600" height="450" style={{ border: 0 }} allowFullScreen="" loading="lazy" referrerPolicy="no-referrer-when-downgrade"></iframe>
          </div>

          <div className="map-info">
            <h4>MS Computer Pondok Labu</h4>
            <p>Jl. Margasatwa Raya Baru No.28, RT.4/RW.1, Pd. Labu, Kec. Cilandak, Kota Jakarta Selatan, Daerah Khusus Ibukota Jakarta 12450.</p>
          </div>

        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">

        <div className="footer-top">
          <div className="footer-logo">
            <img src={LogoMS} alt="logo" />
            <span>MS Computer</span>
          </div>

          <p className="footer-desc">
            Solusi digital untuk perangkat Anda.
          </p>
        </div>

        {/* 🔥 2 KOLOM */}
        <div className="footer-middle">

          {/* TAUTAN */}
          <div className="footer-links">
            <h5>TAUTAN</h5>
            <a href="#">Tentang Kami</a>
            <a href="#">Layanan</a>
            <a href="#">Harga</a>
            <a href="#">Hubungi Kami</a>
          </div>

          {/* SOSIAL */}
          <div className="footer-social">
            <h5>SOSIAL</h5>

            <div className="social-icons">
              <div className="social-icon">
                <FaShareAlt />
              </div>

              <div className="social-icon">
                <FaGlobe />
              </div>

              <div className="social-icon">
                <FaEnvelope />
              </div>
            </div>
          </div>

        </div>

        <div className="footer-bottom">
          <small>©2026 MS Computer. All rights reserved.</small>
        </div>

      </footer>

      <a
        href={adminWhatsAppUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="wa-fab"
        aria-label="Tanya layanan via WhatsApp"
      >
        <FaWhatsapp />
      </a>

      {/* SERVICE MODAL */}
      {showServiceModal && (
        <div className="modal-overlay" onClick={() => setShowServiceModal(false)}>
          <div className="modal-content service-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                <FaTools className="modal-icon" />
                <h3>{serviceInfo.title}</h3>
              </div>
              <button
                className="modal-close"
                onClick={() => setShowServiceModal(false)}
              >
                <FaTimes />
              </button>
            </div>

            <div className="modal-body">
              <div className="service-description">
                <p>{serviceInfo.description}</p>
                <p style={{ marginTop: '12px' }}>{serviceInfo.suitableFor}</p>
              </div>

              <div className="service-location">
                <div className="location-badge">
                  <FaMapMarkerAlt />
                  <span>Datang langsung ke toko</span>
                </div>
              </div>

              <div className="service-section">
                <h4>Data yang Perlu Diisi Saat Pengajuan:</h4>
                <ul>
                  {serviceInfo.dataRequired.map((req, index) => (
                    <li key={index}>
                      <FaCheckCircle className="check-icon" />
                      {req}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="service-section">
                <h4>Perangkat yang Dilayani:</h4>
                <div className="devices-grid">
                  {serviceInfo.devices.map((device, index) => (
                    <div key={index} className="device-item">
                      <div>
                        <strong>{device.name}</strong>
                        <p>{device.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="service-section">
                <h4>Alur Pengajuan Service:</h4>
                <div className="process-steps">
                  {serviceInfo.process.map((step, index) => (
                    <div key={index} className="process-step">
                      <span className="step-number">{index + 1}</span>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="service-section">
                <h4>Keuntungan Layanan Service:</h4>
                <div className="included-benefits">
                  {serviceInfo.benefits.map((benefit, index) => (
                    <div key={index} className="benefit-item">
                      <FaCheckCircle className="benefit-icon" />
                      {benefit}
                    </div>
                  ))}
                </div>
              </div>



              <div className="modal-footer">
                <button
                  className="btn-primary-modal"
                  onClick={() => {
                    setShowServiceModal(false);
                    handleAjukanService();
                  }}
                >
                  Ajukan Service Sekarang
                </button>
                <a
                  href={adminWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary-modal"
                >
                  <FaWhatsapp /> Tanya via WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MAINTENANCE MODAL */}
      {showMaintenanceModal && (
        <div className="modal-overlay" onClick={() => setShowMaintenanceModal(false)}>
          <div className="modal-content maintenance-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                <FaCogs className="modal-icon" />
                <h3>{maintenanceInfo.title}</h3>
              </div>
              <button
                className="modal-close"
                onClick={() => setShowMaintenanceModal(false)}
              >
                <FaTimes />
              </button>
            </div>

            <div className="modal-body">
              <div className="maintenance-description">
                <p>{maintenanceInfo.description}</p>
                <p style={{ marginTop: '12px' }}>{maintenanceInfo.additionalDescription}</p>
              </div>

              <div className="maintenance-location">
                <div className="location-badge maintenance">
                  <FaMapMarkerAlt />
                  <span>Teknisi datang ke lokasi Anda</span>
                </div>
                <div className="location-badge maintenance">
                  <FaClock />
                  <span>Khusus instansi & perusahaan</span>
                </div>
              </div>

              <div className="service-section">
                <h4>Data yang Perlu Diisi Saat Pengajuan:</h4>
                <ul>
                  {maintenanceInfo.dataRequired.map((req, index) => (
                    <li key={index}>
                      <FaCheckCircle className="check-icon" />
                      {req}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="service-section">
                <h4>Perangkat yang Dilayani:</h4>
                <div className="devices-grid">
                  {maintenanceInfo.devices.map((device, index) => (
                    <div key={index} className="device-item">
                      <div>
                        <strong>{device.name}</strong>
                        <p>{device.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="service-section">
                <h4>Jenis Layanan Maintenance:</h4>
                <div className="categories-grid">
                  {maintenanceInfo.categories.map((category, index) => (
                    <div key={index} className="category-card">
                      <div className="category-header">
                        <div className="category-icon">
                          {category.icon}
                        </div>
                        <h5>{category.name}</h5>
                      </div>
                      <p className="category-desc">{category.description}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="service-section">
                <h4>Alur Pengajuan Maintenance:</h4>
                <div className="process-steps maintenance">
                  {maintenanceInfo.process.map((step, index) => (
                    <div key={index} className="process-step">
                      <span className="step-number maintenance">{index + 1}</span>
                      <span>{step}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="service-section">
                <h4>Keuntungan Layanan Maintenance:</h4>
                <div className="included-benefits">
                  {maintenanceInfo.benefits.map((benefit, index) => (
                    <div key={index} className="benefit-item">
                      <FaCheckCircle className="benefit-icon" />
                      {benefit}
                    </div>
                  ))}
                </div>
              </div>



              <div className="modal-footer">
                <button
                  className="btn-primary-modal maintenance"
                  onClick={() => {
                    setShowMaintenanceModal(false);
                    handleAjukanService();
                  }}
                >
                  Ajukan Maintenance
                </button>
                <a
                  href={createAdminWhatsAppUrl("Halo, saya ingin konsultasi untuk layanan maintenance on-site untuk instansi. Mohon info lebih lanjut.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary-modal"
                >
                  <FaWhatsapp /> Konsultasi WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
