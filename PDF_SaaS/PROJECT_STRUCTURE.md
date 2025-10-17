# PDF SaaS Toolkit - Project Structure

## Overview
Full-stack PDF processing SaaS with 8 modular tools, authentication, and usage tracking.

## Architecture

```
PDF_SaaS/
├── backend/                          # FastAPI Backend
│   ├── shared/                       # Shared services
│   │   ├── auth/                     # JWT + OAuth authentication
│   │   │   ├── __init__.py
│   │   │   ├── service.py           # Auth logic, token generation
│   │   │   └── schemas.py           # Pydantic models
│   │   ├── database/                 # Database models & connection
│   │   │   ├── __init__.py
│   │   │   ├── database.py          # SQLAlchemy setup
│   │   │   └── models.py            # User, Session, Usage, File models
│   │   ├── storage/                  # File management
│   │   │   ├── __init__.py
│   │   │   └── service.py           # Upload, cleanup, sanitization
│   │   └── middleware/               # Rate limiting & validation
│   │       ├── __init__.py
│   │       ├── rate_limit.py        # Request throttling
│   │       └── validators.py        # File validation
│   │
│   ├── modules/                      # PDF Processing Modules
│   │   ├── split/                    # Split PDF by page ranges
│   │   │   ├── __init__.py
│   │   │   ├── service.py
│   │   │   └── schemas.py
│   │   ├── merge/                    # Combine multiple PDFs
│   │   ├── compress/                 # Reduce file size
│   │   ├── convert/                  # PDF ↔ Images/Word
│   │   ├── security/                 # Encrypt/decrypt
│   │   ├── edit/                     # Rotate, reorder, watermark
│   │   ├── ocr/                      # Text recognition
│   │   └── extract/                  # Extract text/images/tables
│   │
│   ├── temp/                         # Temporary file storage
│   ├── main.py                       # Main FastAPI application
│   ├── init_db.py                    # Database initialization script
│   ├── requirements.txt              # Python dependencies
│   ├── Dockerfile                    # Backend container config
│   ├── run.bat                       # Windows startup script
│   └── .gitignore
│
├── frontend/                         # React Frontend
│   ├── src/
│   │   ├── features/                 # Feature modules
│   │   │   ├── auth/                 # Login & Register pages
│   │   │   │   ├── Login.jsx
│   │   │   │   └── Register.jsx
│   │   │   ├── dashboard/            # Dashboard pages
│   │   │   │   ├── Dashboard.jsx    # Tool grid
│   │   │   │   ├── History.jsx      # Usage history
│   │   │   │   └── Settings.jsx     # User settings
│   │   │   └── tools/                # Tool-specific pages
│   │   │       ├── Split.jsx
│   │   │       ├── Merge.jsx
│   │   │       ├── Compress.jsx
│   │   │       ├── Convert.jsx
│   │   │       ├── Security.jsx
│   │   │       ├── Edit.jsx
│   │   │       ├── OCR.jsx
│   │   │       └── Extract.jsx
│   │   │
│   │   ├── components/               # Reusable UI components
│   │   │   ├── FileUpload.jsx       # Drag-drop upload
│   │   │   ├── ProgressBar.jsx      # Progress indicator
│   │   │   ├── Sidebar.jsx          # Navigation sidebar
│   │   │   └── ToolLayout.jsx       # Tool page wrapper
│   │   │
│   │   ├── hooks/                    # Custom React hooks
│   │   │   └── useAuth.js           # Authentication context
│   │   │
│   │   ├── services/                 # API client
│   │   │   └── api.js               # Axios API calls
│   │   │
│   │   ├── App.jsx                   # Main app with routing
│   │   ├── main.jsx                  # React entry point
│   │   └── index.css                 # Global styles
│   │
│   ├── public/                       # Static assets
│   ├── package.json                  # Node dependencies
│   ├── vite.config.js                # Vite configuration
│   ├── tailwind.config.js            # Tailwind CSS config
│   ├── nginx.conf                    # Production nginx config
│   ├── Dockerfile                    # Frontend container config
│   ├── run.bat                       # Windows startup script
│   └── .gitignore
│
├── docker-compose.yml                # Orchestration (Postgres + Backend + Frontend)
├── .env.example                      # Environment variables template
├── .gitignore                        # Git ignore rules
├── START.bat                         # Quick start script
├── SETUP.md                          # Setup instructions
├── INSTALL.md                        # Detailed installation guide
└── PROJECT_STRUCTURE.md              # This file

```

## Tech Stack

### Backend
- **Framework**: FastAPI 0.104+
- **Database**: PostgreSQL 15 + SQLAlchemy ORM
- **PDF Processing**: pikepdf, PyPDF2, pypdf, pdfplumber
- **Image Processing**: pdf2image, Pillow, img2pdf
- **OCR**: pytesseract, Tesseract OCR
- **Document Conversion**: python-docx, reportlab
- **Authentication**: python-jose (JWT), authlib (OAuth)
- **Storage**: Local filesystem with auto-cleanup

### Frontend
- **Framework**: React 18 + Vite
- **Routing**: React Router v6
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **UI Components**: Lucide React (icons), React Hot Toast (notifications)
- **State Management**: Context API (Auth)

### Infrastructure
- **Containerization**: Docker + Docker Compose
- **Web Server**: Nginx (production)
- **Database**: PostgreSQL 15

## API Endpoints

### Authentication
- `POST /api/auth/register` - Create new account
- `POST /api/auth/login` - Login with credentials
- `GET /api/auth/me` - Get current user info

### File Operations
- `POST /api/upload` - Upload PDF file

### PDF Tools
- `POST /api/tools/split` - Split PDF
- `POST /api/tools/merge` - Merge PDFs
- `POST /api/tools/compress` - Compress PDF
- `POST /api/tools/convert` - Convert PDF
- `POST /api/tools/security` - Encrypt/decrypt PDF
- `POST /api/tools/rotate` - Rotate pages
- `POST /api/tools/reorder` - Reorder pages
- `POST /api/tools/delete` - Delete pages
- `POST /api/tools/watermark` - Add watermark
- `POST /api/tools/ocr` - Extract text with OCR
- `POST /api/tools/extract` - Extract content

### User Management
- `GET /api/user/history` - Get usage history
- `GET /api/admin/stats` - Admin statistics

## Database Schema

### Users
- id (UUID, PK)
- email (String, unique)
- password_hash (String)
- oauth_provider (String, nullable)
- oauth_id (String, nullable)
- is_verified (Boolean)
- is_active (Boolean)
- tier (String: "free", "pro", "admin")
- created_at, updated_at (DateTime)

### Sessions
- id (UUID, PK)
- user_id (UUID, FK)
- token (String)
- expires_at (DateTime)
- created_at (DateTime)

### Usage Logs
- id (UUID, PK)
- user_id (UUID, FK)
- tool_name (String)
- file_size (BigInt)
- success (Boolean)
- error_message (Text)
- created_at (DateTime)

### Files
- id (UUID, PK)
- user_id (UUID, FK)
- original_name (String)
- storage_path (String)
- file_size (BigInt)
- tool_name (String)
- created_at (DateTime)

## Rate Limits

### Free Tier
- 10 requests per hour
- Max file size: 10 MB
- Auto file cleanup: 10 minutes

### Pro Tier (Future)
- 1000 requests per hour
- Max file size: 100 MB
- Extended file retention

## Security Features

- JWT-based authentication
- Password hashing (bcrypt)
- File type validation
- File size limits
- Rate limiting per user
- CORS protection
- Automatic file cleanup
- SQL injection prevention (ORM)

## Deployment

### Development
```bash
# Backend: backend/run.bat
# Frontend: frontend/run.bat
```

### Production (Docker)
```bash
docker-compose up -d
```

### Environment Variables
See `.env.example` for all configuration options.

## Modular Design

Each PDF tool is self-contained in its own module with:
- `service.py` - Core processing logic
- `schemas.py` - Request/response models
- `__init__.py` - Public API exports

This allows easy extraction of individual modules for separate deployment or GitHub repositories.

## Future Enhancements

- [ ] Stripe payment integration
- [ ] AWS S3 storage option
- [ ] Email verification system
- [ ] Password reset functionality
- [ ] Admin dashboard with analytics
- [ ] Batch processing queue (Celery/Redis)
- [ ] WebSocket for real-time progress
- [ ] Multi-language support
- [ ] Dark mode toggle
- [ ] Mobile-responsive improvements
