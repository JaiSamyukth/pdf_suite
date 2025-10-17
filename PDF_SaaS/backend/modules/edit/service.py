import io
from pathlib import Path
from pikepdf import Pdf
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import letter
from typing import List

def rotate_pages(file_path: Path, pages: List[int], angle: int) -> io.BytesIO:
    """Rotate specific pages"""
    pdf = Pdf.open(file_path)
    
    for page_num in pages:
        if 1 <= page_num <= len(pdf.pages):
            pdf.pages[page_num - 1].rotate(angle, relative=True)
    
    output_buffer = io.BytesIO()
    pdf.save(output_buffer)
    output_buffer.seek(0)
    
    return output_buffer

def reorder_pages(file_path: Path, new_order: List[int]) -> io.BytesIO:
    """Reorder pages based on new sequence"""
    pdf = Pdf.open(file_path)
    
    if len(new_order) != len(pdf.pages):
        raise ValueError("New order must contain all pages")
    
    new_pdf = Pdf.new()
    for page_num in new_order:
        if 1 <= page_num <= len(pdf.pages):
            new_pdf.pages.append(pdf.pages[page_num - 1])
    
    output_buffer = io.BytesIO()
    new_pdf.save(output_buffer)
    output_buffer.seek(0)
    
    return output_buffer

def delete_pages(file_path: Path, pages_to_delete: List[int]) -> io.BytesIO:
    """Delete specific pages"""
    pdf = Pdf.open(file_path)
    
    pages_to_keep = [i for i in range(len(pdf.pages)) if (i + 1) not in pages_to_delete]
    
    new_pdf = Pdf.new()
    for page_idx in pages_to_keep:
        new_pdf.pages.append(pdf.pages[page_idx])
    
    output_buffer = io.BytesIO()
    new_pdf.save(output_buffer)
    output_buffer.seek(0)
    
    return output_buffer

def add_watermark(file_path: Path, text: str, opacity: float = 0.3) -> io.BytesIO:
    """Add text watermark to all pages"""
    pdf = Pdf.open(file_path)
    
    # Create watermark PDF
    packet = io.BytesIO()
    can = canvas.Canvas(packet, pagesize=letter)
    can.setFont("Helvetica", 60)
    can.setFillColorRGB(0.5, 0.5, 0.5, opacity)
    can.rotate(45)
    can.drawString(200, 100, text)
    can.save()
    
    packet.seek(0)
    watermark_pdf = Pdf.open(packet)
    watermark_page = watermark_pdf.pages[0]
    
    # Apply watermark to all pages
    for page in pdf.pages:
        page.add_overlay(watermark_page)
    
    output_buffer = io.BytesIO()
    pdf.save(output_buffer)
    output_buffer.seek(0)
    
    return output_buffer
