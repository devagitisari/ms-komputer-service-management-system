import React, { useState, useEffect } from 'react';
import { MdCloudUpload, MdDeleteSweep, MdSave } from "react-icons/md";
import logoPlaceholder from '../../../assets/logo-MSKomputer.jpg';
import axiosInstance from '../../../utils/axios';
import { API_ENDPOINTS } from '../../../config/api';
import { notifySuccess, notifyError } from '../../../utils/notification';
import './Profile.css';

const OwnerProfile = () => {
    const [activeTab, setActiveTab] = useState('data-akun');
    const [isDirty, setIsDirty] = useState(false);
    const [loading, setLoading] = useState(true);

    const [userData, setUserData] = useState({
        nm_owner: '',
        email_owner: '',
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
                const res = await axiosInstance.get(API_ENDPOINTS.OWNER.PROFILE);
                const profile = res.data.data || res.data;
                setUserData({
                    nm_owner: profile.nm_owner || '',
                    email_owner: profile.email_owner || '',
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
            const res = await axiosInstance.put(API_ENDPOINTS.OWNER.PROFILE, {
                nm_owner: userData.nm_owner,
                email_owner: userData.email_owner,
                ...(passwords.oldPassword && passwords.newPassword
                    ? { old_password: passwords.oldPassword, new_password: passwords.newPassword }
                    : {}),
            });

            // Update localStorage agar navbar langsung sinkron
            const updatedProfile = res.data.data || res.data.owner || res.data;
            const currentData = JSON.parse(localStorage.getItem('owner_data')) || {};
            const newData = {
                ...currentData,
                nm_owner: updatedProfile.nm_owner ?? userData.nm_owner,
                email_owner: updatedProfile.email_owner ?? userData.email_owner,
            };
            localStorage.setItem('owner_data', JSON.stringify(newData));
            window.dispatchEvent(new Event('owner_profile_updated'));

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
            const res = await axiosInstance.post(API_ENDPOINTS.OWNER.PROFILE_PICTURE, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            const newUrl = res.data.profile_picture || res.data.data?.profile_picture;
            if (newUrl) {
                setProfileImg(newUrl);

                // Update localStorage profile_picture agar navbar sinkron
                const currentData = JSON.parse(localStorage.getItem('owner_data')) || {};
                localStorage.setItem('owner_data', JSON.stringify({ ...currentData, profile_picture: newUrl }));
                window.dispatchEvent(new Event('owner_profile_updated'));
            }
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
        <div className="owner-profile-page-container">
            {/* Header Section */}
            <div className="owner-profile-header-section">
                <h1>Profile</h1>
                <p>Lihat semua detail dari akun anda disini.</p>
            </div>

            <div className="owner-profile-main-grid">
                {/* Kiri: Avatar Card */}
                <div className="owner-profile-card-left">
                    <div className="owner-user-intro">
                        <h2 className="owner-display-name">{userData.nm_owner}</h2>
                        <p className="owner-display-email">{userData.email_owner}</p>
                    </div>

                    <div className="owner-avatar-container">
                        <div className="owner-avatar-outline">
                            <img src={profileImg} alt="Profile" className="owner-main-avatar" />
                        </div>
                    </div>

                    <div className="owner-profile-action-btns">
                        <label className="owner-btn-upload">
                            <MdCloudUpload /> Upload
                            <input type="file" hidden onChange={handleUpload} accept="image/*" />
                        </label>
                        <button className="owner-btn-delete" onClick={handleDelete}>
                            <MdDeleteSweep /> Delete
                        </button>
                    </div>
                </div>

                {/* Kanan: Details Card */}
                <div className="owner-profile-card-right">
                    <div className="owner-card-header-prof">
                        <h3>Informasi Akun</h3>
                        {isDirty && (
                            <button className="owner-btn-save-changes" onClick={handleSave}>
                                <MdSave /> Simpan Perubahan
                            </button>
                        )}
                    </div>

                    <div className="owner-tabs-container">
                        <button
                            className={`owner-tab-btn ${activeTab === 'data-akun' ? 'active' : ''}`}
                            onClick={() => setActiveTab('data-akun')}
                        >
                            Data Akun
                        </button>
                        <button
                            className={`owner-tab-btn ${activeTab === 'reset-pass' ? 'active' : ''}`}
                            onClick={() => setActiveTab('reset-pass')}
                        >
                            Ubah Password
                        </button>
                    </div>

                    <div className="owner-tab-content">
                        {activeTab === 'data-akun' ? (
                            <div className="owner-form-grid">
                                <div className="owner-input-box">
                                    <label>Nama Lengkap</label>
                                    <input
                                        type="text"
                                        name="nm_owner"
                                        value={userData.nm_owner}
                                        onChange={handleDataChange}
                                    />
                                </div>
                                <div className="owner-input-box">
                                    <label>Email Address</label>
                                    <input
                                        type="email"
                                        name="email_owner"
                                        value={userData.email_owner}
                                        onChange={handleDataChange}
                                    />
                                </div>
                            </div>
                        ) : (
                            <div className="owner-form-grid">
                                <div className="owner-input-box">
                                    <label>Password Lama</label>
                                    <input
                                        type="password"
                                        name="oldPassword"
                                        placeholder="Masukkan password lama"
                                        value={passwords.oldPassword}
                                        onChange={handlePassChange}
                                    />
                                </div>
                                <div className="owner-input-box">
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

export default OwnerProfile;
