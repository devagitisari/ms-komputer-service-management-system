import { useState, useEffect } from "react";
import "./laporan.css";
import axiosInstance from "../../../utils/axios";
import { API_ENDPOINTS } from "../../../config/api";
import { FaFileExcel, FaFilePdf } from "react-icons/fa";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function Laporan() {
  const [summary, setSummary] = useState(null);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [halamanAktif, setHalamanAktif] = useState(1);
  const dataPerHalaman = 5;

  const fetchAll = async (start, end) => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (start) params.start_date = start;
      if (end) params.end_date = end;

      const [summaryRes, servicesRes] = await Promise.all([
        axiosInstance.get(API_ENDPOINTS.ADMIN.REPORTS_SUMMARY, { params }),
        axiosInstance.get(API_ENDPOINTS.ADMIN.REPORTS_SERVICES, { params }),
      ]);

      setSummary(summaryRes.data?.data ?? summaryRes.data);
      setServices(servicesRes.data?.data ?? servicesRes.data ?? []);
    } catch (err) {
      setError("Gagal memuat laporan");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Fungsi untuk memproses data grafik dari services
  const processChartData = (servicesData) => {
    if (!servicesData || servicesData.length === 0) {
      setChartData([]);
      setRevenueData([]);
      return;
    }

    // Group by date untuk volume service
    const volumeByDate = {};
    const revenueByDate = {};

    servicesData.forEach((item) => {
      const date = item.created_at ? new Date(item.created_at).toLocaleDateString("id-ID") : "Unknown";

      // Volume service
      volumeByDate[date] = (volumeByDate[date] || 0) + 1;

      // Revenue
      const amount = item.payment?.total || 0;
      revenueByDate[date] = (revenueByDate[date] || 0) + Number(amount);
    });

    // Convert ke array format untuk chart
    const volumeChart = Object.entries(volumeByDate).map(([date, count]) => ({
      date,
      volume: count,
    }));

    const revenueChart = Object.entries(revenueByDate).map(([date, revenue]) => ({
      date,
      revenue: Math.round(revenue),
    }));

    setChartData(volumeChart);
    setRevenueData(revenueChart);
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const handleFilterReset = () => {
    setStartDate("");
    setEndDate("");
    setHalamanAktif(1);
    fetchAll("", "");
  };

  // Label rentang tanggal untuk nama file dan header dokumen
  const dateLabel = startDate && endDate
    ? `${startDate}_sd_${endDate}`
    : startDate
    ? `ab_${startDate}`
    : endDate
    ? `sd_${endDate}`
    : "semua";

  const namaFile = `Laporan-MSKomputer_${dateLabel}`;

  const headerPeriode = startDate || endDate
    ? `Periode: ${startDate || "awal"} s/d ${endDate || "sekarang"}`
    : "Periode: Semua data";

  const handleExportPDF = () => {
    const doc = new jsPDF({ orientation: "landscape" });

    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text("Laporan Operasional — MS Komputer", 14, 16);

    doc.setFontSize(9);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(100);
    doc.text(headerPeriode, 14, 23);
    doc.text(`Total transaksi: ${services.length}`, 14, 29);
    doc.text(
      `Dicetak: ${new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}`,
      14, 35
    );

    autoTable(doc, {
      startY: 40,
      head: [["ID Transaksi", "Jenis Layanan", "Tanggal", "Status", "Biaya"]],
      body: services.map((item) => [
        `#${item.kode_service || item.id_service}`,
        item.jenis_layanan || "-",
        formatDate(item.created_at),
        item.status || "-",
        item.payment?.total ? formatCurrency(item.payment.total) : "-",
      ]),
      styles: { fontSize: 9, cellPadding: 4 },
      headStyles: { fillColor: [30, 30, 30], textColor: 255, fontStyle: "bold" },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      columnStyles: { 4: { halign: "right" } },
    });

    doc.save(`${namaFile}.pdf`);
  };

  const handleExportExcel = () => {
    const rows = services.map((item) => ({
      "ID Transaksi": `#${item.kode_service || item.id_service}`,
      "Jenis Layanan": item.jenis_layanan || "-",
      "Tanggal": formatDate(item.created_at),
      "Status": item.status || "-",
      "Biaya (IDR)": Number(item.payment?.total) || 0,
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    ws["!cols"] = [
      { wch: 18 }, { wch: 20 }, { wch: 16 }, { wch: 14 }, { wch: 18 },
    ];
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Laporan");
    XLSX.writeFile(wb, `${namaFile}.xlsx`);
  };

  const getStatusBadgeClass = (status) => {
    if (!status) return "badge-laporan";
    const s = status.toLowerCase();
    if (s === "selesai" || s === "completed" || s === "done") return "badge-laporan success";
    if (s === "diambil" || s === "picked_up") return "badge-laporan picked-up";
    if (s === "ditolak" || s === "rejected") return "badge-laporan rejected";
    return "badge-laporan";
  };

  const formatCurrency = (amount) => {
    const numAmount = Number(amount) || 0;
    return `Rp ${numAmount.toLocaleString("id-ID")}`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  const totalData = services.length;
  const totalHalaman = Math.ceil(totalData / dataPerHalaman);

  const dataAwal =
    totalData === 0 ? 0 : (halamanAktif - 1) * dataPerHalaman + 1;

  const dataAkhir = Math.min(
    halamanAktif * dataPerHalaman,
    totalData
  );

  const currentTableData = services.slice(
    (halamanAktif - 1) * dataPerHalaman,
    halamanAktif * dataPerHalaman
  );

  return (
    <div className="laporan-adm-container">
      <div className="laporan-adm-wrapper">

        {/* ===== HEADER ===== */}
        <div className="laporan-header-content">
          <div className="header-left">
            <h1>Laporan Operasional</h1>
            <p>Analisis performa teknis dan pendapatan periode ini.</p>
          </div>

          <div className="date-filter-box">
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            <span className="dash">-</span>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            <button
              className="btn-terapkan-filter"
              onClick={() => {
                setHalamanAktif(1);
                fetchAll(startDate, endDate);
              }}
            >Terapkan</button>
            <button className="btn-reset-filter" onClick={handleFilterReset}>Reset</button>
          </div>
        </div>

        {/* ===== STATS ===== */}
        <div className="laporan-stats-grid">
          <div className="stat-card-adm">
            <span className="label-adm">TOTAL SERVICE</span>
            <h2>{loading ? "-" : (summary?.total_service ?? 0)}</h2>
            <p className="growth-adm">Periode terpilih</p>
          </div>

          <div className="stat-card-adm">
            <span className="label-adm">TOTAL MAINTENANCE</span>
            <h2>{loading ? "-" : (summary?.total_maintenance ?? 0)}</h2>
            <p className="growth-adm">Periode terpilih</p>
          </div>

          <div className="stat-card-adm highlight-adm">
            <span className="label-adm">TOTAL PENDAPATAN</span>
            <h2>
              {loading ? "-" : summary?.revenue ? formatCurrency(summary.revenue) : "Rp 0"}
            </h2>
            <p className="info-adm">Periode terpilih</p>
          </div>
        </div>

        {/* ===== TABLE SECTION ===== */}
        <div className="laporan-table-container">
          <div className="laporan-table-card">
            <div className="table-header-adm">
              <div>
                <h3>Detail Transaksi</h3>
                <p>Menampilkan data operasional real-time</p>
              </div>
              <div className="table-actions-adm">
                <button
                  className="btn-pdf-adm"
                  onClick={handleExportPDF}
                  disabled={services.length === 0}
                >
                  <FaFilePdf style={{ marginRight: '6px' }} />
                  EXPORT PDF
                </button>
                <button
                  className="btn-excel-adm"
                  onClick={handleExportExcel}
                  disabled={services.length === 0}
                >
                  <FaFileExcel style={{ marginRight: '6px' }} />
                  EXPORT EXCEL
                </button>
              </div>
            </div>

            {error && <div className="error-message">{error}</div>}

            <div className="table-wrapper">
              <table className="laporan-main-table">
                <thead>
                  <tr>
                    <th>ID Transaksi</th>
                    <th>Jenis</th>
                    <th>Tanggal</th>
                    <th>Status</th>
                    <th>Biaya</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={5} style={{ textAlign: "center", padding: "20px" }}>Memuat...</td></tr>
                  ) : services.length === 0 ? (
                    <tr><td colSpan={5} style={{ textAlign: "center", padding: "20px", color: "#94a3b8" }}>Tidak ada data</td></tr>
                  ) : currentTableData.map((item, index) => (
                    <tr key={index}>
                      <td className="id-link">#{item.kode_service || item.id_service}</td>
                      <td className="jenis-layanan">{item.jenis_layanan || "-"}</td>
                      <td>{formatDate(item.created_at)}</td>
                      <td><span className={`badge-laporan ${getStatusBadgeClass(item.status)}`}>{item.status}</span></td>
                      <td className="biaya">{item.payment?.total ? formatCurrency(item.payment.total) : "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="pagination-wrapper">
          <div className="pagination-bar">
            <span>
              MENAMPILKAN {dataAwal} SAMPAI {dataAkhir} DARI {totalData} ENTRI
            </span>

            <div className="pagination-controls">
              {/* Tombol Sebelumnya (<) */}
              <button
                className="page-btn"
                disabled={halamanAktif === 1}
                onClick={() => setHalamanAktif(halamanAktif - 1)}
              >
                ‹
              </button>

              {/*INI UTK BATASIN TAMPILAN HALAMAN BIAR CM SAMPE 5 AJA*/}
              {[...Array(totalHalaman)].map((_, index) => {
                const nomorHalaman = index + 1;

                const rangeMulai = Math.max(1, halamanAktif - 2);
                const rangeAkhir = Math.min(totalHalaman, rangeMulai + 4);

                // Koreksi rangeMulai kl halaman udh dket akhir totalHalaman
                const rangeMulaiDisesuaikan = Math.max(1, rangeAkhir - 4);

                if (nomorHalaman >= rangeMulaiDisesuaikan && nomorHalaman <= rangeAkhir) {
                  return (
                    <button
                      key={index}
                      className={`page-btn ${halamanAktif === nomorHalaman ? 'active' : ''}`}
                      onClick={() => setHalamanAktif(nomorHalaman)}
                    >
                      {nomorHalaman}
                    </button>
                  );
                }

                return null;
              })}

              {/* Tombol Selanjutnya (>) */}
              <button
                className="page-btn"
                disabled={halamanAktif === totalHalaman}
                onClick={() => setHalamanAktif(halamanAktif + 1)}
              >
                ›
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}