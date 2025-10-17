@echo off
echo Starting PDF Splitter with Docker...
echo.
echo This will build and start the application using Docker Compose
echo Frontend will be available at: http://localhost:3000
echo Backend API will be available at: http://localhost:8000
echo.
echo Press Ctrl+C to stop
echo.

docker-compose up --build
