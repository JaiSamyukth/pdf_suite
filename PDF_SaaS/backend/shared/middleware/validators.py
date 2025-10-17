from fastapi import HTTPException
import magic

def validate_file_size(content: bytes, max_size: int):
    if len(content) > max_size:
        max_mb = max_size / (1024 * 1024)
        raise HTTPException(
            status_code=400,
            detail=f"File size exceeds limit of {max_mb:.0f}MB"
        )

def validate_pdf_file(content: bytes) -> bool:
    if len(content) < 4:
        raise HTTPException(status_code=400, detail="File is too small to be a valid PDF")
    
    # Check PDF header
    if not content.startswith(b'%PDF'):
        raise HTTPException(status_code=400, detail="File is not a valid PDF")
    
    # Check MIME type
    try:
        mime = magic.Magic(mime=True)
        file_type = mime.from_buffer(content)
        if file_type != 'application/pdf':
            raise HTTPException(status_code=400, detail="File type must be PDF")
    except:
        pass  # Skip if python-magic fails
    
    return True
