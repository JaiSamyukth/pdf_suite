@echo off
echo Starting PDF Splitter Application...
echo.
echo This will start both backend (port 8000) and frontend (port 3000)
echo Backend API docs will be available at: http://localhost:8000/docs
echo Frontend will be available at: http://localhost:3000
echo.
echo Press Ctrl+C to stop the application
echo.

cd backend
start cmd /k "title Backend Server && python -m venv venv && venv\Scripts\activate && pip install -r requirements.txt && uvicorn app.main:app --reload --host 0.0.0.0 --port 8000"

timeout /t 3 >nul

cd ..\frontend
start cmd /k "title Frontend Server && npm install && npm run dev"

echo.
echo Application is starting...
echo Please wait for both servers to initialize
echo.
