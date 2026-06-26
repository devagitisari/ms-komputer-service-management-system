# 📱 Akses dari HP - Panduan Lengkap

## 🚀 Quick Start (3 Langkah)

### 1. Setup Awal (Sekali Saja)
Klik kanan → **Run as Administrator**:
```
mobile-scripts\setup.bat
```

### 2. Jalankan Server
Double-click:
```
mobile-scripts\start.bat
```

### 3. Buka di HP
```
http://192.168.1.5:5173
```

**Pastikan HP dan PC di WiFi yang sama!**

---

## 📋 Script yang Tersedia

| Script | Fungsi |
|--------|--------|
| `setup.bat` | Setup awal (firewall, cache) - Run as Admin |
| `start.bat` | Jalankan backend + frontend |
| `stop.bat` | Stop semua server |
| `info.bat` | Lihat IP dan info |

---

## 🔧 Troubleshooting

### ❌ Tidak bisa akses dari HP?

**1. Cek WiFi**
- Pastikan HP dan PC di WiFi yang sama
- Jangan pakai VPN

**2. Cek Firewall**
```
mobile-scripts\setup.bat  (Run as Admin)
```

**3. Cek IP Berubah**
```
mobile-scripts\info.bat
```
Update URL di HP dengan IP yang baru

**4. Restart Server**
```
mobile-scripts\stop.bat
mobile-scripts\start.bat
```

### ❌ Google Login Error?

**Solusi 1: Update Google Console**
1. Buka: https://console.cloud.google.com/apis/credentials
2. Edit OAuth 2.0 Client
3. Tambahkan:
   - JavaScript origins: `http://192.168.1.5:5173`
   - Redirect URIs: `http://192.168.1.5:8000/api/user/auth/google/callback`

**Solusi 2: Pakai ngrok** (Recommended)
Lihat: [NGROK.md](NGROK.md)

---

## 🌐 Akses dari Internet (ngrok)

Jika ingin akses dari luar WiFi, lihat panduan lengkap di:
- [NGROK.md](NGROK.md)

---

## 💡 Tips

- **Testing sehari-hari** → Pakai WiFi lokal (lebih cepat)
- **Google OAuth** → Pakai ngrok (HTTPS required)
- **IP berubah** → Jalankan `info.bat` untuk cek IP baru
- **Port bentrok** → Edit port di script (8001, 5174)

---

## 📞 Need Help?

1. Jalankan `info.bat` untuk cek status
2. Cek log Laravel: `storage/logs/laravel.log`
3. Cek console browser: F12 → Console

---

**Last updated:** May 15, 2026
