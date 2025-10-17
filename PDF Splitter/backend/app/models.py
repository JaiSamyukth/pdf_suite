from pydantic import BaseModel, Field, field_validator
from typing import List

class PageRange(BaseModel):
    start: int = Field(..., ge=1, description="Starting page number (1-indexed)")
    end: int = Field(..., ge=1, description="Ending page number (1-indexed)")
    
    @field_validator('end')
    @classmethod
    def end_must_be_greater_or_equal(cls, v, info):
        if 'start' in info.data and v < info.data['start']:
            raise ValueError('End page must be greater than or equal to start page')
        return v

class SplitRequest(BaseModel):
    file_id: str = Field(..., description="ID of the uploaded file")
    splits: List[PageRange] = Field(..., min_length=1, description="List of page ranges to split")

class UploadResponse(BaseModel):
    file_id: str
    filename: str
    total_pages: int
    file_size: int

class ErrorResponse(BaseModel):
    error: str
    details: str = None
