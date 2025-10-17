import os
import time
import asyncio
from datetime import datetime

class CleanupService:
    def __init__(self, temp_dir: str = "temp", max_age_seconds: int = 600):
        self.temp_dir = temp_dir
        self.max_age_seconds = max_age_seconds
        self.running = False
    
    async def start(self):
        self.running = True
        while self.running:
            await self.cleanup_old_files()
            await asyncio.sleep(60)
    
    async def cleanup_old_files(self):
        try:
            if not os.path.exists(self.temp_dir):
                return
            
            current_time = time.time()
            
            for filename in os.listdir(self.temp_dir):
                file_path = os.path.join(self.temp_dir, filename)
                
                if os.path.isfile(file_path):
                    file_age = current_time - os.path.getmtime(file_path)
                    
                    if file_age > self.max_age_seconds:
                        try:
                            os.remove(file_path)
                            print(f"Cleaned up old file: {filename}")
                        except Exception as e:
                            print(f"Failed to cleanup {filename}: {str(e)}")
        
        except Exception as e:
            print(f"Error in cleanup service: {str(e)}")
    
    def stop(self):
        self.running = False
