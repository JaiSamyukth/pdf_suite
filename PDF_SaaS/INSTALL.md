# Installation Guide

## Option 1: Docker (Easiest - Recommended)

### Install Docker Desktop
1. Download Docker Desktop: https://www.docker.com/products/docker-desktop
2. Install and start Docker Desktop
3. Run `START.bat` or `docker-compose up --build`
4. Access app at http://localhost

## Option 2: Manual Setup

### Prerequisites
- Python 3.11+
- Node.js 18+
- PostgreSQL 15+
- Tesseract OCR
- Poppler Utils

### Install System Dependencies

**Windows:**
```bash
# Install Tesseract OCR
# Download from: https://github.com/UB-Mannheim/tesseract/wiki
# Add to PATH: C:\Program Files\Tesseract-OCR

# Install Poppler
# Download from: https://github.com/oschwartz10612/poppler-windows/releases/
# Extract and add bin folder to PATH
```

**Linux:**
```bash
sudo apt-get update
sudo apt-get install -y poppler-utils tesseract-ocr
```

**macOS:**
```bash
brew install poppler tesseract
```

### Setup PostgreSQL Database
```sql
CREATE DATABASE pdfsaas;
CREATE USER pdfuser WITH PASSWORD 'pdfpass';
GRANT ALL PRIVILEGES ON DATABASE pdfsaas TO pdfuser;
```

### Backend Setup
```bash
cd backend
python -m venv venv

# Windows:
venv\Scripts\activate

# Linux/Mac:
source venv/bin/activate

pip install -r requirements.txt

# Set environment variable
# Windows:
set DATABASE_URL=postgresql://pdfuser:pdfpass@localhost:5432/pdfsaas

# Linux/Mac:
export DATABASE_URL=postgresql://pdfuser:pdfpass@localhost:5432/pdfsaas

# Initialize database
python -c "from shared.database import Base, engine; Base.metadata.create_all(bind=engine)"

# Run server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

Frontend will run on http://localhost:3000 with proxy to backend at http://localhost:8000

## Production Deployment

### Docker Compose (Recommended)
```bash
docker-compose up -d
```

### Environment Variables
Create `.env` file:
```
DATABASE_URL=postgresql://user:pass@host:5432/dbname
SECRET_KEY=your-secret-key-at-least-32-characters
GOOGLE_CLIENT_ID=optional
GOOGLE_CLIENT_SECRET=optional
```

### Security Checklist
- [ ] Change SECRET_KEY to a random 32+ character string
- [ ] Change database password
- [ ] Setup HTTPS/SSL
- [ ] Configure CORS allowed origins
- [ ] Setup firewall rules
- [ ] Enable PostgreSQL authentication
- [ ] Regular database backups

## Troubleshooting

**Port already in use:**
- Backend: Change port in uvicorn command or docker-compose.yml
- Frontend: Change port in vite.config.js

**Database connection failed:**
- Verify PostgreSQL is running
- Check DATABASE_URL format
- Ensure database and user exist

**Import errors:**
- Reinstall dependencies: `pip install -r requirements.txt`
- Check Python version: `python --version`

**Tesseract not found:**
- Verify Tesseract is installed and in PATH
- Windows: Add to PATH: C:\Program Files\Tesseract-OCR

**Poppler not found:**
- Install poppler-utils
- Ensure poppler binaries are in PATH
