import io
from pathlib import Path
from pikepdf import Pdf
from typing import List

def merge_pdfs(file_paths: List[Path]) -> io.BytesIO:
    """Merge multiple PDFs into one"""
    merged_pdf = Pdf.new()
    
    for file_path in file_paths:
        pdf = Pdf.open(file_path)
        merged_pdf.pages.extend(pdf.pages)
    
    output_buffer = io.BytesIO()
    merged_pdf.save(output_buffer)
    output_buffer.seek(0)
    
    return output_buffer
