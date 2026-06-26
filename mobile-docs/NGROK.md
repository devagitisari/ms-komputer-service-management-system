# 🌐 Akses dari Internet dengan ngrok

Gunakan ngrok jika ingin:
- Akses dari luar WiFi (dari mana saja)
- Google OAuth work dengan HTTPS
- Share aplikasi ke orang lain

---

## 📥 Install ngrok

### 1. Download
https://ngrok.com/download

### 2. Extract
Extract ke folder (contoh: `C:\ngrok`)

### 3. Daftar Akun
https://dashboard.ngrok.com/signup (Gratis)

### 4. Setup Authtoken
```bash
ngrok config add-authtoken YOUR_TOKEN
```
Token bisa didapat di: https://dashboard.ngrok.com/get-started/your-authtoken

---

## 🚀 Cara Pakai

### 1. Start Backend & Frontend
```bash
# Terminal 1
php artisan serve --host=0.0.0.0 --port=8000

# Terminal 2
cd frontend-react
npm run dev -- --host
```

### 2. Buat Tunnel
```bash
# Terminal 3 - Backend
ngrok http 8000

# Terminal 4 - Frontend
ngrok http 5173
```

### 3. Catat URL ngrok
Contoh:
- Backend: `https://abc123.ngrok-free.app`
- Frontend: `https://xyz456.ngrok-free.app`

### 4. Update .env
```env
GOOGLE_REDIRECT_URI=https://abc123.ngrok-free.app/api/user/auth/google/callback
FRONTEND_URL=https://xyz456.ngrok-free.app
```

### 5. Update Google Console
1. Buka: https://console.cloud.google.com/apis/credentials
2. Edit OAuth 2.0 Client
3. Tambahkan:
   - JavaScript origins: `https://xyz456.ngrok-free.app`
   - Redirect URIs: `https://abc123.ngrok-free.app/api/user/auth/google/callback`

### 6. Clear Cache
```bash
php artisan config:clear
php artisan cache:clear
```

### 7. Akses dari HP
Buka browser: `https://xyz456.ngrok-free.app`

---

## ⚠️ Catatan

- **URL berubah** setiap restart (free plan)
- **Lebih lambat** dari akses lokal
- **Perlu update** Google Console setiap URL berubah
- **Paid plan** untuk URL tetap

---

## 📊 Perbandingan

| Aspek | WiFi Lokal | ngrok |
|-------|------------|-------|
| Kecepatan | ⚡ Cepat | 🐌 Lambat |
| Setup | ✅ Mudah | ⚠️ Perlu install |
| Google OAuth | ❌ Mungkin error | ✅ Work |
| Akses | 📍 WiFi sama | 🌍 Dari mana saja |
| Biaya | 💰 Gratis | 💰 Gratis* |

*Free plan: URL berubah setiap restart

---

## 💡 Recommendation

- **Development** → WiFi lokal
- **Demo & Google OAuth** → ngrok
- **Production** → Deploy ke hosting proper
