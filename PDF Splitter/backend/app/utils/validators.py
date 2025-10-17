import magic
from typing import List, Tuple
from ..models import PageRange

MAX_FILE_SIZE = 300 * 1024 * 1024

def validate_pdf_file(file_content: bytes, filename: str) -> Tuple[bool, str]:
    if len(file_content) > MAX_FILE_SIZE:
        return False, f"File size exceeds maximum allowed size of 300MB"
    
    if not filename.lower().endswith('.pdf'):
        return False, "File must have .pdf extension"
    
    mime = magic.Magic(mime=True)
    file_type = mime.from_buffer(file_content)
    
    if file_type not in ['application/pdf', 'application/x-pdf']:
        return False, f"Invalid file type. Expected PDF, got {file_type}"
    
    return True, ""

def validate_page_ranges(splits: List[PageRange], total_pages: int) -> Tuple[bool, str]:
    if not splits:
        return False, "At least one page range is required"
    
    for idx, split in enumerate(splits, 1):
        if split.start < 1:
            return False, f"Split {idx}: Start page must be at least 1"
        
        if split.end > total_pages:
            return False, f"Split {idx}: End page {split.end} exceeds total pages {total_pages}"
        
        if split.start > split.end:
            return False, f"Split {idx}: Start page must be less than or equal to end page"
    
    sorted_splits = sorted(splits, key=lambda x: x.start)
    for i in range(len(sorted_splits) - 1):
        current_end = sorted_splits[i].end
        next_start = sorted_splits[i + 1].start
        
        if current_end >= next_start:
            return False, f"Page ranges overlap or are not in sequence: pages {current_end} and {next_start}"
    
    return True, ""

def sanitize_filename(filename: str) -> str:
    import re
    filename = re.sub(r'[<>:"/\\|?*]', '', filename)
    filename = filename.strip('. ')
    return filename or "document.pdf"
