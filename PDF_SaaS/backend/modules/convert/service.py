import io
import zipfile
from pathlib import Path
from pdf2image import convert_from_path
from docx import Document
from PIL import Image
import img2pdf
import PyPDF2

def pdf_to_images(file_path: Path, format: str = 'png') -> io.BytesIO:
    """Convert PDF pages to images"""
    images = convert_from_path(str(file_path), dpi=200)
    
    zip_buffer = io.BytesIO()
    with zipfile.ZipFile(zip_buffer, 'w', zipfile.ZIP_DEFLATED) as zip_file:
        for idx, image in enumerate(images, 1):
            img_buffer = io.BytesIO()
            image.save(img_buffer, format=format.upper())
            img_buffer.seek(0)
            zip_file.writestr(f"page_{idx}.{format}", img_buffer.read())
    
    zip_buffer.seek(0)
    return zip_buffer

def pdf_to_word(file_path: Path) -> io.BytesIO:
    """Convert PDF to Word (basic text extraction)"""
    doc = Document()
    
    with open(file_path, 'rb') as f:
        pdf_reader = PyPDF2.PdfReader(f)
        for page in pdf_reader.pages:
            text = page.extract_text()
            doc.add_paragraph(text)
            doc.add_page_break()
    
    output_buffer = io.BytesIO()
    doc.save(output_buffer)
    output_buffer.seek(0)
    
    return output_buffer

def images_to_pdf(image_paths: list[Path]) -> io.BytesIO:
    """Convert images to PDF"""
    image_bytes = []
    for img_path in image_paths:
        with open(img_path, 'rb') as f:
            image_bytes.append(f.read())
    
    pdf_bytes = img2pdf.convert(image_bytes)
    return io.BytesIO(pdf_bytes)

def word_to_pdf(file_path: Path) -> io.BytesIO:
    """Convert Word to PDF (requires external library)"""
    # This is a placeholder - requires LibreOffice or similar
    raise NotImplementedError("Word to PDF conversion requires additional setup")
