from pydantic import BaseModel, validator
from typing import Literal

class SecurityRequest(BaseModel):
    file_id: str
    action: Literal['encrypt', 'decrypt']
    password: str
    
    @validator('password')
    def validate_password(cls, v):
        if len(v) < 4:
            raise ValueError('Password must be at least 4 characters')
        return v
