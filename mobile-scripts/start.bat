@echo off
echo ========================================
echo Starting Servers for Mobile Access
echo ========================================
echo.

for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4 Address"') do (
    set IP=%%a
    goto :found
)
:found
set IP=%IP:~1%

echo IP Address: %IP%
echo Frontend: http://%IP%:5173
echo Backend:  http://%IP%:8000
echo.

echo Starting Backend...
start "Laravel Backend" cmd /k "cd /d %~dp0.. && php artisan serve --host=0.0.0.0 --port=8000"

timeout /t 3 >nul

echo Starting Frontend...
start "React Frontend" cmd /k "cd /d %~dp0..\frontend-react && npm run dev -- --host"

echo.
echo ========================================
echo Servers Started!
echo ========================================
echo.
echo Open on your phone: http://%IP%:5173
echo Make sure phone and PC are on same WiFi!
echo.
pause
