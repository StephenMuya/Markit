"""
Database and Redis operations for auth-related flows.

User lookups remain in PostgreSQL.
Ephemeral OTP codes (email verification, password reset) are stored in
Redis with automatic TTL expiry — no periodic purge needed.
"""

from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.redis import get_redis
from app.services.auth_helpers import generate_six_digit_code, sha256_hex

import logging

logger = logging.getLogger(__name__)

_MAX_OTP_ATTEMPTS = 5


# TTL for ephemeral codes (seconds).
_VERIFY_TTL = 900   # 15 minutes
_RESET_TTL = 900    # 15 minutes


# ── User Lookups (PostgreSQL) ─────────────────────────────────────────────────


async def get_user_by_email(email: str, db: AsyncSession) -> User | None:
    """Fetch a user by email address."""
    result = await db.execute(select(User).where(User.email == email))
    return result.scalar_one_or_none()


async def get_user_by_id(user_id: UUID, db: AsyncSession) -> User | None:
    """Fetch a user by primary key."""
    result = await db.execute(select(User).where(User.id == user_id))
    return result.scalar_one_or_none()


# ── Email Verification Codes (Redis) ──────────────────────────────────────────


async def create_verification_token(user: User, db: AsyncSession) -> str:
    """Generate a 6-digit code and store its hash in Redis with TTL."""
    code = generate_six_digit_code()
    redis = get_redis()
    await redis.set(f"verify:{user.id}", sha256_hex(code), ex=_VERIFY_TTL)
    return code


async def get_valid_verification_token(
    user: User, code: str, db: AsyncSession
) -> bool:
    """Check the verification code against Redis and consume it.

    Returns True if the code is valid (hash matches and key exists),
    False otherwise.  On success the key is deleted (single-use).
    After too many wrong attempts the code is deleted to prevent brute-force.
    """
    redis = get_redis()
    stored_hash = await redis.get(f"verify:{user.id}")
    if stored_hash is None:
        return False
    if stored_hash != sha256_hex(code):
        # Track failed attempts
        attempts_key = f"verify_attempts:{user.id}"
        attempts = await redis.incr(attempts_key)
        await redis.expire(attempts_key, _VERIFY_TTL)
        if attempts >= _MAX_OTP_ATTEMPTS:
            await redis.delete(f"verify:{user.id}", attempts_key)
            logger.warning("Verification code for user %s invalidated after %d failed attempts", user.id, attempts)
        return False
    await redis.delete(f"verify:{user.id}", f"verify_attempts:{user.id}")
    return True


# ── Password Reset Codes (Redis) ──────────────────────────────────────────────


async def create_reset_token(user: User, db: AsyncSession) -> str:
    """Generate a 6-digit code and store its hash in Redis with TTL."""
    code = generate_six_digit_code()
    redis = get_redis()
    await redis.set(f"reset:{user.id}", sha256_hex(code), ex=_RESET_TTL)
    return code


async def get_valid_reset_token(
    user: User, code: str, db: AsyncSession
) -> bool:
    """Check the reset code against Redis and consume it.

    Returns True if the code is valid, False otherwise.
    On success the key is deleted (single-use).
    After too many wrong attempts the code is deleted to prevent brute-force.
    """
    redis = get_redis()
    stored_hash = await redis.get(f"reset:{user.id}")
    if stored_hash is None:
        return False
    if stored_hash != sha256_hex(code):
        attempts_key = f"reset_attempts:{user.id}"
        attempts = await redis.incr(attempts_key)
        await redis.expire(attempts_key, _RESET_TTL)
        if attempts >= _MAX_OTP_ATTEMPTS:
            await redis.delete(f"reset:{user.id}", attempts_key)
            logger.warning("Reset code for user %s invalidated after %d failed attempts", user.id, attempts)
        return False
    await redis.delete(f"reset:{user.id}", f"reset_attempts:{user.id}")
    return True