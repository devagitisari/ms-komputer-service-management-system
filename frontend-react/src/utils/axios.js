import axios from 'axios';
import API_BASE_URL from '../config/api';
import { notifyError, notifySuccess } from './notification';

const adminPaths = [
    '/login-admin',
    '/dashboard-admin',
    '/data-perbaikan',
    '/detail-perbaikan',
    '/data-pelanggan',
    '/detail-maintenanceadm',
    '/admin/',
    '/laporan-adm',
    '/profile-admin',
    '/data-teknisi',
    '/catatan-teknisi'
];

const ownerPaths = [
    '/login-owner',
    '/dashboard-owner',
    '/owner/data-perbaikan',
    '/owner/detail-perbaikan',
    '/owner/detail-maintenance',
    '/owner/data-pelanggan',
    '/owner/data-teknisi',
    '/owner/laporan',
    '/owner/ulasan',
    '/owner/performa-teknisi',
    '/owner/profile',
    '/owner/data-karyawan',
    '/owner/manajemen-pelanggan',
    '/owner/laporan-keuangan',
    '/owner/evaluasi-owner',
];

const teknisiPaths = [
    '/login-tech',
    '/dashboard-tech',
    '/dtservice-tech',
    '/detail-servtech',
    '/detail-mainttech',
    '/catatan-tech',
    '/tambahcatatan-tech',
    '/editcatatan-tech',
    '/teknisi-profile',
    '/ulasan-teknisi',
];

const isPathMatch = (paths, path) => paths.some((item) => path.includes(item));

const getCurrentContext = () => {
    const path = window.location.pathname;

    if (isPathMatch(teknisiPaths, path)) return 'teknisi';
    if (isPathMatch(adminPaths, path)) return 'admin';
    if (isPathMatch(ownerPaths, path)) return 'owner';
    return 'user';
};

const getErrorMessage = (error) => {
    const data = error.response?.data;

    if (data?.errors) {
        return Object.values(data.errors).flat().join(', ');
    }

    if (data?.message) return data.message;

    if (error.code === 'ECONNABORTED') {
        return 'Request terlalu lama. Coba lagi sebentar.';
    }

    if (!error.response) {
        return 'Tidak dapat terhubung ke server. Periksa koneksi Anda.';
    }

    return 'Terjadi kesalahan. Silakan coba lagi.';
};

const getSuccessMessage = (response) => {
    if (response.config?.successMessage) return response.config.successMessage;
    if (response.data?.message) return response.data.message;

    const method = response.config?.method?.toLowerCase();

    if (method === 'post') return 'Data berhasil disimpan.';
    if (method === 'put' || method === 'patch') return 'Data berhasil diperbarui.';
    if (method === 'delete') return 'Data berhasil dihapus.';

    return '';
};

const shouldNotify = (config) => {
    return config?.showNotification !== false && config?.context === 'user';
};

const axiosInstance = axios.create({
    baseURL: API_BASE_URL,
    timeout: 30000, // 30 detik timeout
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'ngrok-skip-browser-warning': 'true', // Skip ngrok browser warning
    },
});

// Request interceptor untuk menambahkan token (sadar konteks admin/user)
axiosInstance.interceptors.request.use(
    (config) => {
        const context = getCurrentContext();
        config.context = context;

        let token;
        if (context === 'teknisi') {
            token = localStorage.getItem('teknisi_token');
        } else if (context === 'admin') {
            token = localStorage.getItem('admin_token');
        } else if (context === 'owner') {
            token = localStorage.getItem('owner_token');
        } else {
            token = localStorage.getItem('token');
        }

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor untuk handle error (sadar konteks admin/user)
axiosInstance.interceptors.response.use(
    (response) => {
        const method = response.config?.method?.toLowerCase();
        const shouldShowSuccess = shouldNotify(response.config) && method !== 'get';
        const message = getSuccessMessage(response);

        if (shouldShowSuccess && message) {
            notifySuccess(message);
        }

        return response;
    },
    (error) => {
        if (error.response?.status === 401) {
            const context = error.config?.context || getCurrentContext();

            if (context === 'teknisi') {
                // Token teknisi expired atau invalid
                localStorage.removeItem('teknisi_token');
                window.location.href = '/login-tech';
            } else if (context === 'admin') {
                // Token admin expired atau invalid
                localStorage.removeItem('admin_token');
                window.location.href = '/login-admin';
            } else if (context === 'owner') {
                // Token owner expired atau invalid
                localStorage.removeItem('owner_token');
                window.location.href = '/login-owner';
            } else {
                // Token user expired atau invalid
                localStorage.removeItem('token');
                notifyError('Sesi Anda berakhir. Silakan login kembali.');
                window.location.href = '/login-akun';
            }
        } else if (shouldNotify(error.config)) {
            notifyError(getErrorMessage(error));
        }
        return Promise.reject(error);
    }
);

export default axiosInstance;
