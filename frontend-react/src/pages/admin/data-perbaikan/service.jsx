import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axiosInstance from '../../../utils/axios';
import { API_ENDPOINTS } from '../../../config/api';
import { notifySuccess, notifyError } from '../../../utils/notification';
import {
    MdHourglassEmpty,
    MdSettingsSuggest,
    MdInventory2,
    MdCheckCircleOutline,
    MdVisibility,
    MdEditNote,
    MdFilterList,
    MdCheck,
    MdPendingActions,
    MdChevronLeft,
    MdChevronRight,
    MdClose,
} from "react-icons/md";
import './service.css';

const Service = () => {
    const navigate = useNavigate();
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showFilter, setShowFilter] = useState(false);
    const [selectedstatserv, setSelectedstatserv] = useState('Semua');
    const statserv = ['Semua', 'Menunggu', 'Disetujui', 'Ditugaskan', 'Diproses', 'Selesai', 'Diambil', 'Ditolak'];

    // State untuk Modal & Pagination
    const [showModal, setShowModal] = useState(false);
    const [isRejecting, setIsRejecting] = useState(false);
    const [isAssigning, setIsAssigning] = useState(false);
    const [selectedData, setSelectedData] = useState(null);
    const [rejectReason, setRejectReason] = useState('');
    const [approvalLoading, setApprovalLoading] = useState(false);
    const [halamanAktif, setHalamanAktif] = useState(1);
    const dataPerHalaman = 5;

    // State untuk dropdown teknisi 
    const [technicians, setTechnicians] = useState([]);
    const [selectedTeknisi, setSelectedTeknisi] = useState('');

    // State untuk Grafik
    const [chartData, setChartData] = useState([]);
    const [revenueData, setRevenueData] = useState([]);

    // Mapping filter label ke nilai API
    const filterToApiStatus = {
        'Menunggu': 'menunggu',
        'Disetujui': 'disetujui',
        'Ditugaskan': 'ditugaskan',
        'Diproses': 'diproses',
        'Selesai': 'selesai',
        'Diambil': 'diambil',
        'Ditolak': 'ditolak',
    };

    // 1. Ambil Data dari Database
    const fetchServices = async (filterLabel) => {
        setLoading(true);
        setError(null);
        try {
            let url = API_ENDPOINTS.ADMIN.SERVICES;
            if (filterLabel && filterLabel !== 'Semua') {
                const apiStatus = filterToApiStatus[filterLabel];
                if (apiStatus) {
                    url = `${url}?status=${apiStatus}`;
                }
            }
            const response = await axiosInstance.get(url);
            setServices(response.data.data);

        } catch (err) {
            console.error("Gagal mengambil data service:", err);
            setError("Gagal memuat data service");
            setServices([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchServices(selectedstatserv);
    }, [selectedstatserv]);

    // Fetch daftar teknisi
    const fetchTechnicians = async () => {
        try {
            const response = await axiosInstance.get(API_ENDPOINTS.ADMIN.TECHNICIANS);
            setTechnicians(response.data?.data || response.data || []);
        } catch (err) {
            setTechnicians([]);
        }
    };

    useEffect(() => {
        fetchTechnicians();
    }, []);

    // 2. Hitung status cards dari data API
    const countMenunggu = services.filter(s => s.status === 'menunggu').length;
    const countDisetujui = services.filter(s => s.status === 'disetujui').length;
    const countDitugaskan = services.filter(s => s.status === 'ditugaskan').length;
    const countDiproses = services.filter(s => s.status === 'diproses').length;
    const countSelesai = services.filter(s => s.status === 'selesai').length;
    const countDiambil = services.filter(s => s.status === 'diambil').length;
    const countDitolak = services.filter(s => s.status === 'ditolak').length;

    // 3. Pagination Logic (data sudah difilter via API, tidak perlu filter lagi di frontend)
    const totalData = services.length;
    const totalHalaman = Math.ceil(totalData / dataPerHalaman);
    const dataAwal = totalData === 0 ? 0 : (halamanAktif - 1) * dataPerHalaman + 1;
    const dataAkhir = Math.min(halamanAktif * dataPerHalaman, totalData);
    const currentTableData = services.slice((halamanAktif - 1) * dataPerHalaman, halamanAktif * dataPerHalaman);

    // Fungsi buka modal (Hanya jika status Menunggu)
    const handleView = (data) => {
        if (data.status.toLowerCase() === 'menunggu') {
            setSelectedData(data);
            setShowModal(true);
            setIsRejecting(false);
            setIsAssigning(false);
            setRejectReason('');
            setSelectedTeknisi('');
        }
    };

    // Tombol Setujui → beralih ke step assign teknisi
    const handleGoToAssign = () => {
        setIsAssigning(true);
    };

    const handleApproveAndAssign = async () => {
        if (!selectedData) return;
        if (!selectedTeknisi) {
            notifyError('Pilih teknisi terlebih dahulu.');
            return;
        }

        setApprovalLoading(true);
        try {
            await axiosInstance.patch(API_ENDPOINTS.ADMIN.SERVICE_APPROVAL(selectedData.id_service), {
                status: 'disetujui',
            });

            await axiosInstance.patch(API_ENDPOINTS.ADMIN.SERVICE_UPDATE_TECHNICIAN(selectedData.id_service), {
                id_teknisi: selectedTeknisi
            });

            // utk tutup modal dan bersihkan state kalo keduanya sukses
            setShowModal(false);
            setIsAssigning(false);
            setSelectedTeknisi('');
            setSelectedData(null);

            // Refresh tabel dashboard
            await fetchServices(selectedstatserv);
            notifySuccess('Teknisi berhasil ditugaskan! Status otomatis menjadi Ditugaskan.');
        } catch (err) {
            console.error("Gagal memproses approval & assign teknisi:", err);
            notifyError(err.response?.data?.message || 'Gagal memproses. Coba lagi.');
        } finally {
            setApprovalLoading(false);
        }
    };

    // Approval: Tolak
    const handleReject = async () => {
        if (!selectedData) return;
        setApprovalLoading(true);
        try {
            await axiosInstance.patch(API_ENDPOINTS.ADMIN.SERVICE_APPROVAL(selectedData.id_service), {
                status: 'ditolak',
                catatan: rejectReason,
            });
            setShowModal(false);
            notifySuccess('Pengajuan berhasil ditolak.');
            fetchServices(selectedstatserv);
        } catch (err) {
            console.error("Gagal menolak service:", err);
            notifyError(err.response?.data?.message || 'Gagal menolak pengajuan. Coba lagi.');
        } finally {
            setApprovalLoading(false);
        }
    };

    return (
        <div className="service-container">

            <div className="mainservice-content">
                <div className="headerserviceadm-content">
                    <h1>Data Perbaikan</h1>
                    <p>Kelola data perbaikan laptop di sini</p>
                </div>

                <div className="data">
                    <div className="card-serviceadm">
                        <div className="info-servadm">
                            <MdHourglassEmpty className="iconservadm icon-menungguadm" />
                            <div className="title-textservadm">
                                <p>Menunggu</p>
                                <h2>{countMenunggu} Kasus</h2>
                            </div>
                        </div>
                    </div>
                    <div className="card-serviceadm">
                        <div className="info-servadm">
                            <MdCheck className="iconservadm icon-disetujuiadm" />
                            <div className="title-textservadm">
                                <p>Disetujui</p>
                                <h2>{countDisetujui} Kasus</h2>
                            </div>
                        </div>
                    </div>
                    <div className="card-serviceadm">
                        <div className="info-servadm">
                            <MdPendingActions className="iconservadm icon-ditugaskanadm" />
                            <div className="title-textservadm">
                                <p>Ditugaskan</p>
                                <h2>{countDitugaskan} Kasus</h2>
                            </div>
                        </div>
                    </div>
                    <div className="card-serviceadm">
                        <div className="info-servadm">
                            <MdSettingsSuggest className="iconservadm icon-diprosesadm" />
                            <div className="title-textservadm">
                                <p>Diproses</p>
                                <h2>{countDiproses} Kasus</h2>
                            </div>
                        </div>
                    </div>
                    <div className="card-serviceadm">
                        <div className="info-servadm">
                            <MdCheckCircleOutline className="iconservadm icon-selesaiadm" />
                            <div className="title-textservadm">
                                <p>Selesai</p>
                                <h2>{countSelesai} Kasus</h2>
                            </div>
                        </div>
                    </div>
                    <div className="card-serviceadm">
                        <div className="info-servadm">
                            <MdInventory2 className="iconservadm icon-diambiladm" />
                            <div className="title-textservadm">
                                <p>Diambil</p>
                                <h2>{countDiambil} Kasus</h2>
                            </div>
                        </div>
                    </div>
                    <div className="card-serviceadm">
                        <div className="info-servadm">
                            <MdClose className="iconservadm icon-ditolakadm" />
                            <div className="title-textservadm">
                                <p>Ditolak</p>
                                <h2>{countDitolak} Kasus</h2>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="filter-container">
                    {/* Tombol Utama */}
                    <button className="btn-filterservadm" onClick={() => setShowFilter(!showFilter)}>
                        <MdFilterList className="icon-filter" />
                        <span>Filter: {selectedstatserv}</span>
                    </button>

                    {/* Dropdown Menu */}
                    {showFilter && (
                        <div className="dropdown-filter">
                            {statserv.map((statserv) => (
                                <div
                                    key={statserv}
                                    className={`dropdown-item ${selectedstatserv === statserv ? 'active' : ''}`}
                                    onClick={() => {
                                        setSelectedstatserv(statserv);
                                        setHalamanAktif(1);
                                        setShowFilter(false); // Tutup setelah pilih
                                    }}
                                >
                                    {statserv}
                                    {selectedstatserv === statserv && <MdCheck className="check-icon" />}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {error && (
                    <div className="error-message">{error}</div>
                )}

                <div className="table-container-servadm">
                    <table className="service-table-adm">
                        <thead>
                            <tr>
                                <th>ID Service</th>
                                <th>Nama Pelanggan</th>
                                <th>Kerusakan</th>
                                <th>Status</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {currentTableData.map((item, index) => {
                                const displayID = item.kode_service || item.id_service;
                                const isMenunggu = item.status.toLowerCase() === 'menunggu';
                                const nmUser = item.user?.nm_user || '';

                                return (
                                    <tr key={index}>
                                        <td className="id-service-servadm">#{displayID}</td>
                                        <td>
                                            <div className="customer-info-servadm">
                                                <div className="avatar-servadm">{nmUser.substring(0, 2).toUpperCase()}</div>
                                                <div className="name-details-servadm">
                                                    <span className="name-servadm">{nmUser}</span>
                                                    <span className="email-servadm">{item.user?.email_user || 'No Email'}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="issue-text-servadm">{item.keluhan}</td>
                                        <td>
                                            <span className={`badgeservadm statserv-${item.status === 'ditugaskan' ? 'ditugaskan' : item.status.toLowerCase()}`}>
                                                {item.status === 'ditugaskan' ? 'DITUGASKAN' : item.status.toUpperCase()}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="action-buttons">
                                                <button
                                                    className={`btn-view ${!isMenunggu ? 'disabled-btn' : ''}`}
                                                    onClick={() => handleView(item)}
                                                    disabled={!isMenunggu}
                                                >
                                                    <MdVisibility />
                                                </button>
                                                <button
                                                    className="btn-edit"
                                                    onClick={() => {
                                                        if (item.jenis_layanan === 'service') {
                                                            navigate(`/detail-perbaikan/${item.id_service}`);
                                                        } else {
                                                            navigate(`/detail-maintenanceadm/${item.id_service}`);
                                                        }
                                                    }}
                                                >
                                                    <MdEditNote />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {/* --- POP-UP MODAL --- */}
                {showModal && (
                    <div className="modal-overlay">
                        <div className="modal-content">
                            {!isRejecting && !isAssigning ? (
                                // TAMPILAN DETAIL
                                <div className="popupdetail-approvalserviceadm">
                                    <button className="btn-close" onClick={() => setShowModal(false)}>
                                        <MdClose />
                                    </button>
                                    <h3>Detail Pengajuan {selectedData?.jenis_layanan === 'maintenance' ? 'Maintenance' : 'Service'}</h3>
                                    <p><strong>Nama:</strong> {selectedData?.user?.nm_user}</p>
                                    {selectedData?.jenis_layanan === 'maintenance' ? (
                                        <p><strong>Device:</strong> {selectedData?.device?.nama_device || '-'}</p>
                                    ) : (
                                        <p><strong>Device:</strong> {`${selectedData?.merek} ${selectedData?.tipe}`}</p>
                                    )}

                                    {selectedData?.jenis_layanan === 'maintenance' ? (
                                        <>
                                            <p><strong>Kategori:</strong> {selectedData?.kategori_maintenance?.nm_kategori || '-'}</p>
                                            <p><strong>Instansi:</strong> {selectedData?.nama_instansi || '-'}</p>
                                            <p><strong>Alamat Instansi:</strong> {selectedData?.alamat_instansi || '-'}</p>
                                            <p><strong>No Telp Instansi:</strong> {selectedData?.no_telp_instansi || '-'}</p>
                                            <p><strong>Email Instansi:</strong> {selectedData?.email_instansi || '-'}</p>
                                            <p><strong>Tanggal:</strong> {selectedData?.tanggal_maintenance || '-'}</p>
                                            <p><strong>Jumlah:</strong> {selectedData?.jumlah || '-'}</p>
                                            <p><strong>Deskripsi:</strong> {selectedData?.keluhan}</p>
                                        </>
                                    ) : (
                                        <p><strong>Kerusakan:</strong> {selectedData?.keluhan}</p>
                                    )}

                                    <div className="modal-footer">
                                        <button
                                            className="btn-setuju"
                                            onClick={handleGoToAssign}
                                        >
                                            Setujui
                                        </button>
                                        <button className="btn-tolak" onClick={() => setIsRejecting(true)}>Tolak</button>
                                    </div>
                                </div>
                            ) : isAssigning ? (
                                // TAMPILAN ASSIGN TEKNISI
                                <div className="popupdetail-approvalserviceadm">
                                    <button className="btn-close" onClick={() => setShowModal(false)}>
                                        <MdClose />
                                    </button>
                                    <h3>Assign Teknisi</h3>
                                    <p style={{ fontSize: '13px', color: '#64748b', marginBottom: '12px' }}>
                                        Pilih teknisi yang akan mengerjakan service ini, lalu tentukan estimasi biaya.
                                    </p>

                                    <div className="assign-field">
                                        <label><strong>Pilih Teknisi</strong></label>
                                        <select
                                            className="status-dropdown"
                                            value={selectedTeknisi}
                                            onChange={(e) => setSelectedTeknisi(e.target.value)}
                                            style={{ width: '100%', padding: '8px 10px', borderRadius: '6px', border: '1.5px solid #dbdbdb', marginTop: '4px', fontSize: '13px' }}
                                        >
                                            <option value="">-- Pilih Teknisi --</option>
                                            {technicians.map((tek) => (
                                                <option key={tek.id_teknisi} value={tek.id_teknisi}>
                                                    {tek.nm_teknisi}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="modal-footer">
                                        <button
                                            className="btn-kembali"
                                            onClick={() => setIsAssigning(false)}
                                        >
                                            Kembali
                                        </button>
                                        <button
                                            className="btn-setuju"
                                            onClick={handleApproveAndAssign}
                                            disabled={approvalLoading || !selectedTeknisi}
                                        >
                                            {approvalLoading ? 'Memproses...' : 'Konfirmasi & Assign'}
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                // TAMPILAN FORM TOLAK
                                <div className="form-tolakajuan">
                                    <h3>Alasan Penolakan</h3>
                                    <textarea
                                        placeholder="Berikan alasan penolakan..."
                                        required
                                        value={rejectReason}
                                        onChange={(e) => setRejectReason(e.target.value)}
                                    ></textarea>
                                    <div className="modal-footer">
                                        <button onClick={() => setIsRejecting(false)}>Kembali</button>
                                        <button
                                            className="btn-confirm-tolak"
                                            onClick={handleReject}
                                            disabled={approvalLoading}
                                        >
                                            {approvalLoading ? 'Memproses...' : 'Kirim Penolakan'}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                <div className="pagination-container-servadm">
                    <div className="pagination-servadm">
                        <p className="pagination-info-servadm">
                            MENAMPILKAN {dataAwal} SAMPAI {dataAkhir} DARI {totalData} ENTRI
                        </p>

                        {totalHalaman > 1 && (
                            <div className="pagination-buttons-servadm">
                                <button
                                    className="btn-page"
                                    onClick={() => setHalamanAktif(prev => Math.max(prev - 1, 1))}
                                    disabled={halamanAktif === 1}
                                >
                                    <MdChevronLeft />
                                </button>

                                {/* Looping Angka Halaman */}
                                {[...Array(totalHalaman)].map((_, index) => {
                                    const nomorHalaman = index + 1;

                                    // Logika tampilin 5 halaman pertama 
                                    if (nomorHalaman <= 5) {
                                        return (
                                            <button
                                                key={nomorHalaman}
                                                className={`btn-page ${halamanAktif === nomorHalaman ? 'active' : ''}`}
                                                onClick={() => setHalamanAktif(nomorHalaman)}
                                            >
                                                {nomorHalaman}
                                            </button>
                                        );
                                    }
                                    return null;
                                })}

                                {/* Tombol Next */}
                                <button
                                    className="btn-page-servadm"
                                    onClick={() => setHalamanAktif(prev => Math.min(prev + 1, totalHalaman))}
                                    disabled={halamanAktif === totalHalaman}
                                >
                                    <MdChevronRight />
                                </button>
                            </div>
                        )}
                    </div>
                </div>

            </div>
        </div>
    )
}

export default Service;
