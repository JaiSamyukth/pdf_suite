import os
import uuid
import asyncio
from datetime import datetime, timedelta
from pathlib import Path
import aiofiles

class StorageService:
    def __init__(self, base_path: str = "temp"):
        self.base_path = Path(base_path)
        self.base_path.mkdir(exist_ok=True)
        self.cleanup_interval = 600  # 10 minutes
        self._cleanup_task = None
        self._running = False
    
    def generate_file_id(self) -> str:
        return str(uuid.uuid4())
    
    def get_file_path(self, file_id: str, filename: str) -> Path:
        safe_filename = self.sanitize_filename(filename)
        return self.base_path / f"{file_id}_{safe_filename}"
    
    @staticmethod
    def sanitize_filename(filename: str) -> str:
        filename = filename.replace("\\", "_").replace("/", "_")
        filename = "".join(c for c in filename if c.isalnum() or c in "._- ")
        return filename[:200]
    
    async def save_file(self, file_id: str, filename: str, content: bytes) -> Path:
        file_path = self.get_file_path(file_id, filename)
        async with aiofiles.open(file_path, "wb") as f:
            await f.write(content)
        return file_path
    
    def delete_file(self, file_path: Path):
        if file_path.exists():
            file_path.unlink()
    
    async def cleanup_old_files(self):
        while self._running:
            try:
                now = datetime.now()
                cutoff = now - timedelta(seconds=self.cleanup_interval)
                
                for file_path in self.base_path.iterdir():
                    if file_path.is_file():
                        file_time = datetime.fromtimestamp(file_path.stat().st_mtime)
                        if file_time < cutoff:
                            self.delete_file(file_path)
                
                await asyncio.sleep(self.cleanup_interval)
            except Exception as e:
                print(f"Cleanup error: {e}")
                await asyncio.sleep(60)
    
    def start_cleanup(self):
        self._running = True
        self._cleanup_task = asyncio.create_task(self.cleanup_old_files())
    
    def stop_cleanup(self):
        self._running = False
        if self._cleanup_task:
            self._cleanup_task.cancel()
