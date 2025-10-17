# PDF SaaS Toolkit

A modern, full-stack web application for comprehensive PDF processing. Built with FastAPI backend and React frontend, featuring 8 powerful PDF tools with user authentication and usage tracking.

## Features

### Core PDF Tools
- **Split** - Split PDFs by custom page ranges
- **Merge** - Combine multiple PDFs into one
- **Compress** - Reduce file size with quality options
- **Convert** - PDF to images (PNG/JPG) or Word documents
- **Security** - Encrypt or decrypt PDFs with password protection
- **Edit** - Rotate pages and add watermarks
- **OCR** - Extract text from scanned documents
- **Extract** - Extract text, images, or tables from PDFs

### Platform Features
- User authentication (JWT + OAuth Google)
- Usage tracking and history
- Rate limiting per user tier
- Automatic file cleanup (10 minutes)
- Drag-and-drop file upload
- Real-time progress tracking
- Responsive design

## Quick Start

### With Docker (Recommended)
```bash
# 1. Install Docker Desktop (https://docker.com)
# 2. Run the application
docker-compose up --build

# Access at http://localhost
```

### Without Docker
```bash
# Backend
cd backend
run.bat  # Windows

# Frontend (in separate terminal)
cd frontend
run.bat  # Windows
```

See [INSTALL.md](INSTALL.md) for detailed setup instructions.

## Tech Stack

**Backend**: FastAPI, PostgreSQL, SQLAlchemy, pikepdf, pytesseract  
**Frontend**: React 18, Vite, Tailwind CSS, React Router  
**Infrastructure**: Docker, Nginx, PostgreSQL

## Project Structure

See [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) for complete architecture.

```
PDF_SaaS/
├── backend/          # FastAPI backend with 8 PDF modules
├── frontend/         # React SPA with Tailwind
├── docker-compose.yml
└── START.bat
```

## API Documentation

Once running, visit:
- **API Docs**: http://localhost:8000/docs
- **Frontend**: http://localhost

## Usage Limits (Free Tier)

- 10 operations per hour
- Max file size: 10 MB
- Files deleted after 10 minutes

## Development

### Backend
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
python init_db.py
uvicorn main:app --reload
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```

## Environment Configuration

Copy `.env.example` to `.env` and configure:
```env
DATABASE_URL=postgresql://user:pass@localhost:5432/pdfsaas
SECRET_KEY=your-secret-key-minimum-32-characters
GOOGLE_CLIENT_ID=optional
GOOGLE_CLIENT_SECRET=optional
```

## Security

- JWT authentication with 30-day token expiry
- Bcrypt password hashing
- Rate limiting per user
- File type and size validation
- Automatic cleanup of temporary files
- CORS protection

## Deployment

### Production with Docker
```bash
docker-compose up -d
```

### Manual Deployment
See [INSTALL.md](INSTALL.md) for production deployment guide.

## Contributing

Each PDF module is self-contained and can be extracted to a separate repository:
```
backend/modules/split/     # Standalone split module
backend/modules/merge/     # Standalone merge module
...
```

## License

MIT License - See LICENSE file

## Support

For issues or questions:
- Check [INSTALL.md](INSTALL.md) for troubleshooting
- Review [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) for architecture
- Visit API docs at http://localhost:8000/docs

## Screenshots

### Dashboard
Clean, minimalistic interface with 8 tool cards

### Tools
Each tool has dedicated UI with drag-drop upload and real-time progress

### History
View all past operations with success/failure status

---

Built with modern web technologies for production-ready PDF processing.
