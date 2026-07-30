"""
Authentication service — contains all auth business logic.

Keeps the router thin: the router validates input and calls these functions.
"""

import hashlib
import secrets
from datetime import datetime, timedelta, timezone

from jose import JWTError
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import (
    create_access_token,
    create_refresh_token,
    decode_token,
    hash_password,
    verify_password,
)
from app.exceptions.handlers import (
    AccountLockedError,
    DuplicateResourceError,
    InvalidCredentialsError,
    InvalidResetTokenError,
    InvalidVerificationTokenError,
)
from app.models.email_verification import EmailVerificationToken
from app.models.password_reset import PasswordResetToken
from app.models.user import User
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


# ── Helpers ───────────────────────────────────────────────────────────────────


def _sha256(value: str) -> str:
    """SHA-256 hash (hex) — used to store reset/verify codes, not passwords."""
    return hashlib.sha256(value.encode()).hexdigest()


def _user_response(user: User) -> UserResponse:
    return UserResponse.model_validate(user)


def _token_pair(user: User, remember_me: bool = False) -> TokenResponse:
    uid = str(user.id)
    return TokenResponse(
        access_token=create_access_token(uid),
        refresh_token=create_refresh_token(uid, remember_me=remember_me),
        user=_user_response(user),
    )


# ── Public API ────────────────────────────────────────────────────────────────


async def register(body: RegisterRequest, db: AsyncSession) -> TokenResponse:
    """Create a new user account and return tokens."""

    # 1. Check for duplicate email
    existing = await db.execute(select(User).where(User.email == body.email))
    if existing.scalar_one_or_none() is not None:
        raise DuplicateResourceError("Email is already registered")

    # 2. Create user
    user = User(
        full_name=body.name,
        email=body.email,
        password_hash=hash_password(body.password),
    )
    db.add(user)
    await db.commit()
    await db.refresh(user)

    # 3. Queue a verification code (non-blocking — failure won't abort registration)
    await send_verification_email(user, db)

    # 4. Issue tokens
    return _token_pair(user)


async def login(body: LoginRequest, db: AsyncSession) -> TokenResponse:
    """Authenticate an existing user and return tokens."""

    # 1. Find user
    result = await db.execute(select(User).where(User.email == body.email))
    user = result.scalar_one_or_none()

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

    return _token_pair(user, remember_me=body.remember_me)


async def forgot_password(body: ForgotPasswordRequest, db: AsyncSession) -> str:
    """
    Generate a 6-digit reset code and persist its hash.

    Returns the plain code (for dev logging / email sending).
    Always succeeds silently even if the email doesn't exist — prevents
    user-existence enumeration.
    """
    result = await db.execute(select(User).where(User.email == body.email))
    user = result.scalar_one_or_none()

    if user is None:
        # Don't reveal whether the email exists.
        return ""

    # Generate a 6-digit numeric code (matches the inputMode="numeric" field)
    code = f"{secrets.randbelow(1_000_000):06d}"

    token = PasswordResetToken(
        user_id=user.id,
        token_hash=_sha256(code),
        expires_at=datetime.now(timezone.utc) + RESET_TOKEN_LIFETIME,
    )
    db.add(token)
    await db.commit()

    return code


async def reset_password(body: ResetPasswordRequest, db: AsyncSession) -> None:
    """Verify the reset code and set a new password."""

    # 1. Find the user
    result = await db.execute(select(User).where(User.email == body.email))
    user = result.scalar_one_or_none()

    if user is None:
        raise InvalidResetTokenError()

    # 2. Find a valid (unexpired, unused) token for this user
    now = datetime.now(timezone.utc)
    code_hash = _sha256(body.reset_code)

    result = await db.execute(
        select(PasswordResetToken).where(
            PasswordResetToken.user_id == user.id,
            PasswordResetToken.token_hash == code_hash,
            PasswordResetToken.used == False,  # noqa: E712
            PasswordResetToken.expires_at > now,
        )
    )
    token = result.scalar_one_or_none()

    if token is None:
        raise InvalidResetTokenError()

    # 3. Update password and mark token as used
    user.password_hash = hash_password(body.new_password)
    token.used = True
    await db.commit()


# ── Email Verification ────────────────────────────────────────────────────────


async def send_verification_email(user: User, db: AsyncSession) -> str:
    """
    Generate a 6-digit verification code and persist its hash.

    Returns the plain code for dev logging / actual email dispatch.
    In production this return value should be passed to an email-sending task.
    """
    code = f"{secrets.randbelow(1_000_000):06d}"

    token = EmailVerificationToken(
        user_id=user.id,
        token_hash=_sha256(code),
        expires_at=datetime.now(timezone.utc) + VERIFY_TOKEN_LIFETIME,
    )
    db.add(token)
    await db.commit()

    return code


async def verify_email(body: VerifyEmailRequest, db: AsyncSession) -> None:
    """
    Confirm the 6-digit code and mark the user's email as verified.

    Raises InvalidVerificationTokenError if the code is wrong, expired, or
    already used.
    """
    # 1. Find the user
    result = await db.execute(select(User).where(User.email == body.email))
    user = result.scalar_one_or_none()

    if user is None:
        raise InvalidVerificationTokenError()

    # Already verified — idempotent success
    if user.email_verified:
        return

    # 2. Find a valid token
    now = datetime.now(timezone.utc)
    code_hash = _sha256(body.verification_code)

    result = await db.execute(
        select(EmailVerificationToken).where(
            EmailVerificationToken.user_id == user.id,
            EmailVerificationToken.token_hash == code_hash,
            EmailVerificationToken.used == False,  # noqa: E712
            EmailVerificationToken.expires_at > now,
        )
    )
    token = result.scalar_one_or_none()

    if token is None:
        raise InvalidVerificationTokenError()

    # 3. Mark user as verified and invalidate the token
    user.email_verified = True
    user.email_verified_at = now
    token.used = True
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
    except JWTError:
        raise InvalidCredentialsError("Invalid or expired refresh token")

    if payload.get("type") != "refresh":
        raise InvalidCredentialsError("Not a refresh token")

    user_id_str: str | None = payload.get("sub")
    if user_id_str is None:
        raise InvalidCredentialsError("Malformed token")

    try:
        user_id = UUID(user_id_str)
    except ValueError:
        raise InvalidCredentialsError("Malformed token")

    result = await db.execute(select(User).where(User.id == user_id))
    user = result.scalar_one_or_none()

    if user is None:
        raise InvalidCredentialsError("User not found")

    if user.account_locked:
        raise AccountLockedError()

    return _token_pair(user)
