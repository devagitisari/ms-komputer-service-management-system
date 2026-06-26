# Website Service Laptop

Sistem manajemen service laptop berbasis web dengan Laravel (Backend) dan React (Frontend).

## 🚀 Quick Start

### 1. Setup Database
```bash
php artisan migrate:fresh --seed
php artisan storage:link
```

### 2. Start Server

**Untuk Akses Lokal (PC):**
```bash
# Backend (Laravel)
php artisan serve

# Frontend (React) - terminal baru
cd frontend-react
npm run dev
```

**Untuk Akses dari HP/Mobile:**
```bash
# Setup awal (sekali saja - Run as Admin)
mobile-scripts\setup.bat

# Jalankan server
START-MOBILE.bat
```

📱 **Panduan lengkap:** [MOBILE-README.md](MOBILE-README.md)

### 3. Login
- **Admin:** admin001@gmail.com / 123456
- **Teknisi:** tech@gmail.com / 123456
- **User:** user@gmail.com / 123456

---

## 📚 Documentation

Semua dokumentasi lengkap ada di folder **[project_documentation](project_documentation/)** (14 files)

### 📖 Start Here:
- [Documentation Index](project_documentation/INDEX.md) - Navigasi lengkap semua dokumentasi
- [Documentation README](project_documentation/README.md) - Panduan dokumentasi

### 🔥 Most Used:
- 🔑 [Quick Login Reference](project_documentation/QUICK_LOGIN_REFERENCE.md) - Kredensial login
- 🔧 [Troubleshooting Login](project_documentation/TROUBLESHOOTING_LOGIN.md) - Solusi masalah login
- 👤 [Profile Picture API](project_documentation/PROFILE_PICTURE_API.md) - API upload foto profil
- 📊 [Export Laporan](project_documentation/EXPORT_LAPORAN.md) - Export ke Excel
- 📧 [Setup Email Gmail](project_documentation/SETUP_EMAIL_GMAIL.md) - Konfigurasi email

---

## 🛠️ Tech Stack

### Backend
- Laravel 13
- MySQL
- Laravel Sanctum (Authentication)
- Laravel Excel (Export)
- Midtrans (Payment Gateway)

### Frontend
- React + Vite
- Axios
- React Router
- Lucide Icons

---

## 📦 Features

- ✅ User, Admin, Technician authentication
- ✅ Service management
- ✅ Payment integration (Midtrans)
- ✅ QR code pickup system
- ✅ Review & rating
- ✅ Profile picture upload
- ✅ Forgot password with email
- ✅ Google OAuth login
- ✅ Export reports to Excel
- ✅ Real-time service progress tracking
- ✅ **Mobile access support** (WiFi & Internet via ngrok)

---

## 🔐 Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin001@gmail.com | 123456 |
| Teknisi | tech@gmail.com | 123456 |
| User | user@gmail.com | 123456 |

⚠️ **Change passwords in production!**

---

## 📁 Project Structure

```
website-service-laptop/
├── app/                    # Laravel application
├── database/              # Migrations & seeders
├── frontend-react/        # React frontend
├── project_documentation/ # 📚 All project docs
├── mobile-scripts/        # 🚀 Scripts untuk akses mobile
├── mobile-docs/           # 📱 Dokumentasi mobile access
├── routes/               # API routes
└── storage/              # File storage
```

## 🔧 Mobile Scripts

| Script | Fungsi |
|--------|--------|
| `mobile-scripts/setup.bat` | Setup awal (firewall, cache) - Run as Admin |
| `mobile-scripts/start.bat` | Jalankan backend + frontend |
| `mobile-scripts/stop.bat` | Stop semua server |
| `mobile-scripts/info.bat` | Lihat IP dan info |

---

## 🧪 Testing

### Backend API
```bash
# Test admin login
curl -X POST "http://192.168.1.6:8000/api/admin/login" \
  -H "Content-Type: application/json" \
  -d '{"email_admin":"admin001@gmail.com","pw_admin":"123456"}'
```

### Frontend
1. Open browser: `http://192.168.1.6:5173`
2. Login dengan kredensial default
3. Test fitur-fitur yang tersedia

---

## 📝 Common Commands

```bash
# Reset database
php artisan migrate:fresh --seed

# Clear cache
php artisan config:clear
php artisan cache:clear
php artisan route:clear

# Create storage link
php artisan storage:link

# Run specific seeder
php artisan db:seed --class=UserSeeder
```

---

## 🆘 Troubleshooting

**Login gagal?**
- Cek [Troubleshooting Login](project_documentation/TROUBLESHOOTING_LOGIN.md)
- Pastikan database sudah di-seed
- Pastikan server Laravel running

**Email tidak terkirim?**
- Cek [Setup Email Gmail](project_documentation/SETUP_EMAIL_GMAIL.md)
- Pastikan SMTP credentials benar di `.env`

**File upload error?**
- Jalankan `php artisan storage:link`
- Cek permission folder `storage/`

**Tidak bisa akses dari HP?**
- Jalankan `mobile-scripts\info.bat` untuk cek IP
- Pastikan HP dan PC di WiFi yang sama
- Lihat [MOBILE-README.md](MOBILE-README.md)

---

## 📖 Full Documentation

Lihat folder **[project_documentation](project_documentation/)** untuk:
- Setup guides
- API documentation
- Feature guides
- Troubleshooting
- Configuration

Start dengan [Documentation Index](project_documentation/INDEX.md)

---

## 🔄 Updates

### Latest Features (May 2026)
- ✨ Profile picture upload (User, Admin, Technician)
- ✨ Export reports to Excel
- ✨ Forgot password with email
- ✨ Improved authentication flow

---

## 📞 Support

1. Check [Documentation Index](project_documentation/INDEX.md)
2. Review [Troubleshooting Guide](project_documentation/TROUBLESHOOTING_LOGIN.md)
3. Check Laravel logs: `storage/logs/laravel.log`

---

**Version:** 1.0.0  
**Last Updated:** May 3, 2026
