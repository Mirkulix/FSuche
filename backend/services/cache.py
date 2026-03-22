import redis
import json
import os
from datetime import timedelta

REDIS_HOST = os.getenv("REDIS_HOST", "localhost")
REDIS_PORT = os.getenv("REDIS_PORT", 6379)

try:
    r = redis.Redis(host=REDIS_HOST, port=REDIS_PORT, db=0, decode_responses=True)
except Exception:
    r = None

def get_cached_search(key):
    if r is None: return None
    try:
        data = r.get(key)
        return json.loads(data) if data else None
    except Exception:
        return None

def set_cached_search(key, data, ttl_minutes=30):
    if r is None: return
    try:
        r.setex(key, timedelta(minutes=ttl_minutes), json.dumps(data))
    except Exception:
        pass

def generate_cache_key(origin, destination, departureDate, returnDate, adults):
    return f"search:{origin}:{destination}:{departureDate}:{returnDate}:{adults}"
