# Quick Start Guide

## Easiest Way: Using Docker

1. **Make sure Docker Desktop is running**

2. **Double-click `start-docker.bat`** (or run in terminal):
   ```bash
   docker-compose up --build
   ```

3. **Open your browser**:
   - Frontend: http://localhost:3000
   - API Docs: http://localhost:8000/docs

4. **Stop the app**: Press `Ctrl+C` in the terminal

---

## Alternative: Manual Setup

### First Time Setup

1. **Backend Setup**:
   ```bash
   cd backend
   python -m venv venv
   venv\Scripts\activate
   pip install -r requirements.txt
   ```

2. **Frontend Setup**:
   ```bash
   cd frontend
   npm install
   ```

### Running the Application

**Option 1: Double-click `start.bat`** (Windows)

**Option 2: Manual (2 terminals)**

Terminal 1 (Backend):
```bash
cd backend
venv\Scripts\activate
uvicorn app.main:app --reload
```

Terminal 2 (Frontend):
```bash
cd frontend
npm run dev
```

---

## Usage

1. Upload a PDF file (drag & drop or click)
2. Enter number of splits (e.g., 5)
3. Enter page ranges for each part
4. Click "Split PDF"
5. Download the ZIP file with all parts

---

## Troubleshooting

**Backend won't start?**
- Make sure Python 3.11+ is installed
- Try: `pip install --upgrade pip`
- Then: `pip install -r requirements.txt`

**Frontend won't start?**
- Make sure Node.js 18+ is installed
- Delete `node_modules` folder
- Run: `npm install` again

**Docker issues?**
- Make sure Docker Desktop is running
- Try: `docker-compose down` then `docker-compose up --build`

---

Need help? Check README.md for detailed documentation.
