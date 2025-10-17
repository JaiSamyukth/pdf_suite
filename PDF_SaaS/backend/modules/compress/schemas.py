from pydantic import BaseModel, validator
from typing import Literal

class CompressRequest(BaseModel):
    file_id: str
    quality: Literal['low', 'medium', 'high'] = 'medium'
