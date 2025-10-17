from datetime import datetime, timedelta
from collections import defaultdict
from typing import Dict, Tuple
from fastapi import HTTPException

class RateLimiter:
    def __init__(self):
        self.requests: Dict[str, list] = defaultdict(list)
        self.limits = {
            "free": {"requests_per_hour": 10, "max_file_size": 10 * 1024 * 1024},  # 10 requests/hour, 10MB
            "pro": {"requests_per_hour": 1000, "max_file_size": 100 * 1024 * 1024}  # 1000 requests/hour, 100MB
        }
    
    def check_rate_limit(self, user_id: str, tier: str = "free"):
        now = datetime.utcnow()
        hour_ago = now - timedelta(hours=1)
        
        # Clean old requests
        self.requests[user_id] = [
            req_time for req_time in self.requests[user_id]
            if req_time > hour_ago
        ]
        
        limit = self.limits[tier]["requests_per_hour"]
        current_count = len(self.requests[user_id])
        
        if current_count >= limit:
            raise HTTPException(
                status_code=429,
                detail=f"Rate limit exceeded. {tier.title()} tier allows {limit} requests per hour."
            )
        
        self.requests[user_id].append(now)
    
    def get_file_size_limit(self, tier: str = "free") -> int:
        return self.limits[tier]["max_file_size"]

rate_limiter = RateLimiter()
