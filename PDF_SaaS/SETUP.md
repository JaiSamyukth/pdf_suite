# PDF SaaS Toolkit - Setup Guide

## Quick Start (Docker - Recommended)

1. **Prerequisites**: Docker Desktop installed and running

2. **Run the application**:
   ```bash
   # Double-click START.bat (Windows)
   # OR run:
   docker-compose up --build
   ```

3. **Access**:
   - Frontend: http://localhost
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs

4. **First Use**:
   - Register a new account at http://localhost/register
   - Login and start using the tools

## Manual Setup (Development)

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt

# Setup PostgreSQL database first, then:
set DATABASE_URL=postgresql://pdfuser:pdfpass@localhost:5432/pdfsaas
python -c "from shared.database import Base, engine; Base.metadata.create_all(bind=engine)"

uvicorn main:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Environment Variables

Copy `.env.example` to `.env` and update:
- `SECRET_KEY`: Change to a secure random string
- `DATABASE_URL`: PostgreSQL connection string
- `GOOGLE_CLIENT_ID/SECRET`: For OAuth (optional)

## Features

- **Split**: Split PDFs into multiple files
- **Merge**: Combine multiple PDFs
- **Compress**: Reduce file size
- **Convert**: PDF to images/Word
- **Security**: Encrypt/decrypt PDFs
- **Edit**: Rotate pages, add watermarks
- **OCR**: Extract text from scanned PDFs
- **Extract**: Extract text, images, or tables

## Free Tier Limits

- 10 operations per hour
- Max file size: 10 MB
- Files auto-deleted after 10 minutes

## Tech Stack

Backend: FastAPI, PostgreSQL, pikepdf, pytesseract
Frontend: React, Vite, Tailwind CSS, React Router
