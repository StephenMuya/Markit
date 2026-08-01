"""
Shared auth helpers for hashing, code generation, and token shaping.
"""

import hashlib
import secrets

from app.core.security import create_access_token, create_refresh_token
from app.models.user import User
from app.schemas.auth import TokenResponse, UserResponse


def sha256_hex(value: str) -> str:
    """Return the SHA-256 hash of a string as hex."""
    return hashlib.sha256(value.encode()).hexdigest()


def generate_six_digit_code() -> str:
    """Generate a zero-padded 6-digit numeric code."""
    return f"{secrets.randbelow(1_000_000):06d}"


def user_response(user: User) -> UserResponse:
    """Map a user ORM object to the public response schema."""
    return UserResponse.model_validate(user)


def token_pair(user: User, remember_me: bool = False) -> TokenResponse:
    """Create a token pair and embedded public user payload."""
    user_id = str(user.id)
    return TokenResponse(
        access_token=create_access_token(user_id),
        refresh_token=create_refresh_token(user_id, remember_me=remember_me),
        user=user_response(user),
    )