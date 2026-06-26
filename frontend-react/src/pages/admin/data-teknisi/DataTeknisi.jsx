import React, { useState, useEffect } from 'react';
import {
    MdPeopleAlt,
    MdBuild,
    MdPhone,
    MdEmail,
    MdVisibility,
    MdSearch
} from "react-icons/md";
import axiosInstance from '../../../utils/axios';
import { API_ENDPOINTS } from '../../../config/api';
import './DataTeknisi.css';

const STORAGE_URL = (import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api')
    .replace('/api', '');

const getProfilePictureUrl = (path) => {
    if (!path) return null;
    // Jika sudah full URL, pakai langsung
    if (path.startsWith('http')) return path;
    // Jika sudah ada 'storage/' di depan, jangan dobel
    if (path.startsWith('storage/')) return `${STORAGE_URL}/${path}`;
    return `${STORAGE_URL}/storage/${path}`;
};

const DataTeknisi = () => {
    const [technicians, setTechnicians] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedTech, setSelectedTech] = useState(null);
    const [halamanAktif, setHalamanAktif] = useState(1);
    const dataPerHalaman = 5;

    const fetchTechnicians = async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await axiosInstance.get(API_ENDPOINTS.ADMIN.TECHNICIANS);
            // Backend returns { data: [...] }
            setTechnicians(res.data.data || []);
        } catch (err) {
            setError('Gagal memuat data teknisi');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTechnicians();
    }, []);

    const filteredTech = technicians.filter(tech => 
        tech.nm_teknisi.toLowerCase().includes(searchTerm.toLowerCase()) ||
        tech.email_teknisi.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (tech.spesialis_teknisi && tech.spesialis_teknisi.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    const totalData = filteredTech.length;
    const totalHalaman = Math.ceil(totalData / dataPerHalaman);

    const indexAwal = (halamanAktif - 1) * dataPerHalaman;
    const indexAkhir = indexAwal + dataPerHalaman;

    const teknisiSaatIni = filteredTech.slice(indexAwal, indexAkhir);

    const dataAwal =
        totalData === 0 ? 0 : indexAwal + 1;

    const dataAkhir =
        Math.min(indexAkhir, totalData);

    return (
        <div className="datateknisi-container">
            <div className="datateknisi-wrapper">
                <div className="headertech-content">
                    <h1>Data Teknisi</h1>
                    <p>Kelola dan pantau kinerja tim teknisi Anda</p>
                </div>

                <div className="performa-dttech">
                    <div className="card-dttechadm total-tech">
                        <div className="datatech">
                            <div className="title-icontech">
                                <p>Total Teknisi</p>
                                <MdPeopleAlt className="icon icon-totech" />
                            </div>
                            <h2>{technicians.length} Personel</h2>
                        </div>
                    </div>
                    <div className="card-dttechadm specialist-tech">
                        <div className="datatech">
                            <div className="title-icontech">
                                <p>Spesialis</p>
                                <MdBuild className="icon icon-spec" />
                            </div>
                            <h2>{new Set(technicians.map(t => t.spesialis_teknisi).filter(Boolean)).size} Bidang</h2>
                        </div>
                    </div>
                </div>

                <div className="container-tablepanel">
                    <div className={`table-section ${selectedTech ? 'shrunk' : ''}`}>
                        <input 
                            type="text" 
                            className="search-input-teknisi"
                            placeholder="Cari nama, email, atau spesialis..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                        
                        <div className="tabletech-container">
                            <table className="teknisi-table">
                                <thead>
                                    <tr>
                                        <th>ID Teknisi</th>
                                        <th>Nama Teknisi</th>
                                        <th>Email & Telepon</th>
                                        <th>Spesialis</th>
                                        <th>Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {loading ? (
                                        <tr><td colSpan="4" style={{ textAlign: 'center' }}>Memuat data...</td></tr>
                                    ) : filteredTech.length === 0 ? (
                                        <tr><td colSpan="4" style={{ textAlign: 'center' }}>Data tidak ditemukan</td></tr>
                                    ) : teknisiSaatIni.map((tech) => (
                                        <tr key={tech.id_teknisi}>
                                            <td className="id-teknisi">
                                                #{tech.id_teknisi}
                                            </td>
                                            <td>
                                                <div className="info-customer">
                                                    <div className="ava">
                                                        {tech.profile_picture ? (
                                                            <img
                                                                src={getProfilePictureUrl(tech.profile_picture)}
                                                                alt={tech.nm_teknisi}
                                                                style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }}
                                                            />
                                                        ) : (
                                                            tech.nm_teknisi.substring(0, 2).toUpperCase()
                                                        )}
                                                    </div>
                                                    <div className="namanya">
                                                        <span className="nama">{tech.nm_teknisi}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td>
                                                <div className="email-telp">
                                                    <span className="email">{tech.email_teknisi}</span>
                                                    <span className="telp">{tech.no_telp_teknisi || '-'}</span>
                                                </div>
                                            </td>
                                            <td>
                                                <span className="specialist-badge">
                                                    {tech.spesialis_teknisi || 'Belum diatur'}
                                                </span>
                                            </td>
                                            <td>
                                                <div className="aksi-buttons">
                                                    <button className="btn-lihat" onClick={() => setSelectedTech(tech)}>
                                                        <MdVisibility />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <div className="pagination-container-dttech">
                            <div className="pagination-dttech">
                                <p className="pagination-info-dttech">
                                    MENAMPILKAN {dataAwal} SAMPAI {dataAkhir} DARI {totalData} ENTRI
                                </p>

                                    <div className="pagination-buttons-dttech">
                                        <button
                                            className="btn-page-dttech"
                                            disabled={halamanAktif === 1}
                                            onClick={() => setHalamanAktif(halamanAktif - 1)}
                                        >
                                            ‹
                                        </button>

                                        {[...Array(totalHalaman)].map((_, index) => (
                                            <button
                                                key={index}
                                                className={`btn-page ${
                                                    halamanAktif === index + 1 ? 'active' : ''
                                                }`}
                                                onClick={() => setHalamanAktif(index + 1)}
                                            >
                                                {index + 1}
                                            </button>
                                        ))}

                                        <button
                                            className="btn-page"
                                            disabled={halamanAktif === totalHalaman}
                                            onClick={() => setHalamanAktif(halamanAktif + 1)}
                                        >
                                            ›
                                        </button>
                                    </div>
                                </div>
                            </div>
                    </div>

                    {/* Sisi Kanan: Detail Panel (Persis Data Pelanggan) */}
                    {selectedTech && (
                        <div className="side-detail-panel">
                            <div className="detail-header-detailservadm">
                                <h3>Informasi Detail</h3>
                                <button onClick={() => setSelectedTech(null)} style={{background:'#64748b', border:'none', color:'white', borderRadius:'4px', padding:'2px 8px', cursor:'pointer'}}>X</button>
                            </div>

                            <div className="detail-body">
                                <div className="profile-section-detailservadm">
                                    <div className="ava-large">
                                        {selectedTech.profile_picture ? (
                                            <img
                                                src={getProfilePictureUrl(selectedTech.profile_picture)}
                                                alt={selectedTech.nm_teknisi}
                                                style={{ width: '100%', height: '100%', borderRadius: '10px', objectFit: 'cover' }}
                                            />
                                        ) : (
                                            selectedTech.nm_teknisi.substring(0, 2).toUpperCase()
                                        )}
                                    </div>
                                    <h2>{selectedTech.nm_teknisi}</h2>
                                    <p style={{color: '#3b82f6', fontWeight:'500', fontSize:'12px'}}>SPESIALIS {selectedTech.spesialis_teknisi?.toUpperCase() || 'UMUM'}</p>
                                </div>

                                <div className="info-card-detailservadm">
                                    <span className="label-detailservadm">EMAIL ADDRESS</span>
                                    <p className="value">{selectedTech.email_teknisi}</p>
                                </div>

                                <div className="info-card-detailservadm">
                                    <span className="label-detailservadm">NOMOR TELEPON</span>
                                    <p className="value">{selectedTech.no_telp_teknisi || '-'}</p>
                                </div>

                                <div className="info-card-detailservadm">
                                    <span className="label-detailservadm">STATUS KEPEGAWAIAN</span>
                                    <p className="value" style={{color: '#16a34a'}}>AKTIF</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DataTeknisi;
