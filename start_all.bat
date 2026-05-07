@echo off
set "ROOT=%~dp0"
echo =======================================================
echo    Master Startup: XAI CCTV Surveillance System
echo =======================================================

echo.
echo [1/3] Starting Face Authentication System (Port 5000)...
start "Face Auth" cmd /k "cd /d %ROOT%face && venv\Scripts\python.exe face_auth_live.py"

echo [2/3] Starting Main Backend API (Port 8000)...
start "Main Backend" cmd /k "cd /d %ROOT%final yr prj\xai-surveillance-system\backend && venv\Scripts\python.exe -m uvicorn app:app --host 0.0.0.0 --port 8000 --reload"

echo [3/3] Starting Main Frontend (Port 5173)...
start "Main Frontend" cmd /k "cd /d %ROOT%final yr prj\xai-surveillance-system\frontend && npm run dev"

echo.
echo Waiting for servers to initialize before opening browser...
timeout /t 3 /nobreak >nul
start http://localhost:5000

echo.
echo =======================================================
echo All services are starting in separate windows.
echo.
echo 1. Face Authentication page has been opened in your browser.
echo 2. Once verified, you will be redirected to the dashboard.
echo =======================================================
pause
