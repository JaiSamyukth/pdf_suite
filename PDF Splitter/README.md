# PDF Splitter - Full Stack Application

A modern, full-stack web application for splitting PDF files into multiple parts based on custom page ranges. Built with FastAPI backend and React frontend.

## Features

- 📤 **Drag & Drop Upload** - Easy file upload with drag-and-drop or file picker
- 📄 **Smart Validation** - Validates PDF files, page ranges, and prevents overlaps
- ✂️ **Custom Splitting** - Split PDFs into any number of parts with custom page ranges
- 📦 **ZIP Download** - All split files bundled into a single ZIP for easy download
- 🔒 **Auto Cleanup** - Temporary files automatically deleted after 10 minutes
- 🎨 **Modern UI** - Clean, responsive interface built with React and Tailwind CSS
- 📊 **Progress Tracking** - Real-time progress bars for upload and split operations
- ⚡ **Fast Processing** - Async operations with optimized PDF handling

## Tech Stack

### Backend
- **FastAPI** - Modern, fast web framework
- **pikepdf** - High-performance PDF manipulation
- **Python 3.11** - Latest Python features
- **Uvicorn** - ASGI server for production

### Frontend
- **React 18** - Modern React with hooks
- **Vite** - Lightning-fast build tool
- **Tailwind CSS** - Utility-first styling
- **Axios** - HTTP client for API calls
- **React Hot Toast** - Beautiful notifications

## Prerequisites

### Option 1: Docker (Recommended)
- Docker Desktop or Docker Engine
- Docker Compose

### Option 2: Manual Setup
- Python 3.11+
- Node.js 18+
- npm or yarn

## Quick Start with Docker

1. **Clone or navigate to the project directory**
   ```bash
   cd "D:\Files\PDF Splitter"
   ```

2. **Start the application**
   ```bash
   docker-compose up --build
   ```

3. **Access the application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - API Docs: http://localhost:8000/docs

4. **Stop the application**
   ```bash
   docker-compose down
   ```

## Manual Setup

### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Create virtual environment**
   ```bash
   python -m venv venv
   ```

3. **Activate virtual environment**
   - Windows: `venv\Scripts\activate`
   - Linux/Mac: `source venv/bin/activate`

4. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

5. **Run the backend**
   ```bash
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
   ```

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Run the development server**
   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   ```

## Usage

1. **Upload a PDF**
   - Drag and drop a PDF file or click to browse
   - Maximum file size: 300MB
   - Only PDF files are accepted

2. **Specify Number of Splits**
   - Enter how many parts you want (e.g., 5)
   - Input fields will be generated automatically

3. **Enter Page Ranges**
   - For each part, specify start and end pages
   - Example for a 82-page book split into 5 units:
     - Unit 1: Pages 1-12
     - Unit 2: Pages 13-27
     - Unit 3: Pages 28-45
     - Unit 4: Pages 46-63
     - Unit 5: Pages 64-82

4. **Split & Download**
   - Click "Split PDF" button
   - Wait for processing (progress bar shows status)
   - `All_Units.zip` will be downloaded automatically

## API Endpoints

### Health Check
```
GET /api/v1/health
```

### Upload PDF
```
POST /api/v1/upload
Content-Type: multipart/form-data
Body: file (PDF file)

Response:
{
  "file_id": "uuid-string",
  "filename": "document.pdf",
  "total_pages": 82,
  "file_size": 1234567
}
```

### Split PDF
```
POST /api/v1/split
Content-Type: application/json
Body:
{
  "file_id": "uuid-string",
  "splits": [
    {"start": 1, "end": 12},
    {"start": 13, "end": 27},
    {"start": 28, "end": 45}
  ]
}

Response: ZIP file (application/zip)
```

## Project Structure

```
PDF Splitter/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                 # FastAPI application
│   │   ├── models.py               # Pydantic models
│   │   ├── services/
│   │   │   ├── pdf_service.py      # PDF splitting logic
│   │   │   └── cleanup_service.py  # Auto cleanup
│   │   └── utils/
│   │       └── validators.py       # Validation functions
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── FileUpload.jsx      # Upload component
│   │   │   ├── SplitForm.jsx       # Split form with validation
│   │   │   └── ProgressBar.jsx     # Progress indicator
│   │   ├── App.jsx                 # Main application
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

## Configuration

### Backend Configuration

Edit `backend/app/services/cleanup_service.py` to change cleanup interval:
```python
max_age_seconds = 600  # 10 minutes (default)
```

Edit `backend/app/utils/validators.py` to change max file size:
```python
MAX_FILE_SIZE = 300 * 1024 * 1024  # 300MB (default)
```

### Frontend Configuration

Edit `frontend/vite.config.js` to change API proxy settings:
```javascript
proxy: {
  '/api': {
    target: 'http://localhost:8000',
    changeOrigin: true,
  }
}
```

## Security Features

- **File Type Validation** - Only PDF files accepted (MIME type check)
- **File Size Limits** - Maximum 300MB per file
- **Filename Sanitization** - Removes dangerous characters
- **Auto Cleanup** - Files deleted after 10 minutes
- **CORS Protection** - Configurable allowed origins
- **Input Validation** - All inputs validated on frontend and backend

## Error Handling

The application handles various error scenarios:
- Invalid file type or corrupted PDFs
- Password-protected PDFs
- Overlapping or invalid page ranges
- Page numbers exceeding total pages
- Network errors and timeouts
- File size exceeded

All errors display user-friendly messages with specific details.

## Performance Optimization

- **Async Operations** - Non-blocking file processing
- **Streaming Responses** - Efficient large file handling
- **In-Memory ZIP Creation** - No disk I/O for ZIP creation
- **Background Cleanup** - Automated cleanup without blocking
- **Optimized PDF Library** - pikepdf uses QPDF (C++ based)

## Troubleshooting

### Backend Issues

**Import Error with python-magic-bin**
```bash
pip install python-magic-bin
```

**Port 8000 already in use**
```bash
# Change port in uvicorn command
uvicorn app.main:app --port 8001
```

### Frontend Issues

**Module not found errors**
```bash
rm -rf node_modules package-lock.json
npm install
```

**Build fails**
```bash
npm run build -- --debug
```

## Future Enhancements

- [ ] PDF merging functionality
- [ ] Page reordering
- [ ] Text extraction
- [ ] PDF compression
- [ ] Batch processing
- [ ] User authentication
- [ ] Cloud storage integration
- [ ] Preview pages before splitting

## License

MIT License - Feel free to use this project for any purpose.

## Support

For issues or questions, please check:
- API Documentation: http://localhost:8000/docs
- Backend logs: `docker-compose logs backend`
- Frontend logs: Browser console

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

---

Built with ❤️ using FastAPI and React
