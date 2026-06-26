import { useState, useEffect } from "react";
import "./Profile.css";
import { FaArrowLeft, FaSignOutAlt, FaUser, FaEnvelope, FaPhone, FaMapMarkerAlt, FaLock, FaCamera, FaEdit } from "react-icons/fa";

import { useNavigate } from "react-router-dom";
import axiosInstance from "../../../utils/axios";
import { API_ENDPOINTS } from "../../../config/api";
import { Loading } from "../../../components/common/Loading/Loading";
import { notifyError } from "../../../utils/notification";

export const Profile = () => {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [stats, setStats] = useState({ total: 0, proses: 0, selesai: 0 });
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [uploadingPicture, setUploadingPicture] = useState(false);
    const [selectedImage, setSelectedImage] = useState(null);
    const [previewImage, setPreviewImage] = useState(null);
    const [formData, setFormData] = useState({
        nm_user: '',
        no_telp_user: '',
        almt_user: ''
    });

    useEffect(() => {
        fetchProfile();
        fetchStats();
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await axiosInstance.get(API_ENDPOINTS.PROFILE);
            setUser(response.data);
            setFormData({
                nm_user: response.data.nm_user || '',
                no_telp_user: response.data.no_telp_user || '',
                almt_user: response.data.almt_user || ''
            });
        } catch (err) {
            console.error("Gagal memuat profile:", err);
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const response = await axiosInstance.get(API_ENDPOINTS.HISTORY);
            const services = response.data.data || [];
            setStats({
                total: services.length,
                proses: services.filter(s => s.status === 'proses' || s.status === 'disetujui').length,
                selesai: services.filter(s => s.status === 'selesai' || s.status === 'diambil').length
            });
        } catch (err) {
            console.error("Gagal memuat stats:", err);
        }
    };

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSave = async () => {
        try {
            await axiosInstance.put(API_ENDPOINTS.PROFILE, formData);
            setUser({ ...user, ...formData });
            setEditing(false);
        } catch (err) {
            console.error("Gagal update profile:", err);
        }
    };

    const handleLogout = async () => {
        if (confirm("Yakin ingin keluar?")) {
            try {
                await axiosInstance.post(API_ENDPOINTS.LOGOUT);
            } catch (err) {
                console.error("Logout error:", err);
            } finally {
                localStorage.removeItem("token");
                localStorage.removeItem("user");
                navigate("/login-akun");
            }
        }
    };

    const getMemberSince = () => {
        if (!user?.created_at) return "April 2026";
        const date = new Date(user.created_at);
        return date.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
    };

    const handleImageSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            // Validate file type
            if (!file.type.startsWith('image/')) {
                notifyError('File harus berupa gambar');
                return;
            }
            setSelectedImage(file);
            // Create preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviewImage(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleUploadPicture = async () => {
        if (!selectedImage) {
            notifyError('Pilih gambar terlebih dahulu');
            return;
        }

        setUploadingPicture(true);
        try {
            const formData = new FormData();
            formData.append('profile_picture', selectedImage);

            const response = await axiosInstance.post(API_ENDPOINTS.PROFILE_PICTURE, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            // Update user state with new profile picture
            setUser({ ...user, profile_picture: response.data.profile_picture_url });
            setSelectedImage(null);
            setPreviewImage(null);
        } catch (err) {
            console.error("Gagal upload foto:", err);
        } finally {
            setUploadingPicture(false);
        }
    };

    const getProfilePictureUrl = () => {
        if (previewImage) return previewImage;
        if (user?.profile_picture) return user.profile_picture;
        return `https://ui-avatars.com/api/?name=${user?.nm_user || 'User'}&background=0060AD&color=fff`;
    };

    if (loading) {
        return (
            <>
                <Loading message="Memuat profil..." />
            </>
        );
    }

    return (
        <>
            <div className="profile-page">

                {/* HEADER */}
                <div className="profile-header">
                    <FaArrowLeft className="profile-back" onClick={() => navigate("/")} style={{ cursor: 'pointer' }} />
                    <h2>Profil Saya</h2>
                </div>

                {/* PROFILE CARD */}
                <div className="profile-card">
                    <div className="profile-avatar-section">
                        <div className="profile-avatar">
                            <img
                                src={getProfilePictureUrl()}
                                alt="Profile"
                                onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.src = `https://ui-avatars.com/api/?name=${user?.nm_user || 'User'}&background=0060AD&color=fff`;
                                }}
                            />
                            <label
                                htmlFor="profile-picture-input"
                                className="profile-edit-avatar"
                            >
                                <FaCamera />
                            </label>
                            <input
                                id="profile-picture-input"
                                type="file"
                                accept="image/jpeg,image/png,image/jpg"
                                onChange={handleImageSelect}
                                style={{ display: 'none' }}
                            />
                        </div>
                        <h3>{user?.nm_user}</h3>
                        <p className="profile-member-since">Member sejak {getMemberSince()}</p>

                        {selectedImage && (
                            <div style={{ marginTop: '15px', display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
                                <button
                                    onClick={handleUploadPicture}
                                    disabled={uploadingPicture}
                                    style={{
                                        padding: '10px 24px',
                                        backgroundColor: '#10b981',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '8px',
                                        cursor: uploadingPicture ? 'not-allowed' : 'pointer',
                                        opacity: uploadingPicture ? 0.6 : 1,
                                        fontSize: '14px',
                                        fontWeight: '600',
                                        boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)',
                                        minWidth: '120px'
                                    }}
                                >
                                    {uploadingPicture ? (
                                        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                            <span className="spinner-small"></span>
                                            Uploading...
                                        </span>
                                    ) : (
                                        'Upload Foto'
                                    )}
                                </button>
                                <button
                                    onClick={() => {
                                        setSelectedImage(null);
                                        setPreviewImage(null);
                                    }}
                                    disabled={uploadingPicture}
                                    style={{
                                        padding: '10px 24px',
                                        backgroundColor: 'rgba(255, 255, 255, 0.3)',
                                        color: 'white',
                                        border: '2px solid white',
                                        borderRadius: '8px',
                                        cursor: uploadingPicture ? 'not-allowed' : 'pointer',
                                        opacity: uploadingPicture ? 0.6 : 1,
                                        fontSize: '14px',
                                        fontWeight: '600'
                                    }}
                                >
                                    Batal
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* INFO CARD */}
                <div className="profile-info-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                        <h4 className="profile-section-title">Informasi Pribadi</h4>
                        {!editing ? (
                            <button
                                onClick={() => setEditing(true)}
                                className="profile-edit-btn"
                                style={{
                                    width: '32px',
                                    height: '32px',
                                    padding: '0',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}
                            >
                                <FaEdit />
                            </button>
                        ) : (
                            <div style={{ display: 'flex', gap: '8px' }}>
                                <button
                                    onClick={handleSave}
                                    style={{
                                        padding: '8px 16px',
                                        backgroundColor: '#10b981',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        fontSize: '14px',
                                        fontWeight: '600',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    Simpan
                                </button>
                                <button
                                    onClick={() => {
                                        setEditing(false);
                                        setFormData({
                                            nm_user: user.nm_user || '',
                                            no_telp_user: user.no_telp_user || '',
                                            almt_user: user.almt_user || ''
                                        });
                                    }}
                                    style={{
                                        padding: '8px 16px',
                                        backgroundColor: '#64748b',
                                        color: 'white',
                                        border: 'none',
                                        borderRadius: '8px',
                                        cursor: 'pointer',
                                        fontSize: '14px',
                                        fontWeight: '600',
                                        transition: 'all 0.2s'
                                    }}
                                >
                                    Batal
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="profile-info-item">
                        <div className="profile-info-icon">
                            <FaUser />
                        </div>
                        <div className="profile-info-content">
                            <span className="profile-info-label">Nama Lengkap</span>
                            {editing ? (
                                <input
                                    type="text"
                                    name="nm_user"
                                    value={formData.nm_user}
                                    onChange={handleChange}
                                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                />
                            ) : (
                                <p className="profile-info-value">{user?.nm_user || '-'}</p>
                            )}
                        </div>
                    </div>

                    <div className="profile-info-item">
                        <div className="profile-info-icon">
                            <FaEnvelope />
                        </div>
                        <div className="profile-info-content">
                            <span className="profile-info-label">Email</span>
                            <p className="profile-info-value">{user?.email_user || '-'}</p>
                        </div>
                    </div>

                    <div className="profile-info-item">
                        <div className="profile-info-icon">
                            <FaPhone />
                        </div>
                        <div className="profile-info-content">
                            <span className="profile-info-label">No. Telepon</span>
                            {editing ? (
                                <input
                                    type="text"
                                    name="no_telp_user"
                                    value={formData.no_telp_user}
                                    onChange={handleChange}
                                    placeholder="Contoh: 081234567890"
                                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                />
                            ) : (
                                <p className="profile-info-value">{user?.no_telp_user || '-'}</p>
                            )}
                        </div>
                    </div>

                    <div className="profile-info-item">
                        <div className="profile-info-icon">
                            <FaMapMarkerAlt />
                        </div>
                        <div className="profile-info-content">
                            <span className="profile-info-label">Alamat</span>
                            {editing ? (
                                <textarea
                                    name="almt_user"
                                    value={formData.almt_user}
                                    onChange={handleChange}
                                    placeholder="Masukkan alamat lengkap"
                                    rows="3"
                                    style={{ width: '100%', padding: '8px', border: '1px solid #ddd', borderRadius: '4px' }}
                                />
                            ) : (
                                <p className="profile-info-value">{user?.almt_user || '-'}</p>
                            )}
                        </div>
                    </div>
                </div>

                {/* SECURITY CARD */}
                <div className="profile-info-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                        <h4 className="profile-section-title">Keamanan</h4>
                        <button
                            onClick={() => navigate('/ubah-kata-sandi')}
                            className="profile-edit-btn"
                            style={{
                                width: '32px',
                                height: '32px',
                                padding: '0',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center'
                            }}
                        >
                            <FaEdit />
                        </button>
                    </div>

                    <div className="profile-info-item">
                        <div className="profile-info-icon">
                            <FaLock />
                        </div>
                        <div className="profile-info-content">
                            <span className="profile-info-label">Kata Sandi</span>
                            <p className="profile-info-value">••••••••</p>
                        </div>
                    </div>
                </div>

                {/* STATS CARD */}
                <div className="profile-stats-card">
                    <h4 className="profile-section-title">Statistik Layanan</h4>
                    <div className="profile-stats-grid">
                        <div className="profile-stat-item">
                            <div className="profile-stat-number">{stats.total}</div>
                            <span className="profile-stat-label">Total Service</span>
                        </div>
                        <div className="profile-stat-item">
                            <div className="profile-stat-number">{stats.proses}</div>
                            <span className="profile-stat-label">Sedang Proses</span>
                        </div>
                        <div className="profile-stat-item">
                            <div className="profile-stat-number">{stats.selesai}</div>
                            <span className="profile-stat-label">Selesai</span>
                        </div>
                    </div>
                </div>

                {/* LOGOUT BUTTON */}
                <button className="profile-logout-btn" onClick={handleLogout}>
                    <FaSignOutAlt />
                    Keluar dari Akun
                </button>

            </div>
        </>
    );
};
