"""
Async Redis client — shared connection pool for the entire application.

Used by:
  - slowapi rate limiter (persistent counters across workers / restarts)
  - JWT token blacklisting (server-side logout)
  - Ephemeral OTP / verification-code storage (replaces PostgreSQL tables)

Usage as a FastAPI dependency:
    from app.redis import get_redis

    @router.get("/example")
    async def example(redis=Depends(get_redis)):
        await redis.set("key", "value", ex=60)
"""

import logging

import redis.asyncio as aioredis

from app.config import settings

logger = logging.getLogger(__name__)

# Module-level reference to the shared connection pool.
_redis: aioredis.Redis | None = None


async def init_redis() -> None:
    """
    Initialise the Redis connection pool.

    Called once during the FastAPI lifespan startup event.
    """
    global _redis
    _redis = aioredis.from_url(
        settings.REDIS_URL,
        decode_responses=True,
        max_connections=20,
    )
    # Smoke-test the connection immediately.
    await _redis.ping()
    logger.info("Redis connected (%s)", settings.REDIS_URL)


async def close_redis() -> None:
    """
    Gracefully close the Redis connection pool.

    Called during the FastAPI lifespan shutdown event.
    """
    global _redis
    if _redis is not None:
        await _redis.aclose()
        _redis = None
        logger.info("Redis connection closed")


def get_redis() -> aioredis.Redis:
    """
    FastAPI dependency — returns the shared async Redis client.

    Raises RuntimeError if Redis was not initialised (app not started).
    """
    if _redis is None:
        raise RuntimeError(
            "Redis is not initialised. "
            "Ensure init_redis() is called during application startup."
        )
    return _redis
