from pydantic import BaseModel, validator
from typing import List

class PageRange(BaseModel):
    start: int
    end: int
    
    @validator('start', 'end')
    def validate_pages(cls, v):
        if v < 1:
            raise ValueError('Page numbers must be positive')
        return v
    
    @validator('end')
    def validate_range(cls, v, values):
        if 'start' in values and v < values['start']:
            raise ValueError('End page must be greater than or equal to start page')
        return v

class SplitRequest(BaseModel):
    file_id: str
    splits: List[PageRange]
    
    @validator('splits')
    def validate_splits(cls, v):
        if len(v) < 1:
            raise ValueError('At least one split range is required')
        return v
