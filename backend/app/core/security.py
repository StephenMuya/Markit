"""
Security utilities — password hashing and JWT token management.
"""

from datetime import datetime, timedelta, timezone
import uuid

import bcrypt
import jwt
from jwt.exceptions import PyJWTError

from app.config import settings
from app.redis import get_redis

# ── Password Hashing ─────────────────────────────────────────────────────────
# Using bcrypt directly (passlib is incompatible with bcrypt >= 4.1).


def hash_password(password: str) -> str:
    """Hash a plain-text password with bcrypt."""
    salt = bcrypt.gensalt(rounds=12)
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a plain-text password against its bcrypt hash."""
    return bcrypt.checkpw(
        plain_password.encode("utf-8"), hashed_password.encode("utf-8")
    )


# ── JWT Tokens ────────────────────────────────────────────────────────────────


def create_access_token(user_id: str) -> str:
    """Create a short-lived access token (default 30 min)."""
    expires = datetime.now(timezone.utc) + timedelta(
        minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
    )
    payload = {
        "jti": str(uuid.uuid4()),
        "sub": user_id,
        "exp": expires,
        "type": "access",
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def create_refresh_token(user_id: str, remember_me: bool = False) -> str:
    """
    Create a longer-lived refresh token.

    If remember_me is True the token lives for 30 days; otherwise 7 days.
    This maps to the "Remember me" checkbox in the sign-in form.
    """
    days = 30 if remember_me else settings.REFRESH_TOKEN_EXPIRE_DAYS
    expires = datetime.now(timezone.utc) + timedelta(days=days)
    payload = {
        "jti": str(uuid.uuid4()),
        "sub": user_id,
        "exp": expires,
        "type": "refresh",
    }
    return jwt.encode(payload, settings.SECRET_KEY, algorithm=settings.ALGORITHM)


def decode_token(token: str) -> dict:
    """
    Decode and validate a JWT token.

    Raises jwt.exceptions.PyJWTError on invalid/expired tokens.
    """
    return jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])


# ── Token Blacklisting ────────────────────────────────────────────────────────


async def blacklist_token(jti: str, ttl_seconds: int) -> None:
    """Add a token's JTI to the Redis blacklist with a TTL.

    The key auto-expires when the token would have expired naturally,
    so the blacklist doesn't grow unbounded.
    """
    redis = get_redis()
    await redis.set(f"blacklist:{jti}", "1", ex=ttl_seconds)


async def is_token_blacklisted(jti: str) -> bool:
    """Check whether a token has been revoked."""
    redis = get_redis()
    return await redis.exists(f"blacklist:{jti}") > 0
