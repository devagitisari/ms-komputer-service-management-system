@echo off
color 0A
cls
echo.
echo ========================================
echo Mobile Access Info
echo ========================================
echo.

for /f "tokens=2 delims=:" %%a in ('ipconfig ^| findstr /c:"IPv4 Address"') do (
    set IP=%%a
    goto :found
)
:found
set IP=%IP:~1%

echo Your IP: %IP%
echo.
echo URLs for phone:
echo   Frontend: http://%IP%:5173
echo   Backend:  http://%IP%:8000
echo.
echo Scripts:
echo   setup.bat  - First time setup
echo   start.bat  - Start servers
echo   stop.bat   - Stop servers
echo   info.bat   - This info
echo.
echo Docs: See mobile-docs folder
echo.
pause
