@echo off
echo =======================================================
echo     Starting XAI CCTV Surveillance System
echo =======================================================

echo.
echo [1] Starting FastAPI Backend...
start "Backend API" cmd /k "cd xai-surveillance-system\backend && call venv\Scripts\activate && uvicorn app:app --host 0.0.0.0 --port 8000 --reload"

echo [2] Starting Vite Frontend...
start "Frontend App" cmd /k "cd xai-surveillance-system\frontend && npm run dev"

echo.
echo =======================================================
echo Services are starting in separate command windows.
echo - Backend available at: http://localhost:8000
echo - Frontend available at: http://localhost:5173 
echo - Close the opened command windows to stop the servers.
echo =======================================================
pause
