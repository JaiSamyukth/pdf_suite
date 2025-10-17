import io
import zipfile
from pathlib import Path
from pikepdf import Pdf
from typing import List
from .schemas import PageRange

def split_pdf(file_path: Path, splits: List[PageRange]) -> io.BytesIO:
    """Split PDF into multiple files based on page ranges"""
    pdf = Pdf.open(file_path)
    total_pages = len(pdf.pages)
    
    # Validate ranges
    for split in splits:
        if split.end > total_pages:
            raise ValueError(f"Page range {split.start}-{split.end} exceeds total pages ({total_pages})")
    
    # Create ZIP with split PDFs
    zip_buffer = io.BytesIO()
    with zipfile.ZipFile(zip_buffer, 'w', zipfile.ZIP_DEFLATED) as zip_file:
        for idx, split in enumerate(splits, 1):
            output_pdf = Pdf.new()
            for page_num in range(split.start - 1, split.end):
                output_pdf.pages.append(pdf.pages[page_num])
            
            pdf_buffer = io.BytesIO()
            output_pdf.save(pdf_buffer)
            pdf_buffer.seek(0)
            
            zip_file.writestr(
                f"Unit_{idx}_Pages_{split.start}-{split.end}.pdf",
                pdf_buffer.read()
            )
    
    zip_buffer.seek(0)
    return zip_buffer
