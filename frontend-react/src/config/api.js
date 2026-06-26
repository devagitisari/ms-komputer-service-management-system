// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

export const API_ENDPOINTS = {
    // Auth
    LOGIN: `${API_BASE_URL}/user/login`,
    REGISTER: `${API_BASE_URL}/user/register`,
    LOGOUT: `${API_BASE_URL}/user/logout`,
    ME: `${API_BASE_URL}/user/me`,
    GOOGLE_LOGIN: `${API_BASE_URL}/user/auth/google`,
    FORGOT_PASSWORD: `${API_BASE_URL}/user/forgot-password`,
    RESET_PASSWORD: `${API_BASE_URL}/user/reset-password`,

    // Profile
    PROFILE: `${API_BASE_URL}/user/profile`,
    PROFILE_PICTURE: `${API_BASE_URL}/user/profile/picture`,
    CHANGE_PASSWORD: `${API_BASE_URL}/user/change-password`,

    // Devices
    DEVICES: `${API_BASE_URL}/user/devices`,
    KATEGORI_MAINTENANCE: `${API_BASE_URL}/user/kategori-maintenance`,

    // Services
    SERVICES: `${API_BASE_URL}/user/services`,
    SERVICE_DETAIL: (code) => `${API_BASE_URL}/user/services/${code}`,
    SERVICE_PROGRESS: (code) => `${API_BASE_URL}/user/services/${code}/progress`,
    SERVICE_QR: (code) => `${API_BASE_URL}/user/services/${code}/qr`,
    HISTORY: `${API_BASE_URL}/user/history`,

    // Payments
    PAYMENT: (id) => `${API_BASE_URL}/user/payments/${id}`,
    PAYMENT_PAY: (id) => `${API_BASE_URL}/user/payments/${id}/pay`,
    PAYMENT_DETAILS: (id) => `${API_BASE_URL}/user/payments/${id}/details`,

    // Reviews
    REVIEWS: `${API_BASE_URL}/user/reviews`,
    REVIEW_DETAIL: (code) => `${API_BASE_URL}/user/reviews/${code}`,
    LATEST_REVIEWS: `${API_BASE_URL}/reviews/latest`,

    // Auth Admin
    ADMIN: {
        // Static endpoints
        LOGIN: `${API_BASE_URL}/admin/login`,
        LOGOUT: `${API_BASE_URL}/admin/logout`,
        PROFILE: `${API_BASE_URL}/admin/profile`,
        PROFILE_PICTURE: `${API_BASE_URL}/admin/profile/picture`,
        DASHBOARD: `${API_BASE_URL}/admin/dashboard`,
        SERVICES: `${API_BASE_URL}/admin/services`,
        CUSTOMERS: `${API_BASE_URL}/admin/customers`,
        TECH_NOTES: `${API_BASE_URL}/admin/tech-notes`,
        REVIEWS: `${API_BASE_URL}/admin/reviews`,
        REPORTS_SUMMARY: `${API_BASE_URL}/admin/reports/summary`,
        REPORTS_SERVICES: `${API_BASE_URL}/admin/reports/services`,
        REPORTS_PAYMENTS: `${API_BASE_URL}/admin/reports/payments`,
        EXPORT_SERVICES: `${API_BASE_URL}/admin/reports/export/services`,
        EXPORT_PAYMENTS: `${API_BASE_URL}/admin/reports/export/payments`,
        QR_SCAN: `${API_BASE_URL}/admin/qr/scan`,
        QR_PENDING: `${API_BASE_URL}/admin/qr/pending`,
        QR_PICKED: `${API_BASE_URL}/admin/qr/picked`,
        SEARCH: `${API_BASE_URL}/admin/search`,

        // Dynamic endpoints (fungsi dengan parameter ID)
        SERVICE_DETAIL: (id) => `${API_BASE_URL}/admin/services/${id}`,
        SERVICE_APPROVAL: (id) => `${API_BASE_URL}/admin/services/${id}/approval`,
        SERVICE_ASSIGN: (id) => `${API_BASE_URL}/admin/services/${id}/assign`,
        SERVICE_UPDATE_TECHNICIAN: (id) => `${API_BASE_URL}/admin/services/${id}/technician`,
        SERVICE_UPDATE_CATATAN: (id) => `${API_BASE_URL}/admin/services/${id}/catatan`,
        SERVICE_UPDATE_PAYMENT: (id) => `${API_BASE_URL}/admin/services/${id}/payment`,
        SERVICE_DELETE: (id) => `${API_BASE_URL}/admin/services/${id}`,
        SERVICE_PICKUP: (id) => `${API_BASE_URL}/admin/services/${id}/pickup`,
        CUSTOMER_DETAIL: (id) => `${API_BASE_URL}/admin/customers/${id}`,
        CUSTOMER_SERVICES: (id) => `${API_BASE_URL}/admin/customers/${id}/services`,
        TECH_NOTE_DETAIL: (id) => `${API_BASE_URL}/admin/tech-notes/${id}`,
        REVIEW_DETAIL: (id) => `${API_BASE_URL}/admin/reviews/${id}`,
        REVIEW_MARK_TESTIMONIAL: (id) => `${API_BASE_URL}/admin/reviews/${id}/mark-testimonial`,
        REVIEW_MARK_EVALUATION: (id) => `${API_BASE_URL}/admin/reviews/${id}/mark-evaluation`,
        TECHNICIAN_RATING: (id) => `${API_BASE_URL}/admin/teknisi/${id}/rating`,
        TECHNICIANS: `${API_BASE_URL}/admin/technicians`,
    },

    TEKNISI: {
        LOGIN: `${API_BASE_URL}/technician/login`,
        LOGOUT: `${API_BASE_URL}/technician/logout`,
        PROFILE: `${API_BASE_URL}/technician/profile`,
        PROFILE_PICTURE: `${API_BASE_URL}/technician/profile/picture`,
        SERVICES: `${API_BASE_URL}/technician/services`,
        SERVICE_DETAIL: (id) => `${API_BASE_URL}/technician/services/${id}`,
        SERVICE_PROGRESS: (id) => `${API_BASE_URL}/technician/services/${id}/progress`,
        // update tgl 12 Juni 2026 | aku tmbhin ini untuk update catatan teknisi (diproses)
        SERVICE_UPDATE_PROGRESS_CATATAN: (id) => `${API_BASE_URL}/technician/services/${id}/progress/catatan`,
        //================================================================
        SERVICE_UPDATE_CATATAN: (id) => `${API_BASE_URL}/technician/services/${id}/catatan`,
        NOTES: `${API_BASE_URL}/technician/notes`,
        NOTE_DETAIL: (id) => `${API_BASE_URL}/technician/notes/${id}`,
        REVIEWS: `${API_BASE_URL}/technician/reviews`,
        // update tgl 9 Juni 2026 | aku tmbhin ini utk ranking personal teknisi sesuai bulannya
        RANKING: `${API_BASE_URL}/technician/ranking`,
    },

    OWNER: {
        // Static endpoints
        LOGIN: `${API_BASE_URL}/owner/login`,
        LOGOUT: `${API_BASE_URL}/owner/logout`,
        PROFILE: `${API_BASE_URL}/owner/profile`,
        PROFILE_PICTURE: `${API_BASE_URL}/owner/profile/picture`,
        DASHBOARD: `${API_BASE_URL}/owner/dashboard`,
        SERVICES: `${API_BASE_URL}/owner/services`,
        CUSTOMERS: `${API_BASE_URL}/owner/customers`,
        REVIEWS: `${API_BASE_URL}/owner/reviews`,
        TECHNICIANS: `${API_BASE_URL}/owner/technicians`,
        REPORTS_SUMMARY: `${API_BASE_URL}/owner/reports/summary`,
        //ini yg ditmbhin buat laporan owner
        REPORTS_OMZET_PER_BULAN: `${API_BASE_URL}/owner/reports/omzet-per-bulan`,
        REPORTS_BREAKDOWN_JENIS: `${API_BASE_URL}/owner/reports/breakdown-jenis`,
        REPORTS_BREAKDOWN_METODE: `${API_BASE_URL}/owner/reports/breakdown-metode`,
        REPORTS_RIWAYAT_TRANSAKSI: `${API_BASE_URL}/owner/reports/riwayat-transaksi`,
        // === batas bwt tndain tkut lupa/ada error =====
        REPORTS_EXPORT_PDF: `${API_BASE_URL}/owner/reports/export/pdf`,
        REPORTS_EXPORT_EXCEL: `${API_BASE_URL}/owner/reports/export/excel`,
        //aku tmbhin ini
        KARYAWAN: `${API_BASE_URL}/owner/karyawan`,

        // Dynamic endpoints
        SERVICE_DETAIL: (id) => `${API_BASE_URL}/owner/services/${id}`,
        CUSTOMER_DETAIL: (id) => `${API_BASE_URL}/owner/customers/${id}`,
        CUSTOMER_SERVICES: (id) => `${API_BASE_URL}/owner/customers/${id}/services`,
        REVIEW_DETAIL: (id) => `${API_BASE_URL}/owner/reviews/${id}`,
        TECHNICIAN_RATING: (id) => `${API_BASE_URL}/owner/teknisi/${id}/rating`,
        // update tgl 9 Juni 2026 | aku tmbhin ini utk performa Teknisi: Top 3 & Service Stats
        PERFORMA_TOP3: `${API_BASE_URL}/owner/performa-teknisi/top3`,
        PERFORMA_SERVICE_STATS: `${API_BASE_URL}/owner/performa-teknisi/service-stats`,
        TECHNICIAN_NOTES: (id) => `${API_BASE_URL}/owner/teknisi/${id}/notes`,
        // ==== sama ini jg aku tmbhin ======
        KARYAWAN_UPDATE: (posisi, id) => `${API_BASE_URL}/owner/karyawan/${posisi}/${id}`,
        KARYAWAN_DELETE: (posisi, id) => `${API_BASE_URL}/owner/karyawan/${posisi}/${id}`,
        // Evaluasi Bisnis
        EVALUASI_SUMMARY: `${API_BASE_URL}/owner/evaluasi/summary`,
        EVALUASI_RATING_TREND: `${API_BASE_URL}/owner/evaluasi/rating-trend`,
        EVALUASI_TECHNICIAN_RATINGS: `${API_BASE_URL}/owner/evaluasi/technician-ratings`,
        EVALUASI_TOP_ISSUES: `${API_BASE_URL}/owner/evaluasi/top-issues`,
    }
};

export default API_BASE_URL;
