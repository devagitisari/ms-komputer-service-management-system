@echo off
echo ========================================
echo  Starting Laravel + Ngrok + React
echo ========================================
echo.
echo IMPORTANT: Ikuti langkah berikut dengan urutan:
echo 1. Jalankan Laravel server dulu
echo 2. Jalankan ngrok
echo 3. Update .env dengan URL ngrok
echo 4. Restart Laravel server
echo 5. Jalankan React
echo.

echo Step 1: Starting Laravel Server...
start "Laravel Server" cmd /k "cd /d %~dp0 && php artisan serve --host=0.0.0.0 --port=8000"

timeout /t 3 > nul

echo.
echo Step 2: Starting Ngrok...
echo Copy URL ngrok yang muncul dan update ke .env!
start "Ngrok Tunnel" cmd /k "ngrok http 8000"

echo.
echo ========================================
echo  NEXT STEPS:
echo ========================================
echo 1. Dari jendela ngrok, copy URL yang muncul (misal: https://abc123.ngrok-free.app)
echo 2. Edit file .env, ganti:
echo    APP_URL=https://your-ngrok-url.ngrok-free.app
echo    GOOGLE_REDIRECT_URI=https://your-ngrok-url.ngrok-free.app/api/user/auth/google/callback
echo    menjadi URL ngrok yang sebenarnya
echo 3. Restart Laravel server (close dan buka lagi)
echo 4. Jalankan React dengan: npm run dev
echo 5. Update callback di Google Console dan Midtrans Dashboard
echo.
pause