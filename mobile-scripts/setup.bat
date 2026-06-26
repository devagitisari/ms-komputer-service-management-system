@echo off
echo ========================================
echo Setup Mobile Access
echo ========================================
echo.

echo [1/3] Adding Firewall Rules...
netsh advfirewall firewall delete rule name="Laravel Backend" >nul 2>&1
netsh advfirewall firewall delete rule name="Vite Frontend" >nul 2>&1
netsh advfirewall firewall add rule name="Laravel Backend" dir=in action=allow protocol=TCP localport=8000 >nul
netsh advfirewall firewall add rule name="Vite Frontend" dir=in action=allow protocol=TCP localport=5173 >nul
echo Done!

echo.
echo [2/3] Detecting IP Address...
for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4 Address"') do (
    set IP=%%a
    goto :found
)
:found
set IP=%IP:~1%
echo IP: %IP%

echo.
echo [3/3] Clearing Cache...
php artisan config:clear >nul 2>&1
php artisan cache:clear >nul 2>&1
echo Done!

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Access from phone: http://%IP%:5173
echo.
pause
