@echo off
echo ========================================
echo  Update Ngrok URL di .env
echo ========================================
echo.
echo Masukkan URL ngrok Anda (tanpa trailing slash):
echo Contoh: https://abc123.ngrok-free.app
echo.
set /p NGROK_URL=URL Ngrok: 

if "%NGROK_URL%"=="" (
    echo Error: URL tidak boleh kosong!
    pause
    exit /b 1
)

echo.
echo Updating .env file dengan URL: %NGROK_URL%
echo.

REM Backup .env file
copy .env .env.backup > nul

REM Update APP_URL
powershell -Command "(Get-Content .env) -replace 'APP_URL=.*', 'APP_URL=%NGROK_URL%' | Set-Content .env"

REM Update GOOGLE_REDIRECT_URI  
powershell -Command "(Get-Content .env) -replace 'GOOGLE_REDIRECT_URI=.*', 'GOOGLE_REDIRECT_URI=%NGROK_URL%/api/user/auth/google/callback' | Set-Content .env"

echo ✅ .env file updated successfully!
echo.
echo Updated values:
echo - APP_URL=%NGROK_URL%
echo - GOOGLE_REDIRECT_URI=%NGROK_URL%/api/user/auth/google/callback
echo.
echo Callback URLs untuk setup:
echo - Google OAuth: %NGROK_URL%/api/user/auth/google/callback
echo - Midtrans: %NGROK_URL%/api/midtrans/callback
echo.
echo Restart Laravel server sekarang untuk apply changes!
echo.
pause