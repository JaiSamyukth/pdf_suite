import io
import zipfile
from pathlib import Path
import PyPDF2
import pdfplumber
from PIL import Image

def extract_text(file_path: Path) -> str:
    """Extract all text from PDF"""
    with open(file_path, 'rb') as f:
        pdf_reader = PyPDF2.PdfReader(f)
        text_content = []
        
        for page_num, page in enumerate(pdf_reader.pages, 1):
            text = page.extract_text()
            text_content.append(f"--- Page {page_num} ---\n{text}\n")
        
        return "\n".join(text_content)

def extract_images(file_path: Path) -> io.BytesIO:
    """Extract all images from PDF"""
    with open(file_path, 'rb') as f:
        pdf_reader = PyPDF2.PdfReader(f)
        
        zip_buffer = io.BytesIO()
        with zipfile.ZipFile(zip_buffer, 'w', zipfile.ZIP_DEFLATED) as zip_file:
            image_count = 0
            
            for page_num, page in enumerate(pdf_reader.pages, 1):
                if '/XObject' in page['/Resources']:
                    xobjects = page['/Resources']['/XObject'].get_object()
                    
                    for obj_name in xobjects:
                        obj = xobjects[obj_name]
                        if obj['/Subtype'] == '/Image':
                            image_count += 1
                            
                            size = (obj['/Width'], obj['/Height'])
                            data = obj.get_data()
                            
                            img_buffer = io.BytesIO(data)
                            zip_file.writestr(
                                f"image_p{page_num}_{image_count}.png",
                                img_buffer.read()
                            )
        
        zip_buffer.seek(0)
        return zip_buffer

def extract_tables(file_path: Path) -> io.BytesIO:
    """Extract tables from PDF as CSV"""
    zip_buffer = io.BytesIO()
    
    with zipfile.ZipFile(zip_buffer, 'w', zipfile.ZIP_DEFLATED) as zip_file:
        with pdfplumber.open(file_path) as pdf:
            table_count = 0
            
            for page_num, page in enumerate(pdf.pages, 1):
                tables = page.extract_tables()
                
                for table in tables:
                    table_count += 1
                    csv_content = "\n".join([",".join([str(cell) for cell in row]) for row in table])
                    zip_file.writestr(
                        f"table_p{page_num}_{table_count}.csv",
                        csv_content
                    )
    
    zip_buffer.seek(0)
    return zip_buffer
