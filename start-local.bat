@echo off
setlocal
cd /d "%~dp0"

where python >nul 2>nul
if errorlevel 1 (
  echo Python was not found.
  echo Install Python from python.org, or just double-click index.html instead.
  pause
  exit /b 1
)

start "Paisa local server" cmd /k python -m http.server 8000 --bind 127.0.0.1
timeout /t 2 /nobreak >nul
start "" http://localhost:8000/
exit /b 0
