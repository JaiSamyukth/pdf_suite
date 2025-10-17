@echo off
echo Starting PDF SaaS Backend...
echo.

if not exist venv (
    echo Creating virtual environment...
    python -m venv venv
)

echo Activating virtual environment...
call venv\Scripts\activate

echo Installing dependencies...
pip install -r requirements.txt

echo Initializing database...
python init_db.py

echo.
echo Starting server at http://localhost:8000
echo API Docs at http://localhost:8000/docs
echo.

uvicorn main:app --reload --host 0.0.0.0 --port 8000
