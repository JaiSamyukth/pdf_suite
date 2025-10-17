import io
from pathlib import Path
from pikepdf import Pdf, Permissions

def encrypt_pdf(file_path: Path, password: str) -> io.BytesIO:
    """Add password protection to PDF"""
    pdf = Pdf.open(file_path)
    
    output_buffer = io.BytesIO()
    pdf.save(
        output_buffer,
        encryption=Pdf.Encryption(
            user=password,
            owner=password,
            allow=Permissions(
                accessibility=True,
                extract=False,
                modify_annotation=False,
                modify_assembly=False,
                modify_form=False,
                modify_other=False,
                print_lowres=True,
                print_highres=True
            )
        )
    )
    output_buffer.seek(0)
    
    return output_buffer

def decrypt_pdf(file_path: Path, password: str) -> io.BytesIO:
    """Remove password protection from PDF"""
    pdf = Pdf.open(file_path, password=password)
    
    output_buffer = io.BytesIO()
    pdf.save(output_buffer)
    output_buffer.seek(0)
    
    return output_buffer
