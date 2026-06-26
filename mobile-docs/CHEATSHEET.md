# 📋 Mobile Access - Cheatsheet

## 🚀 Quick Commands

```bash
# Setup (sekali saja - Run as Admin)
mobile-scripts\setup.bat

# Start servers
mobile-scripts\start.bat

# Stop servers
mobile-scripts\stop.bat

# Check info
mobile-scripts\info.bat
```

---

## 🌐 URLs

```
Local PC:
  Frontend: http://localhost:5173
  Backend:  http://localhost:8000

From Phone (WiFi):
  Frontend: http://192.168.1.5:5173
  Backend:  http://192.168.1.5:8000
```

---

## 🔧 Manual Commands

```bash
# Start Backend
php artisan serve --host=0.0.0.0 --port=8000

# Start Frontend
cd frontend-react && npm run dev -- --host

# Clear Cache
php artisan config:clear
php artisan cache:clear

# Check IP
ipconfig
```

---

## 🔍 Troubleshooting

| Problem | Solution |
|---------|----------|
| Can't access from phone | Check WiFi, run `setup.bat` as Admin |
| IP changed | Run `info.bat`, update URL on phone |
| Google login error | Use ngrok or update Google Console |
| Server not running | Run `stop.bat` then `start.bat` |

---

## 🔐 Default Login

```
Admin:    admin001@gmail.com / 123456
Teknisi:  tech@gmail.com / 123456
User:     user@gmail.com / 123456
```

---

## 💡 Tips

- WiFi lokal → Cepat, untuk testing
- ngrok → Lambat, untuk Google OAuth
- IP berubah → Cek dengan `info.bat`
- Port bentrok → Edit port di script
