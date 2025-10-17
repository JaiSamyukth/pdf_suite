from pydantic import BaseModel

class OCRRequest(BaseModel):
    file_id: str
    language: str = 'eng'
