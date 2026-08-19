"""
Authentication service — contains all auth business logic.

Keeps the router thin: the router validates input and calls these functions.
"""

from datetime import datetime, timedelta, timezone

from jwt.exceptions import PyJWTError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import blacklist_token, decode_token, hash_password, is_token_blacklisted, verify_password
from app.exceptions.handlers import (
    AccountLockedError,
    DuplicateResourceError,
    InvalidCredentialsError,
    InvalidResetTokenError,
    InvalidVerificationTokenError,
)
from app.models.user import User
from app.services.auth_helpers import token_pair
from app.services.auth_helpers import sha256_hex as _sha256
from app.services.auth_repository import (
    create_reset_token,
    create_verification_token,
    get_user_by_email,
    get_user_by_id,
    get_valid_reset_token,
    get_valid_verification_token,
)
from app.schemas.auth import (
    ForgotPasswordRequest,
    LoginRequest,
    RefreshTokenRequest,
    RegisterRequest,
    ResetPasswordRequest,
    TokenResponse,
    UserResponse,
    VerifyEmailRequest,
)

# Maximum failed attempts before the account is locked.
MAX_FAILED_ATTEMPTS = 5

# How long a password-reset code stays valid.
RESET_TOKEN_LIFETIME = timedelta(minutes=15)

# How long an email-verification code stays valid.
VERIFY_TOKEN_LIFETIME = timedelta(minutes=15)


# ── Public API ────────────────────────────────────────────────────────────────


async def register(body: RegisterRequest, db: AsyncSession) -> TokenResponse:
    """Create a new user account and return tokens."""

    # 1. Check for duplicate email
    if await get_user_by_email(body.email, db) is not None:
        raise DuplicateResourceError("Email is already registered")

    # 2. Create user
    user = User(
        full_name=body.name,
        email=body.email,
        password_hash=hash_password(body.password),
    )
    db.add(user)
    await db.flush()

    # 3. Queue a verification code (non-blocking — failure won't abort registration)
    await create_verification_token(user, db)

    await db.commit()
    await db.refresh(user)

    # 4. Issue tokens
    return token_pair(user)


async def login(body: LoginRequest, db: AsyncSession) -> TokenResponse:
    """Authenticate an existing user and return tokens."""

    # 1. Find user
    user = await get_user_by_email(body.email, db)

    if user is None:
        raise InvalidCredentialsError()

    # 2. Check lock
    if user.account_locked:
        raise AccountLockedError()

    # 3. Verify password
    if not verify_password(body.password, user.password_hash):
        user.failed_login_attempts += 1
        if user.failed_login_attempts >= MAX_FAILED_ATTEMPTS:
            user.account_locked = True
        await db.commit()
        raise InvalidCredentialsError()

    # 4. Success — reset counters, update last login
    user.failed_login_attempts = 0
    user.last_login_at = datetime.now(timezone.utc)
    await db.commit()
    await db.refresh(user)

    return token_pair(user, remember_me=body.remember_me)


async def forgot_password(body: ForgotPasswordRequest, db: AsyncSession) -> str:
    """
    Generate a 6-digit reset code and persist its hash.

    Returns the plain code (for dev logging / email sending).
    Always succeeds silently even if the email doesn't exist — prevents
    user-existence enumeration.
    """
    user = await get_user_by_email(body.email, db)

    if user is None:
        # Don't reveal whether the email exists.
        return ""

    code = await create_reset_token(user, db)
    await db.commit()

    return code


async def reset_password(body: ResetPasswordRequest, db: AsyncSession) -> None:
    """Verify the reset code and set a new password."""

    # 1. Find the user
    user = await get_user_by_email(body.email, db)

    if user is None:
        raise InvalidResetTokenError()

    # 2. Find a valid (unexpired, unused) token for this user
    valid = await get_valid_reset_token(user, body.reset_code, db)

    if not valid:
        raise InvalidResetTokenError()

    # 3. Update password (code already consumed in Redis)
    user.password_hash = hash_password(body.new_password)
    user.account_locked = False
    user.failed_login_attempts = 0
    await db.commit()


# ── Email Verification ────────────────────────────────────────────────────────


async def send_verification_email(user: User, db: AsyncSession) -> str:
    """
    Generate a 6-digit verification code and persist its hash.

    Returns the plain code for dev logging / actual email dispatch.
    In production this return value should be passed to an email-sending task.
    """
    return await create_verification_token(user, db)


async def verify_email(body: VerifyEmailRequest, db: AsyncSession) -> None:
    """
    Confirm the 6-digit code and mark the user's email as verified.

    Raises InvalidVerificationTokenError if the code is wrong, expired, or
    already used.
    """
    # 1. Find the user
    user = await get_user_by_email(body.email, db)

    if user is None:
        raise InvalidVerificationTokenError()

    # Already verified — idempotent success
    if user.email_verified:
        return

    # 2. Verify the code against Redis (consumed on success)
    valid = await get_valid_verification_token(user, body.verification_code, db)

    if not valid:
        raise InvalidVerificationTokenError()

    # 3. Mark user as verified
    now = datetime.now(timezone.utc)
    user.email_verified = True
    user.email_verified_at = now
    await db.commit()


# ── Token Refresh ─────────────────────────────────────────────────────────────


async def refresh_access_token(
    body: RefreshTokenRequest, db: AsyncSession
) -> TokenResponse:
    """
    Decode a refresh token and issue a fresh access + refresh token pair.

    The old refresh token is implicitly abandoned — the client replaces it
    with the new one returned in the response.
    """
    from uuid import UUID

    try:
        payload = decode_token(body.refresh_token)
    except PyJWTError:
        raise InvalidCredentialsError("Invalid or expired refresh token")

    # Reject reuse of a previously rotated refresh token.
    old_jti = payload.get("jti")
    old_exp = payload.get("exp")
    if old_jti and await is_token_blacklisted(old_jti):
        raise InvalidCredentialsError("Refresh token has already been used")

    # Blacklist the old refresh token so it cannot be reused (rotation).
    if old_jti and old_exp:
        ttl = max(int(old_exp - datetime.now(timezone.utc).timestamp()), 0)
        await blacklist_token(old_jti, ttl)

    if payload.get("type") != "refresh":
        raise InvalidCredentialsError("Not a refresh token")

    user_id_str: str | None = payload.get("sub")
    if user_id_str is None:
        raise InvalidCredentialsError("Malformed token")

    try:
        user_id = UUID(user_id_str)
    except ValueError:
        raise InvalidCredentialsError("Malformed token")

    user = await get_user_by_id(user_id, db)

    if user is None:
        raise InvalidCredentialsError("User not found")

    if user.account_locked:
        raise AccountLockedError()

    return token_pair(user)
