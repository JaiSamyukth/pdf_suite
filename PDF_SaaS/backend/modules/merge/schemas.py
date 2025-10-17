from pydantic import BaseModel, validator
from typing import List

class MergeRequest(BaseModel):
    file_ids: List[str]
    
    @validator('file_ids')
    def validate_file_ids(cls, v):
        if len(v) < 2:
            raise ValueError('At least 2 files are required for merging')
        if len(v) > 20:
            raise ValueError('Maximum 20 files can be merged at once')
        return v
