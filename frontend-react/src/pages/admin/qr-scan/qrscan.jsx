import { useEffect, useRef, useState } from "react";
import { MdPerson, MdLaptop } from "react-icons/md";
import jsQR from "jsqr";
import axiosInstance from "../../../utils/axios";
import { API_ENDPOINTS } from "../../../config/api";
import "./qrscan.css";

const pickValue = (...values) => {
  return values.find((value) => value !== undefined && value !== null && value !== "");
};

const normalizeServicePayload = (payload) => {
  return payload?.service || payload?.data?.service || payload?.data || payload || null;
};

const getServiceIdentifier = (service) => {
  return pickValue(service?.kode_service, service?.service_code, service?.code, service?.id_service, service?.id, "-");
};

const getServicePrimaryKey = (service) => {
  return pickValue(service?.id_service, service?.id);
};

const getCustomerName = (service) => {
  return pickValue(
    service?.user?.nm_user,
    service?.customer?.nm_user,
    service?.pelanggan?.nm_user,
    service?.nm_user,
    service?.nama_pelanggan,
    "-"
  );
};

const getHardwareName = (service) => {
  const deviceName = service?.device?.nama_device || service?.nama_device;
  if (deviceName && deviceName !== "-") return deviceName;

  return `${service?.merek || ""} ${service?.tipe || ""}`.trim() || service?.perangkat || "-";
};

const getTechnicianName = (service) => {
  return pickValue(service?.technician?.nm_teknisi, service?.teknisi?.nm_teknisi, service?.nm_teknisi, "-");
};

const getPaymentDetails = (service) => {
  return service?.payment?.details || service?.payment_details || service?.details || [];
};

const getPaymentTotal = (service) => {
  const detailTotal = getPaymentDetails(service).reduce((total, item) => {
    return total + Number(item?.subtotal || item?.total || 0);
  }, 0);

  return Number(pickValue(service?.payment?.total, service?.total_biaya, service?.total_payment, detailTotal, 0));
};

const formatRupiah = (value) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(Number(value || 0));
};

const escapeHtml = (value) => {
  return String(value ?? "-")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
};

export default function QrScan() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const animationFrameRef = useRef(null);
  const streamRef = useRef(null);

  const [status, setStatus] = useState("Kamera belum dinyalakan");
  const [cameraActive, setCameraActive] = useState(false);
  const [scannedToken, setScannedToken] = useState(null);
  const [serviceData, setServiceData] = useState(null);
  const [scanError, setScanError] = useState(null);
  const [cameraError, setCameraError] = useState(null);

  const [pickupLoading, setPickupLoading] = useState(false);
  const [pickupSuccess, setPickupSuccess] = useState(false);
  const [pickupError, setPickupError] = useState(null);

  const stopCamera = () => {
    console.log("stopCamera called");

    // Stop animation frame first
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
      console.log("Animation frame cancelled");
    }

    // Stop all media tracks
    if (streamRef.current) {
      console.log("Stopping stream tracks:", streamRef.current.getTracks().length);
      streamRef.current.getTracks().forEach((track) => {
        console.log("Stopping track:", track.kind, track.readyState);
        track.stop();
      });
      streamRef.current = null;
    }

    // Clear and pause video
    if (videoRef.current) {
      console.log("Clearing video source");
      videoRef.current.srcObject = null;
      videoRef.current.pause();
      videoRef.current.load(); // Force reload to clear any cached stream
    }
  };

  const toggleCamera = () => {
    console.log("toggleCamera called, current cameraActive:", cameraActive);

    if (cameraActive) {
      console.log("Turning camera OFF");
      stopCamera();
      setCameraActive(false);
      setCameraError(null);
      setStatus("⚫ Kamera dimatikan");
    } else {
      console.log("Turning camera ON");

      // Check browser support
      const isSecure = window.location.protocol === 'https:' ||
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1';
      const hasGetUserMedia = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);

      console.log("Browser support check - isSecure:", isSecure, "hasGetUserMedia:", hasGetUserMedia);
      console.log("Current URL:", window.location.href);

      if (!hasGetUserMedia) {
        setCameraError(`Browser tidak mendukung akses kamera. 
                        Gunakan Chrome, Firefox, atau Edge terbaru.
                        Current protocol: ${window.location.protocol}`);
        return;
      }

      if (!isSecure) {
        setCameraError(`⚠️ MASALAH KEAMANAN: Akses kamera memerlukan HTTPS atau localhost.
                        
        SOLUSI:
        1. Akses dengan: https://your-domain.test (jika SSL sudah setup)
        2. Atau gunakan: http://localhost:port
        3. Atau setup SSL di Laragon
        
        URL saat ini: ${window.location.href}
        Protocol: ${window.location.protocol}`);
        return;
      }

      setCameraActive(true);
      setCameraError(null);
    }
  };

  // Main camera effect
  useEffect(() => {
    let isMounted = true;

    const startCamera = async () => {
      try {
        setStatus("🔄 Meminta akses kamera...");
        setCameraError(null);

        console.log("Starting camera, cameraActive:", cameraActive);

        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error("Browser tidak mendukung akses kamera");
        }

        // Simple constraints first
        let constraints = { video: true };

        console.log("Getting user media...");
        const stream = await navigator.mediaDevices.getUserMedia(constraints);

        // Check if component is still mounted and camera should be active
        if (!isMounted || !cameraActive) {
          console.log("Component unmounted or camera turned off, stopping stream");
          stream.getTracks().forEach(track => track.stop());
          return;
        }

        console.log("Stream obtained, setting up video");
        streamRef.current = stream;

        if (videoRef.current) {
          videoRef.current.srcObject = stream;

          // Use onloadedmetadata directly on video element
          videoRef.current.onloadedmetadata = () => {
            console.log("Video metadata loaded");
            if (!isMounted || !cameraActive || !videoRef.current) return;

            videoRef.current.play().then(() => {
              console.log("Video playing successfully");
              setStatus("🔴 LIVE CAMERA: ACTIVE");

              const scanFrame = () => {
                if (!isMounted || !videoRef.current || !canvasRef.current || !cameraActive) {
                  console.log("Stopping scan frame");
                  return;
                }

                const video = videoRef.current;
                const canvas = canvasRef.current;

                if (video.readyState === video.HAVE_ENOUGH_DATA) {
                  canvas.height = video.videoHeight;
                  canvas.width = video.videoWidth;
                  const ctx = canvas.getContext('2d');
                  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
                  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                  const code = jsQR(imageData.data, imageData.width, imageData.height);

                  if (code && !scannedToken) {
                    setScannedToken(code.data);
                  }
                }

                if (isMounted && cameraActive) {
                  animationFrameRef.current = requestAnimationFrame(scanFrame);
                }
              };

              animationFrameRef.current = requestAnimationFrame(scanFrame);
            }).catch((playErr) => {
              console.error("Video play error:", playErr);
              setStatus("❌ Gagal memutar video kamera");
              setCameraError("Gagal memutar video kamera. Coba refresh halaman.");
              setCameraActive(false);
            });
          };

          videoRef.current.onerror = (videoErr) => {
            console.error("Video error:", videoErr);
            setStatus("❌ Error pada video kamera");
            setCameraError("Error pada video kamera");
            setCameraActive(false);
          };
        }
      } catch (err) {
        console.error("Camera access error:", err);

        let errorMessage = "❌ Kamera gagal diakses";
        let userMessage = "Gagal mengakses kamera";

        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          errorMessage = "❌ Akses kamera ditolak";
          userMessage = "Akses kamera ditolak. Silakan izinkan akses kamera di pengaturan browser dan refresh halaman.";
        } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          errorMessage = "❌ Kamera tidak ditemukan";
          userMessage = "Kamera tidak ditemukan. Pastikan kamera terpasang dan berfungsi dengan baik.";
        } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
          errorMessage = "❌ Kamera sedang digunakan";
          userMessage = "Kamera sedang digunakan oleh aplikasi lain. Tutup aplikasi lain yang menggunakan kamera.";
        } else if (err.name === 'OverconstrainedError') {
          errorMessage = "❌ Kamera tidak mendukung";
          userMessage = "Kamera tidak mendukung pengaturan yang diminta. Coba gunakan kamera lain.";
        } else if (err.message?.includes("tidak mendukung")) {
          errorMessage = "❌ Browser tidak kompatibel";
          userMessage = "Browser tidak mendukung akses kamera. Gunakan Chrome, Firefox, atau Edge terbaru.";
        } else {
          userMessage = `Gagal mengakses kamera: ${err.message || 'Error tidak dikenal'}`;
        }

        if (isMounted) {
          setStatus(errorMessage);
          setCameraError(userMessage);
          setCameraActive(false);
        }
      }
    };

    if (cameraActive) {
      console.log("Camera should be active, starting...");
      startCamera();
    } else {
      console.log("Camera should be inactive, stopping...");
      stopCamera();
    }

    // Cleanup function
    return () => {
      console.log("useEffect cleanup");
      isMounted = false;
      stopCamera();
    };
  }, [cameraActive]);

  // Component unmount cleanup
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // QR scan effect
  useEffect(() => {
    if (!scannedToken) return;

    const scanQR = async () => {
      try {
        setScanError(null);

        const res = await axiosInstance.post(
          API_ENDPOINTS.ADMIN.QR_SCAN,
          { token: scannedToken }
        );

        const data = normalizeServicePayload(res.data);
        setServiceData(data);

        setTimeout(() => {
          handlePrint(data);
        }, 500);

      } catch (err) {
        setScanError('QR tidak valid atau sudah digunakan');
        setServiceData(null);
      }
    };

    scanQR();
  }, [scannedToken]);

  const handlePickup = async () => {
    if (!serviceData) return;
    const serviceId = getServicePrimaryKey(serviceData);

    if (!serviceId) {
      setPickupError("ID service tidak ditemukan");
      return;
    }

    setPickupLoading(true);
    try {
      await axiosInstance.post(API_ENDPOINTS.ADMIN.SERVICE_PICKUP(serviceId));
      setPickupSuccess(true);
      handlePrint(serviceData);
      setTimeout(() => {
        setServiceData(null);
        setScannedToken(null);
        setPickupSuccess(false);
      }, 3000);
    } catch (err) {
      setPickupError(err.response?.data?.message || 'Gagal konfirmasi pickup');
    } finally {
      setPickupLoading(false);
    }
  };

  const handleScanUlang = () => {
    setServiceData(null);
    setScannedToken(null);
    setScanError(null);
    setPickupSuccess(false);
  };

  const handlePrint = (dataToPrint = serviceData) => {
    if (!dataToPrint) return;

    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const now = new Date();
    const datePart = now.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    const timePart = now.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    }).replace('.', ':');

    const fullDate = `${datePart} pukul ${timePart}`;

    const serviceIdentifier = getServiceIdentifier(dataToPrint);
    const customerName = getCustomerName(dataToPrint);
    const hardwareName = getHardwareName(dataToPrint);
    const complaint = pickValue(dataToPrint.keluhan, dataToPrint.complaint, "-");
    const technicianName = getTechnicianName(dataToPrint);
    const paymentDetails = getPaymentDetails(dataToPrint);
    const paymentTotal = getPaymentTotal(dataToPrint);
    const paymentRows = paymentDetails.length
      ? paymentDetails.map((item) => {
        const name = pickValue(item.keterangan, item.kategori_biaya, item.nama_biaya, "Biaya servis");
        const qty = Number(item.qty || 1);
        const price = Number(item.price || item.harga || item.subtotal || 0);
        const subtotal = Number(item.subtotal || price * qty);

        return `
            <div class="cost-row">
              <div class="cost-name">
                <span>${escapeHtml(name)}</span>
                <small>${qty} x ${escapeHtml(formatRupiah(price))}</small>
              </div>
              <span class="cost-value">${escapeHtml(formatRupiah(subtotal))}</span>
            </div>
        `;
      }).join("")
      : `
            <div class="cost-row">
              <div class="cost-name">
                <span>Biaya servis</span>
                <small>1 x ${escapeHtml(formatRupiah(paymentTotal))}</small>
              </div>
              <span class="cost-value">${escapeHtml(formatRupiah(paymentTotal))}</span>
            </div>
        `;

    const htmlContent = `
      <html>
        <head>
          <title>Struk Servis - ${escapeHtml(serviceIdentifier)}</title>
          <style>
            @page { size: 58mm auto; margin: 0; }
            * { box-sizing: border-box; }
            body { 
              font-family: 'Courier New', Courier, monospace; 
              width: 54mm; 
              max-width: 54mm;
              margin: 0 auto; 
              padding: 3mm 2mm; 
              color: #000; 
              background: #fff;
              line-height: 1.35;
              overflow-wrap: anywhere;
            }
            .header { text-align: center; border-bottom: 1px dashed #000; padding-bottom: 8px; margin-bottom: 10px; }
            .header h2 { margin: 0; font-size: 16px; text-transform: uppercase; }
            .header p { margin: 2px 0; font-size: 10px; }
            .content { font-size: 10.5px; }
            .row { display: grid; grid-template-columns: 58px minmax(0, 1fr); align-items: start; margin-bottom: 5px; column-gap: 4px; }
            .label { font-weight: normal; }
            .value { min-width: 0; font-weight: bold; text-align: left; word-wrap: break-word; overflow-wrap: break-word; }
            .divider { border-top: 1px dashed #000; margin: 9px 0; }
            .section-title { font-weight: bold; text-transform: uppercase; margin-bottom: 6px; }
            .cost-row { display: grid; grid-template-columns: minmax(0, 1fr) 68px; align-items: start; gap: 5px; margin-bottom: 7px; }
            .cost-name { flex: 1; min-width: 0; }
            .cost-name span { display: block; font-weight: bold; overflow-wrap: anywhere; }
            .cost-name small { display: block; font-size: 9px; margin-top: 2px; }
            .cost-value { text-align: right; font-weight: bold; white-space: nowrap; }
            .total-row { display: grid; grid-template-columns: minmax(0, 1fr) 82px; gap: 5px; font-size: 12px; font-weight: 900; }
            .total-row span:last-child { text-align: right; white-space: nowrap; }
            .footer { text-align: center; margin-top: 16px; font-size: 10px; }
            .footer p { margin: 3px 0; }
            @media print {
              body { width: 54mm; max-width: 54mm; padding: 3mm 2mm; margin: 0 auto; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h2>MS KOMPUTER</h2>
            <p>Admin Command Center</p>
            <p>${fullDate}</p>
          </div>
          <div class="content">
            <div class="row">
              <span class="label">ID Servis:</span>
              <span class="value">${escapeHtml(serviceIdentifier)}</span>
            </div>
            <div class="row">
              <span class="label">Pelanggan:</span>
              <span class="value">${escapeHtml(customerName)}</span>
            </div>
            <div class="divider"></div>
            <div class="row">
              <span class="label">Perangkat:</span>
              <span class="value">${escapeHtml(hardwareName)}</span>
            </div>
            <div class="row">
              <span class="label">Keluhan:</span>
              <span class="value">${escapeHtml(complaint)}</span>
            </div>
            <div class="row">
              <span class="label">Teknisi:</span>
              <span class="value">${escapeHtml(technicianName)}</span>
            </div>
            <div class="divider"></div>
            <div class="section-title">Rincian Biaya</div>
            ${paymentRows}
            <div class="divider"></div>
            <div class="total-row">
              <span>TOTAL</span>
              <span>${escapeHtml(formatRupiah(paymentTotal))}</span>
            </div>
            <div class="divider"></div>
            <div class="row" style="font-size: 12px;">
              <span class="label">STATUS:</span>
              <span class="value" style="font-weight: 900;">DIAMBIL</span>
            </div>
          </div>
          <div class="footer">
            <p>Terima kasih telah mempercayakan</p>
            <p>servis perangkat Anda kepada kami.</p>
            <p style="margin-top: 10px;">Simpan struk ini sebagai bukti pengambilan</p>
          </div>
        </body>
      </html>
    `;

    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();

    printWindow.onload = () => {
      printWindow.print();
      setTimeout(() => {
        printWindow.close();
      }, 500);
    };
  };

  return (
    <div className="qr-adm-container">
      <div className="qr-adm-wrapper">

        {/* ===== HEADER ===== */}
        <div className="qr-header-content">
          <h1>Scan QR Pengambilan</h1>
          <p>Verifikasi identitas pelanggan dan selesaikan proses pengambilan perangkat.</p>
        </div>

        <div className="qr-main-grid">
          {/* LEFT: CAMERA */}
          <div className="qr-camera-section">
            <div className="camera-card-adm">
              <div className="camera-box">
                <video ref={videoRef} autoPlay playsInline muted />
                {!cameraActive && <div className="cam-off-overlay">Kamera Mati</div>}
              </div>
              <canvas ref={canvasRef} style={{ display: 'none' }} />
              <div className="cam-actions">
                <button className={`btn-cam-toggle ${cameraActive ? 'on' : ''}`} onClick={toggleCamera}>
                  {cameraActive ? '⏸ MATIKAN KAMERA' : '▶ NYALAKAN KAMERA'}
                </button>
                <div className="cam-status-text">{status}</div>
                {cameraError && (
                  <div className="cam-error-message" style={{
                    backgroundColor: '#fee2e2',
                    color: '#dc2626',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    marginTop: '8px',
                    fontSize: '12px',
                    lineHeight: '1.4',
                    border: '1px solid #fecaca'
                  }}>
                    {cameraError}
                  </div>
                )}
              </div>
            </div>

            <div className="qr-warning-box">
              <h4>⚠️ Perhatian</h4>
              <p>Pastikan invoice telah ditandatangani dan pembayaran lunas.</p>
            </div>
          </div>

          {/* RIGHT: DATA */}
          <div className="qr-data-section">
            {serviceData ? (
              <div className="qr-info-card">
                {pickupSuccess && <div className="msg-success">✅ Berhasil Diambil!</div>}
                {pickupError && <div className="msg-error">❌ {pickupError}</div>}

                <div className="qr-card-header">
                  <div className="header-top-row">
                    <span className="id-label">SERVICE IDENTIFIER</span>
                    <div className="badge-selesai">SELESAI</div>
                  </div>
                  <h2 className="id-value">{getServiceIdentifier(serviceData)}</h2>
                </div>

                <div className="qr-data-row">
                  <div className="qr-icon-circle"><MdPerson /></div>
                  <div className="qr-text">
                    <span>Nama Pelanggan</span>
                    <b>{getCustomerName(serviceData)}</b>
                  </div>
                </div>

                <div className="qr-data-row">
                  <div className="qr-icon-circle"><MdLaptop /></div>
                  <div className="qr-text">
                    <span>Hardware Profile</span>
                    <b>
                      {getHardwareName(serviceData)}
                    </b>
                    <small>Keluhan: {serviceData.keluhan || '-'}</small>
                  </div>
                </div>

                <div className="qr-details-box">
                  <div className="det-row"><span>Teknisi</span><b>{getTechnicianName(serviceData) || 'Belum ada'}</b></div>
                  <div className="det-row">
                    <span>Selesai Pada</span>
                    <b>
                      {(() => {
                        const finishProgress = serviceData.progress?.find(p =>
                          p.status?.toLowerCase() === 'selesai' ||
                          p.status?.toLowerCase() === 'completed'
                        );
                        const date = finishProgress?.created_at || serviceData.created_at;
                        return date ? new Date(date).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        }) : '-';
                      })()}
                    </b>
                  </div>
                </div>

                <div className="qr-card-actions">
                  <button className="btn-confirm-pickup" onClick={handlePickup} disabled={pickupLoading}>
                    {pickupLoading ? 'MEMPROSES...' : 'KONFIRMASI PENGAMBILAN'}
                  </button>
                </div>
              </div>
            ) : scanError ? (
              <div className="qr-info-card error">
                <p>❌ {scanError}</p>
                <button className="btn-retry" onClick={handleScanUlang}>SCAN ULANG</button>
              </div>
            ) : null}
          </div>
        </div>

      </div>
    </div>
  );
}