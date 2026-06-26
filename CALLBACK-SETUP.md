# Panduan Setup Callback dengan Ngrok untuk Development

## 🚀 Mengapa Ngrok?
Ngrok memungkinkan localhost Anda diakses dari internet dengan URL public, perfect untuk testing callback Google OAuth dan Midtrans tanpa deploy ke server.

## � Prerequisites:
1. **Install Ngrok**: Download dari [ngrok.com](https://ngrok.com) dan extract ke PATH
2. **Laragon/XAMPP** running untuk MySQL
3. **Node.js** untuk React frontend

---

## 🔥 Cara Setup & Menjalankan:

### Step 1: Start Laravel + Ngrok
```bash
# Jalankan script ini untuk start Laravel dan ngrok bersamaan
double-click start-ngrok-servers.bat
```

### Step 2: Copy URL Ngrok
Dari jendela ngrok yang terbuka, copy URL seperti:
```
https://abc123.ngrok-free.app
```

### Step 3: Update .env dengan URL Ngrok
```bash
# Jalankan script ini dan masukkan URL ngrok
double-click update-ngrok-url.bat
```

### Step 4: Restart Laravel Server
Close dan buka kembali Laravel server agar perubahan .env terapply.

### Step 5: Start React Frontend
```bash
cd frontend-react
npm run dev
```

---

## 🌐 URL yang Akan Tersedia:

### Backend (melalui Ngrok):
- **API Base**: `https://your-ngrok-url.ngrok-free.app`
- **Google OAuth**: `https://your-ngrok-url.ngrok-free.app/api/user/auth/google`
- **Midtrans Callback**: `https://your-ngrok-url.ngrok-free.app/api/midtrans/callback`

### Frontend (localhost):
- **React App**: `http://localhost:5173`
- **Frontend akan tetap di localhost, hanya backend yang di-expose via ngrok**

---

## ⚙️ Setup di Console External Services:

### 1. Google OAuth Setup
1. Buka [Google Cloud Console](https://console.cloud.google.com/)
2. Pilih project → **APIs & Services > Credentials**
3. Edit OAuth 2.0 Client ID
4. **Authorized redirect URIs**, tambahkan:
   ```
   https://your-ngrok-url.ngrok-free.app/api/user/auth/google/callback
   ```

### 2. Midtrans Setup
1. Login ke [Midtrans Dashboard](https://dashboard.midtrans.com/)
2. **Settings > Configuration**
3. **Payment Notification URL**:
   ```
   https://your-ngrok-url.ngrok-free.app/api/midtrans/callback
   ```
4. **Finish Redirect URL**:
   ```
   http://localhost:5173/
   ```
5. **Error Redirect URL**:
   ```
   http://localhost:5173/pembayaran/
   ```

---

## 🧪 Testing:

### Test Google OAuth:
```bash
# Akses URL ini di browser
https://your-ngrok-url.ngrok-free.app/api/user/auth/google
```

### Test Midtrans Callback:
```bash
# GET request untuk info
curl https://your-ngrok-url.ngrok-free.app/api/midtrans/callback

# POST request simulasi Midtrans
curl -X POST https://your-ngrok-url.ngrok-free.app/api/midtrans/callback \
  -H "Content-Type: application/json" \
  -d '{
    "order_id": "ORDER-1-1234567890",
    "status_code": "200", 
    "gross_amount": "10000",
    "transaction_status": "settlement",
    "payment_type": "bank_transfer"
  }'
```

### Test Full Flow:
1. Buka React app: `http://localhost:5173`
2. Login dengan Google → Akan redirect ke ngrok URL → Kembali ke localhost dengan token
3. Buat service → Bayar → Midtrans akan callback ke ngrok URL

---

## ⚠️ Troubleshooting:

### Ngrok "Visit Site" Warning:
- Klik "Visit Site" button saat pertama buka ngrok URL
- Atau tambahkan header: `ngrok-skip-browser-warning: true`

### CORS Issues:
- Pastikan Laravel CORS config mengizinkan ngrok domain
- Check `config/cors.php` jika ada error

### Callback Tidak Masuk:
- Pastikan Laravel server running di port 8000
- Check apakah ngrok tunnel aktif: `ngrok status`
- Verifikasi URL di .env sudah benar

### Frontend Tidak Bisa Akses API:
- Frontend tetap akses via ngrok URL untuk API calls
- Check `frontend-react/.env.local` → `VITE_API_URL` harus ngrok URL

---

## 📝 File-file Helper:

- `start-ngrok-servers.bat` - Start Laravel + Ngrok
- `update-ngrok-url.bat` - Update .env dengan ngrok URL baru
- `reset-development.bat` - Clear cache dan restart
- `test-midtrans-callback.php` - Test callback manual

---

## 💡 Tips:

1. **Ngrok URL berubah setiap restart** (kecuali pakai paid account)
2. **Simpan URL ngrok** yang working untuk session development
3. **Update external services** saat ngrok URL berubah
4. **Frontend tetap localhost** - hanya backend yang via ngrok