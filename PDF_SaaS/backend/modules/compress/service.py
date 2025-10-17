import io
from pathlib import Path
from pikepdf import Pdf

def compress_pdf(file_path: Path, quality: str = 'medium') -> io.BytesIO:
    """Compress PDF with specified quality"""
    quality_settings = {
        'low': {'compress_streams': True, 'stream_decode_level': 1},
        'medium': {'compress_streams': True, 'stream_decode_level': 2},
        'high': {'compress_streams': True, 'stream_decode_level': 3}
    }
    
    pdf = Pdf.open(file_path)
    output_buffer = io.BytesIO()
    
    settings = quality_settings.get(quality, quality_settings['medium'])
    pdf.save(output_buffer, **settings)
    output_buffer.seek(0)
    
    return output_buffer
