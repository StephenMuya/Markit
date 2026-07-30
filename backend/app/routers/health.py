"""
Health-check router.

Provides a simple /api/health endpoint to verify the backend is running.
"""

from datetime import datetime, timezone

from fastapi import APIRouter

router = APIRouter(tags=["health"])


@router.get("/health")
async def health_check():
    """
    Returns OK status and current UTC timestamp.

    This is the first endpoint to test after booting the backend:
        curl http://localhost:8080/api/health
    """
    return {
        "status": "ok",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
