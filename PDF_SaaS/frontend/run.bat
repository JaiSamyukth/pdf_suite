@echo off
echo Starting PDF SaaS Frontend...
echo.

if not exist node_modules (
    echo Installing dependencies...
    npm install
)

echo.
echo Starting development server at http://localhost:3000
echo.

npm run dev
