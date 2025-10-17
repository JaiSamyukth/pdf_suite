import io
from pathlib import Path
from pdf2image import convert_from_path
import pytesseract

def ocr_pdf(file_path: Path, language: str = 'eng') -> str:
    """Extract text from PDF using OCR"""
    images = convert_from_path(str(file_path), dpi=300)
    
    extracted_text = []
    for idx, image in enumerate(images, 1):
        text = pytesseract.image_to_string(image, lang=language)
        extracted_text.append(f"--- Page {idx} ---\n{text}\n")
    
    return "\n".join(extracted_text)
