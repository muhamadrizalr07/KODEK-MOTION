@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"

echo ============================================
echo   MOTION STUDIO - Local Dev Server
echo ============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [!] Node.js tidak ditemukan.
  echo     Install dulu dari https://nodejs.org ^(versi 20 atau lebih baru^).
  echo.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [1/2] Menginstall dependency ^(sekali saja^)...
  call npm install --no-audit --no-fund
  if errorlevel 1 (
    echo.
    echo [!] Install gagal. Cek koneksi internet lalu jalankan lagi.
    pause
    exit /b 1
  )
) else (
  echo [1/2] Dependency sudah terinstall, dilewati.
)

echo [2/2] Menjalankan server di http://localhost:5175 ...
start "" http://localhost:5175

echo.
echo   Buka browser ke: http://localhost:5175
echo   Hentikan server dengan Ctrl+C
echo.
call npm run dev

pause
