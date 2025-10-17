import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, UploadFile, File, Depends, HTTPException
from fastapi.responses import StreamingResponse, JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session as DBSession
from pathlib import Path
from typing import List

from shared.database import engine, Base, get_db, User, Usage
from shared.auth import AuthService, get_current_user, UserCreate, UserLogin, Token
from shared.storage import StorageService
from shared.middleware import rate_limiter, validate_file_size, validate_pdf_file

from modules.split import split_pdf, SplitRequest
from modules.merge import merge_pdfs, MergeRequest
from modules.compress import compress_pdf, CompressRequest
from modules.convert import pdf_to_images, pdf_to_word, ConvertRequest
from modules.security import encrypt_pdf, decrypt_pdf, SecurityRequest
from modules.edit import rotate_pages, reorder_pages, delete_pages, add_watermark
from modules.edit import RotateRequest, ReorderRequest, DeleteRequest, WatermarkRequest
from modules.ocr import ocr_pdf, OCRRequest
from modules.extract import extract_text, extract_images, extract_tables, ExtractRequest

# Initialize database
Base.metadata.create_all(bind=engine)

storage = StorageService(base_path="temp")

@asynccontextmanager
async def lifespan(app: FastAPI):
    storage.start_cleanup()
    yield
    storage.stop_cleanup()

app = FastAPI(
    title="PDF SaaS Toolkit",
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

# ===== AUTH ROUTES =====

@app.post("/api/auth/register", response_model=Token)
async def register(user_data: UserCreate, db: DBSession = Depends(get_db)):
    user = AuthService.create_user(db, user_data)
    token = AuthService.create_access_token(str(user.id), user.email)
    AuthService.create_session(db, str(user.id), token)
    
    from shared.auth.schemas import UserResponse
    return Token(
        access_token=token,
        user=UserResponse.model_validate(user)
    )

@app.post("/api/auth/login", response_model=Token)
async def login(credentials: UserLogin, db: DBSession = Depends(get_db)):
    user = AuthService.authenticate_user(db, credentials)
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = AuthService.create_access_token(str(user.id), user.email)
    AuthService.create_session(db, str(user.id), token)
    
    from shared.auth.schemas import UserResponse
    return Token(
        access_token=token,
        user=UserResponse.model_validate(user)
    )

@app.get("/api/auth/me")
async def get_me(current_user: User = Depends(get_current_user)):
    from shared.auth.schemas import UserResponse
    return UserResponse.model_validate(current_user)

# ===== UPLOAD ROUTE =====

@app.post("/api/upload")
async def upload_file(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: DBSession = Depends(get_db)
):
    rate_limiter.check_rate_limit(str(current_user.id), current_user.tier)
    
    content = await file.read()
    max_size = rate_limiter.get_file_size_limit(current_user.tier)
    validate_file_size(content, max_size)
    validate_pdf_file(content)
    
    file_id = storage.generate_file_id()
    file_path = await storage.save_file(file_id, file.filename, content)
    
    from shared.database import File as FileModel
    file_record = FileModel(
        id=file_id,
        user_id=current_user.id,
        original_name=file.filename,
        storage_path=str(file_path),
        file_size=len(content),
        tool_name="upload"
    )
    db.add(file_record)
    db.commit()
    
    return {
        "file_id": file_id,
        "filename": file.filename,
        "file_size": len(content)
    }

# ===== SPLIT ROUTE =====

@app.post("/api/tools/split")
async def split_pdf_endpoint(
    request: SplitRequest,
    current_user: User = Depends(get_current_user),
    db: DBSession = Depends(get_db)
):
    file_path = Path(storage.base_path) / f"{request.file_id}_*"
    files = list(Path(storage.base_path).glob(f"{request.file_id}_*"))
    
    if not files:
        raise HTTPException(status_code=404, detail="File not found")
    
    try:
        zip_buffer = split_pdf(files[0], request.splits)
        
        usage = Usage(
            user_id=current_user.id,
            tool_name="split",
            file_size=files[0].stat().st_size,
            success=True
        )
        db.add(usage)
        db.commit()
        
        return StreamingResponse(
            zip_buffer,
            media_type="application/zip",
            headers={"Content-Disposition": "attachment; filename=split_result.zip"}
        )
    except Exception as e:
        usage = Usage(
            user_id=current_user.id,
            tool_name="split",
            file_size=files[0].stat().st_size,
            success=False,
            error_message=str(e)
        )
        db.add(usage)
        db.commit()
        raise HTTPException(status_code=500, detail=str(e))

# ===== MERGE ROUTE =====

@app.post("/api/tools/merge")
async def merge_pdf_endpoint(
    request: MergeRequest,
    current_user: User = Depends(get_current_user),
    db: DBSession = Depends(get_db)
):
    file_paths = []
    for file_id in request.file_ids:
        files = list(Path(storage.base_path).glob(f"{file_id}_*"))
        if not files:
            raise HTTPException(status_code=404, detail=f"File {file_id} not found")
        file_paths.append(files[0])
    
    try:
        merged_buffer = merge_pdfs(file_paths)
        
        total_size = sum(fp.stat().st_size for fp in file_paths)
        usage = Usage(
            user_id=current_user.id,
            tool_name="merge",
            file_size=total_size,
            success=True
        )
        db.add(usage)
        db.commit()
        
        return StreamingResponse(
            merged_buffer,
            media_type="application/pdf",
            headers={"Content-Disposition": "attachment; filename=merged.pdf"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ===== COMPRESS ROUTE =====

@app.post("/api/tools/compress")
async def compress_pdf_endpoint(
    request: CompressRequest,
    current_user: User = Depends(get_current_user),
    db: DBSession = Depends(get_db)
):
    files = list(Path(storage.base_path).glob(f"{request.file_id}_*"))
    if not files:
        raise HTTPException(status_code=404, detail="File not found")
    
    try:
        compressed_buffer = compress_pdf(files[0], request.quality)
        
        usage = Usage(
            user_id=current_user.id,
            tool_name="compress",
            file_size=files[0].stat().st_size,
            success=True
        )
        db.add(usage)
        db.commit()
        
        return StreamingResponse(
            compressed_buffer,
            media_type="application/pdf",
            headers={"Content-Disposition": "attachment; filename=compressed.pdf"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ===== CONVERT ROUTE =====

@app.post("/api/tools/convert")
async def convert_pdf_endpoint(
    request: ConvertRequest,
    current_user: User = Depends(get_current_user),
    db: DBSession = Depends(get_db)
):
    files = list(Path(storage.base_path).glob(f"{request.file_id}_*"))
    if not files:
        raise HTTPException(status_code=404, detail="File not found")
    
    try:
        if request.format in ['png', 'jpg']:
            result_buffer = pdf_to_images(files[0], request.format)
            media_type = "application/zip"
            filename = f"converted_images.zip"
        elif request.format == 'word':
            result_buffer = pdf_to_word(files[0])
            media_type = "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            filename = "converted.docx"
        
        usage = Usage(
            user_id=current_user.id,
            tool_name="convert",
            file_size=files[0].stat().st_size,
            success=True
        )
        db.add(usage)
        db.commit()
        
        return StreamingResponse(
            result_buffer,
            media_type=media_type,
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ===== SECURITY ROUTE =====

@app.post("/api/tools/security")
async def security_endpoint(
    request: SecurityRequest,
    current_user: User = Depends(get_current_user),
    db: DBSession = Depends(get_db)
):
    files = list(Path(storage.base_path).glob(f"{request.file_id}_*"))
    if not files:
        raise HTTPException(status_code=404, detail="File not found")
    
    try:
        if request.action == 'encrypt':
            result_buffer = encrypt_pdf(files[0], request.password)
        else:
            result_buffer = decrypt_pdf(files[0], request.password)
        
        usage = Usage(
            user_id=current_user.id,
            tool_name="security",
            file_size=files[0].stat().st_size,
            success=True
        )
        db.add(usage)
        db.commit()
        
        return StreamingResponse(
            result_buffer,
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename={request.action}ed.pdf"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ===== EDIT ROUTES =====

@app.post("/api/tools/rotate")
async def rotate_endpoint(
    request: RotateRequest,
    current_user: User = Depends(get_current_user),
    db: DBSession = Depends(get_db)
):
    files = list(Path(storage.base_path).glob(f"{request.file_id}_*"))
    if not files:
        raise HTTPException(status_code=404, detail="File not found")
    
    try:
        result_buffer = rotate_pages(files[0], request.pages, request.angle)
        
        usage = Usage(user_id=current_user.id, tool_name="rotate", file_size=files[0].stat().st_size, success=True)
        db.add(usage)
        db.commit()
        
        return StreamingResponse(
            result_buffer,
            media_type="application/pdf",
            headers={"Content-Disposition": "attachment; filename=rotated.pdf"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/tools/reorder")
async def reorder_endpoint(
    request: ReorderRequest,
    current_user: User = Depends(get_current_user),
    db: DBSession = Depends(get_db)
):
    files = list(Path(storage.base_path).glob(f"{request.file_id}_*"))
    if not files:
        raise HTTPException(status_code=404, detail="File not found")
    
    try:
        result_buffer = reorder_pages(files[0], request.new_order)
        
        usage = Usage(user_id=current_user.id, tool_name="reorder", file_size=files[0].stat().st_size, success=True)
        db.add(usage)
        db.commit()
        
        return StreamingResponse(
            result_buffer,
            media_type="application/pdf",
            headers={"Content-Disposition": "attachment; filename=reordered.pdf"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/tools/delete")
async def delete_endpoint(
    request: DeleteRequest,
    current_user: User = Depends(get_current_user),
    db: DBSession = Depends(get_db)
):
    files = list(Path(storage.base_path).glob(f"{request.file_id}_*"))
    if not files:
        raise HTTPException(status_code=404, detail="File not found")
    
    try:
        result_buffer = delete_pages(files[0], request.pages_to_delete)
        
        usage = Usage(user_id=current_user.id, tool_name="delete_pages", file_size=files[0].stat().st_size, success=True)
        db.add(usage)
        db.commit()
        
        return StreamingResponse(
            result_buffer,
            media_type="application/pdf",
            headers={"Content-Disposition": "attachment; filename=edited.pdf"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/tools/watermark")
async def watermark_endpoint(
    request: WatermarkRequest,
    current_user: User = Depends(get_current_user),
    db: DBSession = Depends(get_db)
):
    files = list(Path(storage.base_path).glob(f"{request.file_id}_*"))
    if not files:
        raise HTTPException(status_code=404, detail="File not found")
    
    try:
        result_buffer = add_watermark(files[0], request.text, request.opacity)
        
        usage = Usage(user_id=current_user.id, tool_name="watermark", file_size=files[0].stat().st_size, success=True)
        db.add(usage)
        db.commit()
        
        return StreamingResponse(
            result_buffer,
            media_type="application/pdf",
            headers={"Content-Disposition": "attachment; filename=watermarked.pdf"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ===== OCR ROUTE =====

@app.post("/api/tools/ocr")
async def ocr_endpoint(
    request: OCRRequest,
    current_user: User = Depends(get_current_user),
    db: DBSession = Depends(get_db)
):
    files = list(Path(storage.base_path).glob(f"{request.file_id}_*"))
    if not files:
        raise HTTPException(status_code=404, detail="File not found")
    
    try:
        text = ocr_pdf(files[0], request.language)
        
        usage = Usage(user_id=current_user.id, tool_name="ocr", file_size=files[0].stat().st_size, success=True)
        db.add(usage)
        db.commit()
        
        return JSONResponse(content={"text": text})
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ===== EXTRACT ROUTE =====

@app.post("/api/tools/extract")
async def extract_endpoint(
    request: ExtractRequest,
    current_user: User = Depends(get_current_user),
    db: DBSession = Depends(get_db)
):
    files = list(Path(storage.base_path).glob(f"{request.file_id}_*"))
    if not files:
        raise HTTPException(status_code=404, detail="File not found")
    
    try:
        if request.extract_type == 'text':
            text = extract_text(files[0])
            usage = Usage(user_id=current_user.id, tool_name="extract_text", file_size=files[0].stat().st_size, success=True)
            db.add(usage)
            db.commit()
            return JSONResponse(content={"text": text})
        
        elif request.extract_type == 'images':
            result_buffer = extract_images(files[0])
            media_type = "application/zip"
            filename = "extracted_images.zip"
        
        elif request.extract_type == 'tables':
            result_buffer = extract_tables(files[0])
            media_type = "application/zip"
            filename = "extracted_tables.zip"
        
        usage = Usage(user_id=current_user.id, tool_name=f"extract_{request.extract_type}", file_size=files[0].stat().st_size, success=True)
        db.add(usage)
        db.commit()
        
        return StreamingResponse(
            result_buffer,
            media_type=media_type,
            headers={"Content-Disposition": f"attachment; filename={filename}"}
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# ===== USER HISTORY =====

@app.get("/api/user/history")
async def get_history(
    current_user: User = Depends(get_current_user),
    db: DBSession = Depends(get_db)
):
    history = db.query(Usage).filter(Usage.user_id == current_user.id).order_by(Usage.created_at.desc()).limit(50).all()
    
    return [{
        "tool_name": h.tool_name,
        "file_size": h.file_size,
        "success": h.success,
        "created_at": h.created_at.isoformat()
    } for h in history]

# ===== ADMIN ROUTE =====

@app.get("/api/admin/stats")
async def admin_stats(
    current_user: User = Depends(get_current_user),
    db: DBSession = Depends(get_db)
):
    if current_user.tier != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    
    total_users = db.query(User).count()
    total_usage = db.query(Usage).count()
    
    return {
        "total_users": total_users,
        "total_operations": total_usage
    }

@app.get("/api/health")
async def health():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
