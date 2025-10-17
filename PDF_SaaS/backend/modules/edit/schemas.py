from pydantic import BaseModel, validator
from typing import List, Literal

class RotateRequest(BaseModel):
    file_id: str
    pages: List[int]
    angle: Literal[90, 180, 270]

class ReorderRequest(BaseModel):
    file_id: str
    new_order: List[int]
    
    @validator('new_order')
    def validate_order(cls, v):
        if len(v) != len(set(v)):
            raise ValueError('Duplicate page numbers in new order')
        return v

class DeleteRequest(BaseModel):
    file_id: str
    pages_to_delete: List[int]

class WatermarkRequest(BaseModel):
    file_id: str
    text: str
    opacity: float = 0.3
    
    @validator('opacity')
    def validate_opacity(cls, v):
        if not 0 < v <= 1:
            raise ValueError('Opacity must be between 0 and 1')
        return v
