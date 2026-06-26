@echo off
echo Adding Firewall Rules...

netsh advfirewall firewall add rule name="Laravel Backend" dir=in action=allow protocol=TCP localport=8000
netsh advfirewall firewall add rule name="Vite Frontend" dir=in action=allow protocol=TCP localport=5173

echo.
echo Firewall rules added!
echo Backend port 8000 and Frontend port 5173 are now allowed.
pause
