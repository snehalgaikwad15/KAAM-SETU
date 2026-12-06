@echo off
title KAAM-SETU Launcher
echo Starting KAAM-SETU Backend and Frontend...
set "PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH%"

start "KAAM-SETU Backend (Port 5000)" cmd /k "cd /d %~dp0backend && node server.js"
timeout /t 3 /nobreak >nul
start "KAAM-SETU Frontend (Port 5173)" cmd /k "cd /d %~dp0frontend && npm run dev"
timeout /t 3 /nobreak >nul

start http://localhost:5173
echo KAAM-SETU is running at http://localhost:5173
pause
