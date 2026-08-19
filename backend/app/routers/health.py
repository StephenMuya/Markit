"""Health-check router.

Provides a simple /api/health endpoint to verify the backend is running
and that dependent services (database, Redis) are reachable.
"""

import logging
from datetime import datetime, timezone

from fastapi import APIRouter

from app.redis import get_redis

logger = logging.getLogger(__name__)

router = APIRouter(tags=["health"])


@router.get("/health")
async def health_check():
    """
    Returns OK status, current UTC timestamp, and connectivity
    status for Redis.

        curl http://localhost:8080/api/health
    """
    redis_status = "ok"
    try:
        redis = get_redis()
        await redis.ping()
    except Exception as exc:
        logger.warning("Redis health-check failed: %s", exc)
        redis_status = "unavailable"

    return {
        "status": "ok",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "redis": redis_status,
    }
