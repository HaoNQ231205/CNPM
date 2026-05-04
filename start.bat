@echo off
echo ===================================================
echo     RentOS - Hệ thống Quản lý Phòng trọ
echo ===================================================
echo.

echo [1/2] Khởi động Backend server (port 5000)...
start "RentOS Backend" cmd /k "cd /d %~dp0backend && npm run dev"

timeout /t 2 /nobreak > nul

echo [2/2] Khởi động Frontend server (Vite)...
start "RentOS Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo ===================================================
echo Hệ thống đang khởi động!
echo.
echo   Backend:  http://localhost:5000
echo   Frontend: http://localhost:5173
echo.
echo   Tài khoản demo:
echo     Chủ trọ:    admin@example.com / password123
echo     Người thuê: tenant1@example.com / password123
echo.
echo Đóng các cửa sổ cmd để tắt server.
echo ===================================================
pause
