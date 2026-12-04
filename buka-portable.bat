@echo off
rem Buka versi portable (satu file HTML) di browser default.
rem Tidak butuh Node.js, tidak butuh terminal, tidak butuh server.
setlocal
cd /d "%~dp0"

if not exist "dist-portable\index.html" (
  echo [!] Belum ada build portable.
  echo     Jalankan dulu:  npm run build:portable
  echo.
  pause
  exit /b 1
)

start "" "%~dp0dist-portable\index.html"
