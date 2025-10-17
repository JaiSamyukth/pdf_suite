from pydantic import BaseModel
from typing import Literal

class ConvertRequest(BaseModel):
    file_id: str
    format: Literal['png', 'jpg', 'word']
