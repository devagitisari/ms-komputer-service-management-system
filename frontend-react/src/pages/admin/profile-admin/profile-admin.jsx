import React, { useState, useEffect } from 'react';
import { MdCloudUpload, MdDeleteSweep, MdSave } from "react-icons/md";
import logoPlaceholder from '../../../assets/logo-MSKomputer.jpg'; 
import axiosInstance from '../../../utils/axios';
import { API_ENDPOINTS } from '../../../config/api';
import { notifySuccess, notifyError } from '../../../utils/notification';
import './profile-admin.css';

const ProfileAdmin = () => {
    const [activeTab, setActiveTab] = useState('data-akun');
    const [isDirty, setIsDirty] = useState(false); // Untuk mendeteksi perubahan input
    const [loading, setLoading] = useState(true);

    const [userData, setUserData] = useState({
        name: 'Maria Fernanda',
        email: 'maria@mskomputer.com',
    });

    const [passwords, setPasswords] = useState({
        oldPassword: '',
        newPassword: ''
    });

    const [profileImg, setProfileImg] = useState(logoPlaceholder);

    // Fetch profile data on mount
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await axiosInstance.get(API_ENDPOINTS.ADMIN.PROFILE);
                const profile = res.data.data || res.data;
                setUserData({
                    name: profile.nm_admin || '',
                    email: profile.email_admin || '',
                });
                if (profile.profile_picture) {
                    setProfileImg(profile.profile_picture);
                }
            } catch (err) {
                // Keep default values if fetch fails
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, []);

    // Fungsi handle perubahan data akun
    const handleDataChange = (e) => {
        setIsDirty(true);
        setUserData({ ...userData, [e.target.name]: e.target.value });
    };

    // Fungsi handle perubahan password
    const handlePassChange = (e) => {
        setIsDirty(true);
        setPasswords({ ...passwords, [e.target.name]: e.target.value });
    };

    const handleSave = async () => {
        try {
            await axiosInstance.put(API_ENDPOINTS.ADMIN.PROFILE, {
                nm_admin: userData.name,
                email_admin: userData.email,
                ...(passwords.oldPassword && passwords.newPassword
                    ? { old_password: passwords.oldPassword, new_password: passwords.newPassword }
                    : {}),
            });
            notifySuccess('Perubahan berhasil disimpan!');
            setIsDirty(false);
            setPasswords({ oldPassword: '', newPassword: '' });
        } catch (err) {
            notifyError(err.response?.data?.message || 'Gagal menyimpan perubahan. Coba lagi.');
        }
    };

    const handleUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Validate format
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
        if (!allowedTypes.includes(file.type)) {
            notifyError('Format file harus JPEG atau PNG');
            return;
        }

        // Preview immediately
        const reader = new FileReader();
        reader.onloadend = () => setProfileImg(reader.result);
        reader.readAsDataURL(file);

        // Upload to API
        try {
            const formData = new FormData();
            formData.append('profile_picture', file);
            const res = await axiosInstance.post(API_ENDPOINTS.ADMIN.PROFILE_PICTURE, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            const newUrl = res.data.profile_picture || res.data.data?.profile_picture;
            if (newUrl) setProfileImg(newUrl);
            notifySuccess('Foto profil berhasil diupload!');
            setIsDirty(true);
        } catch (err) {
            notifyError(err.response?.data?.message || 'Gagal upload foto. Coba lagi.');
        }
    };

    const handleDelete = () => {
        if (window.confirm("Hapus foto profil?")) setProfileImg(logoPlaceholder);
    };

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
                        <h2 className="display-name">{userData.name}</h2>
                        <p className="display-email">{userData.email}</p>
                    </div>
                    
                    <div className="avatar-container">
                        <div className="avatar-outline">
                            <img src={profileImg} alt="Profile" className="main-avatar" />
                        </div>
                    </div>

                    <div className="profile-action-btns">
                        <label className="btn-upload">
                            <MdCloudUpload /> Upload
                            <input type="file" hidden onChange={handleUpload} accept="image/*" />
                        </label>
                        <button className="btn-delete" onClick={handleDelete}>
                            <MdDeleteSweep /> Delete
                        </button>
                    </div>
                </div>

                {/* Kanan: Details Card */}
                <div className="profile-card-right">
                    <div className="card-header-profadmin">
                        <h3>Informasi Akun</h3>
                        {isDirty && (
                            <button className="btn-save-changes" onClick={handleSave}>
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
                                        name="name"
                                        value={userData.name} 
                                        onChange={handleDataChange}
                                    />
                                </div>
                                <div className="input-box">
                                    <label>Email Address</label>
                                    <input 
                                        type="email" 
                                        name="email"
                                        value={userData.email} 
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

export default ProfileAdmin;
