import os
import uuid
import asyncio
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.responses import StreamingResponse
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from .models import SplitRequest, UploadResponse, ErrorResponse
from .services.pdf_service import PDFService
from .services.cleanup_service import CleanupService
from .utils.validators import validate_pdf_file, validate_page_ranges, sanitize_filename

cleanup_service = CleanupService()

@asynccontextmanager
async def lifespan(app: FastAPI):
    cleanup_task = asyncio.create_task(cleanup_service.start())
    yield
    cleanup_service.stop()
    cleanup_task.cancel()

app = FastAPI(
    title="PDF Splitter API",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

pdf_service = PDFService()

@app.get("/api/v1/health")
async def health_check():
    return {"status": "healthy"}

@app.post("/api/v1/upload", response_model=UploadResponse)
async def upload_pdf(file: UploadFile = File(...)):
    try:
        if not file.filename:
            raise HTTPException(status_code=400, detail="No file provided")
        
        content = await file.read()
        
        is_valid, error_msg = validate_pdf_file(content, file.filename)
        if not is_valid:
            raise HTTPException(status_code=400, detail=error_msg)
        
        file_id = str(uuid.uuid4())
        safe_filename = sanitize_filename(file.filename)
        file_path = os.path.join(pdf_service.temp_dir, f"{file_id}_{safe_filename}")
        
        with open(file_path, "wb") as f:
            f.write(content)
        
        pdf_info = pdf_service.get_pdf_info(file_path)
        
        if pdf_info.get("encrypted"):
            pdf_service.cleanup_file(file_path)
            raise HTTPException(status_code=400, detail="PDF is password-protected and cannot be processed")
        
        return UploadResponse(
            file_id=file_id,
            filename=safe_filename,
            total_pages=pdf_info["total_pages"],
            file_size=len(content)
        )
    
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")

@app.post("/api/v1/split")
async def split_pdf(request: SplitRequest):
    try:
        files = [f for f in os.listdir(pdf_service.temp_dir) if f.startswith(request.file_id)]
        
        if not files:
            raise HTTPException(status_code=404, detail="File not found. It may have been cleaned up.")
        
        file_path = os.path.join(pdf_service.temp_dir, files[0])
        
        pdf_info = pdf_service.get_pdf_info(file_path)
        total_pages = pdf_info["total_pages"]
        
        is_valid, error_msg = validate_page_ranges(request.splits, total_pages)
        if not is_valid:
            raise HTTPException(status_code=400, detail=error_msg)
        
        zip_buffer = pdf_service.split_pdf(file_path, request.splits)
        
        return StreamingResponse(
            zip_buffer,
            media_type="application/zip",
            headers={
                "Content-Disposition": "attachment; filename=All_Units.zip"
            }
        )
    
    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Split failed: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
