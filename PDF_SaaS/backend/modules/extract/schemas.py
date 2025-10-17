from pydantic import BaseModel
from typing import Literal

class ExtractRequest(BaseModel):
    file_id: str
    extract_type: Literal['text', 'images', 'tables']
