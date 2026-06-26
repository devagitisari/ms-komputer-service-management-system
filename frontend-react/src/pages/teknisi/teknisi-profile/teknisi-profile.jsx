import React, { useState, useEffect } from 'react';
import { MdCloudUpload, MdDeleteSweep, MdSave } from "react-icons/md";
import logoPlaceholder from '../../../assets/logo-MSKomputer.jpg';
import axiosInstance from '../../../utils/axios';
import { API_ENDPOINTS } from '../../../config/api';
import { notifySuccess, notifyError } from '../../../utils/notification';
import './teknisi-profile.css';

const ProfileTeknisi = () => {
    const [activeTab, setActiveTab] = useState('data-akun');
    const [isDirty, setIsDirty] = useState(false);

    // API state
    const [profileData, setProfileData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);

    const [userData, setUserData] = useState({
        nm_teknisi: '',
        email_teknisi: '',
        no_telp_teknisi: '',
        spesialis_teknisi: '',
    });

    const [passwords, setPasswords] = useState({
        oldPassword: '',
        newPassword: ''
    });

    const [profileImg, setProfileImg] = useState(logoPlaceholder);

    // Fetch profile on mount
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                setLoading(true);
                const res = await axiosInstance.get(API_ENDPOINTS.TEKNISI.PROFILE);
                const data = res.data;
                setProfileData(data);
                setUserData({
                    nm_teknisi: data.nm_teknisi || '',
                    email_teknisi: data.email_teknisi || '',
                    no_telp_teknisi: data.no_telp_teknisi || '',
                    spesialis_teknisi: data.spesialis_teknisi || '',
                });
                if (data.profile_picture) {
                    setProfileImg(data.profile_picture);
                } else {
                    setProfileImg(logoPlaceholder);
                }
            } catch (err) {
                if (!err.response) {
                    notifyError('Gagal terhubung ke server. Periksa koneksi internet Anda.');
                } else {
                    notifyError('Gagal memuat profil. Coba lagi nanti.');
                }
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, []);

    // Handle perubahan data akun
    const handleDataChange = (e) => {
        setIsDirty(true);
        setUserData({ ...userData, [e.target.name]: e.target.value });
    };

    // Handle perubahan password
    const handlePassChange = (e) => {
        setIsDirty(true);
        setPasswords({ ...passwords, [e.target.name]: e.target.value });
    };

    // Helper: sync localStorage teknisi_user dan dispatch event agar navbar update
    const syncLocalStorage = (updatedFields) => {
        const current = JSON.parse(localStorage.getItem('teknisi_user') || '{}');
        const updated = { ...current, ...updatedFields };
        localStorage.setItem('teknisi_user', JSON.stringify(updated));
        // Dispatch custom event agar navbar (tab yang sama) ikut update
        window.dispatchEvent(new Event('teknisi_user_updated'));
    };

    // Simpan perubahan profil
    const handleSave = async () => {
        try {
            const res = await axiosInstance.put(API_ENDPOINTS.TEKNISI.PROFILE, {
                nm_teknisi: userData.nm_teknisi,
                no_telp_teknisi: userData.no_telp_teknisi,
                spesialis_teknisi: userData.spesialis_teknisi,
            });
            notifySuccess('Profil berhasil diupdate!');
            setIsDirty(false);
            // Update profileData dan sync localStorage.
            // Sengaja tidak menyertakan profile_picture dari res.data.technician
            // karena backend return path relatif, sedangkan localStorage menyimpan full URL.
            // syncLocalStorage akan mempertahankan profile_picture yang sudah ada.
            if (res.data && res.data.technician) {
                const { profile_picture, ...technicianWithoutPicture } = res.data.technician;
                setProfileData(prev => ({ ...prev, ...res.data.technician }));
                syncLocalStorage(technicianWithoutPicture);
            } else {
                // Fallback: sync dari userData yang sudah diubah user
                syncLocalStorage({
                    nm_teknisi: userData.nm_teknisi,
                    no_telp_teknisi: userData.no_telp_teknisi,
                    spesialis_teknisi: userData.spesialis_teknisi,
                });
            }
        } catch (err) {
            if (err.response?.status === 422) {
                const errors = err.response.data.errors;
                if (errors) {
                    const messages = Object.values(errors).flat().join(' ');
                    notifyError(messages);
                } else {
                    notifyError(err.response.data.message || 'Validasi gagal.');
                }
            } else if (!err.response) {
                notifyError('Gagal terhubung ke server. Periksa koneksi internet Anda.');
            } else {
                notifyError('Terjadi kesalahan pada server. Coba lagi nanti.');
            }
        }
    };

    // Upload foto profil
    const handleUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        try {
            setUploading(true);
            const formData = new FormData();
            formData.append('profile_picture', file);

            const res = await axiosInstance.post(API_ENDPOINTS.TEKNISI.PROFILE_PICTURE, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            if (res.data && res.data.profile_picture_url) {
                setProfileImg(res.data.profile_picture_url);
                setProfileData(prev => ({ ...prev, profile_picture: res.data.profile_picture_url }));
                syncLocalStorage({ profile_picture: res.data.profile_picture_url });
            }
            notifySuccess('Foto profil berhasil diupload!');
        } catch (err) {
            if (err.response?.status === 422) {
                const errors = err.response.data.errors;
                if (errors) {
                    const messages = Object.values(errors).flat().join(' ');
                    notifyError(messages);
                } else {
                    notifyError(err.response.data.message || 'Validasi gagal.');
                }
            } else if (!err.response) {
                notifyError('Gagal terhubung ke server. Periksa koneksi internet Anda.');
            } else {
                notifyError('Gagal mengupload foto. Coba lagi nanti.');
            }
        } finally {
            setUploading(false);
            // Reset file input
            e.target.value = '';
        }
    };

    const handleDelete = () => {
        if (window.confirm("Hapus foto profil?")) setProfileImg(logoPlaceholder);
    };

    if (loading) {
        return (
            <div className="profile-page-container">
                <div className="loading-biasa">Memuat data profil...</div>
            </div>
        );
    }

    return (
        <div className="profile-page-container">
            {/* Header Section */}
            <div className="profile-header-section">
                <h1>Profile</h1>
                <p>Lihat semua detail dari akun anda disini.</p>
            </div>

            <div className="profile-main-grid">
                {/* Kiri: Avatar Card */}
                <div className="profile-card-left">
                    <div className="user-intro">
                        <h2 className="display-name">{userData.nm_teknisi}</h2>
                        <div className="user-intro-atasbawah">
                            <p className="display-email">{userData.email_teknisi}</p>
                            <div className="badge-container">
                                {userData.spesialis_teknisi && userData.spesialis_teknisi.split(',').map((item, index) => (
                                    <span key={index} className="badge-spesialis">
                                        {item.trim()} 
                                    </span>
                                ))}
                            </div>
                        </div>

                    </div>

                    <div className="avatar-container">
                        <div className="avatar-outline">
                            <img src={profileImg} alt="Profile" className="main-avatar" />
                        </div>
                    </div>

                    <div className="profile-action-btns">
                        <label className={`btn-upload ${uploading ? 'disabled' : ''}`}>
                            <MdCloudUpload /> {uploading ? 'Mengupload...' : 'Upload'}
                            <input
                                type="file"
                                hidden
                                onChange={handleUpload}
                                accept="image/*"
                                disabled={uploading}
                            />
                        </label>
                        <button className="btn-delete" onClick={handleDelete} disabled={uploading}>
                            <MdDeleteSweep /> Delete
                        </button>
                    </div>
                </div>

                {/* Kanan: Details Card */}
                <div className="profile-card-right">
                    <div className="card-header-proftech">
                        <h3>Informasi Akun</h3>
                        {isDirty && (
                            <button
                                className="btn-save-changes"
                                onClick={handleSave}
                                disabled={loading || uploading}
                            >
                                <MdSave /> Simpan Perubahan
                            </button>
                        )}
                    </div>

                    <div className="tabs-container">
                        <button
                            className={`tab-btn ${activeTab === 'data-akun' ? 'active' : ''}`}
                            onClick={() => setActiveTab('data-akun')}
                        >
                            Data Akun
                        </button>
                        <button
                            className={`tab-btn ${activeTab === 'reset-pass' ? 'active' : ''}`}
                            onClick={() => setActiveTab('reset-pass')}
                        >
                            Ubah Password
                        </button>
                    </div>

                    <div className="tab-content">
                        {activeTab === 'data-akun' ? (
                            <div className="form-grid">
                                <div className="input-box">
                                    <label>Nama Lengkap</label>
                                    <input
                                        type="text"
                                        name="nm_teknisi"
                                        value={userData.nm_teknisi}
                                        onChange={handleDataChange}
                                    />
                                </div>
                                <div className="input-box">
                                    <label>Email Address</label>
                                    <input
                                        type="email"
                                        name="email_teknisi"
                                        value={userData.email_teknisi}
                                        readOnly
                                    />
                                </div>
                                <div className="input-box">
                                    <label>No. Telepon</label>
                                    <input
                                        type="text"
                                        name="no_telp_teknisi"
                                        value={userData.no_telp_teknisi}
                                        onChange={handleDataChange}
                                    />
                                </div>
                                <div className="input-box">
                                    <label>Spesialis</label>
                                    <input
                                        type="text"
                                        name="spesialis_teknisi"
                                        value={userData.spesialis_teknisi}
                                        onChange={handleDataChange}
                                    />
                                </div>
                            </div>
                        ) : (
                            <div className="form-grid">
                                <div className="input-box">
                                    <label>Password Lama</label>
                                    <input
                                        type="password"
                                        name="oldPassword"
                                        placeholder="Masukkan password lama"
                                        value={passwords.oldPassword}
                                        onChange={handlePassChange}
                                    />
                                </div>
                                <div className="input-box">
                                    <label>Password Baru</label>
                                    <input
                                        type="password"
                                        name="newPassword"
                                        placeholder="Masukkan password baru"
                                        value={passwords.newPassword}
                                        onChange={handlePassChange}
                                    />
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProfileTeknisi;
