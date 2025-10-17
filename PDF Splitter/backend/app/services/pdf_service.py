import os
import pikepdf
import zipfile
from io import BytesIO
from typing import List
from ..models import PageRange

class PDFService:
    def __init__(self, temp_dir: str = "temp"):
        self.temp_dir = temp_dir
        os.makedirs(temp_dir, exist_ok=True)
    
    def get_pdf_info(self, file_path: str) -> dict:
        try:
            with pikepdf.open(file_path) as pdf:
                return {
                    "total_pages": len(pdf.pages),
                    "encrypted": False
                }
        except pikepdf.PasswordError:
            return {
                "total_pages": 0,
                "encrypted": True
            }
        except Exception as e:
            raise ValueError(f"Failed to read PDF: {str(e)}")
    
    def split_pdf(self, file_path: str, splits: List[PageRange]) -> BytesIO:
        try:
            with pikepdf.open(file_path) as pdf:
                zip_buffer = BytesIO()
                
                with zipfile.ZipFile(zip_buffer, 'w', zipfile.ZIP_DEFLATED) as zip_file:
                    for idx, page_range in enumerate(splits, 1):
                        output_pdf = pikepdf.new()
                        
                        for page_num in range(page_range.start - 1, page_range.end):
                            if page_num < len(pdf.pages):
                                output_pdf.pages.append(pdf.pages[page_num])
                        
                        pdf_buffer = BytesIO()
                        output_pdf.save(pdf_buffer)
                        pdf_buffer.seek(0)
                        
                        zip_file.writestr(f"Unit_{idx}.pdf", pdf_buffer.read())
                
                zip_buffer.seek(0)
                return zip_buffer
                
        except pikepdf.PasswordError:
            raise ValueError("PDF is password-protected and cannot be processed")
        except Exception as e:
            raise ValueError(f"Failed to split PDF: {str(e)}")
    
    def cleanup_file(self, file_path: str):
        try:
            if os.path.exists(file_path):
                os.remove(file_path)
        except Exception as e:
            print(f"Warning: Failed to cleanup file {file_path}: {str(e)}")
