@echo off
echo ========================================
echo  Membuka Firewall untuk Vite Dev Server
echo ========================================
echo.

REM Cek apakah running sebagai administrator
net session >nul 2>&1
if %errorLevel% neq 0 (
    echo ERROR: Script ini harus dijalankan sebagai Administrator!
    echo Klik kanan file ini dan pilih "Run as administrator"
    echo.
    pause
    exit /b 1
)

echo Membuka port 5173 untuk Vite Dev Server...
netsh advfirewall firewall add rule name="Vite Dev Server" dir=in action=allow protocol=TCP localport=5173

if %errorLevel% equ 0 (
    echo.
    echo ========================================
    echo  SUKSES! Firewall sudah dibuka
    echo ========================================
    echo.
    echo Port 5173 sekarang bisa diakses dari jaringan lokal
    echo.
) else (
    echo.
    echo ERROR: Gagal membuka firewall
    echo.
)

pause
