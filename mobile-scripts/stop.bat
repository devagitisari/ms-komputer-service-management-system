@echo off
echo ========================================
echo Stopping Servers
echo ========================================
echo.

taskkill /F /IM php.exe >nul 2>&1
taskkill /F /IM node.exe >nul 2>&1

echo All servers stopped!
echo.
pause
