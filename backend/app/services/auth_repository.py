"""
Database operations for auth-related flows.
"""

from datetime import datetime, timedelta, timezone
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.email_verification import EmailVerificationToken
from app.models.password_reset import PasswordResetToken
from app.models.user import User
from app.services.auth_helpers import generate_six_digit_code, sha256_hex


VERIFY_TOKEN_LIFETIME = timedelta(minutes=15)
RESET_TOKEN_LIFETIME = timedelta(minutes=15)


async def get_user_by_email(email: str, db: AsyncSession) -> User | None:
    """Fetch a user by email address."""
    result = await db.execute(select(User).where(User.email == email))
    return result.scalar_one_or_none()


async def get_user_by_id(user_id: UUID, db: AsyncSession) -> User | None:
    """Fetch a user by primary key."""
    result = await db.execute(select(User).where(User.id == user_id))
    return result.scalar_one_or_none()


async def create_verification_token(user: User, db: AsyncSession) -> str:
    """Create and stage a new email-verification token."""
    code = generate_six_digit_code()
    db.add(
        EmailVerificationToken(
            user_id=user.id,
            token_hash=sha256_hex(code),
            expires_at=datetime.now(timezone.utc) + VERIFY_TOKEN_LIFETIME,
        )
    )
    return code


async def create_reset_token(user: User, db: AsyncSession) -> str:
    """Create and stage a new password-reset token."""
    code = generate_six_digit_code()
    db.add(
        PasswordResetToken(
            user_id=user.id,
            token_hash=sha256_hex(code),
            expires_at=datetime.now(timezone.utc) + RESET_TOKEN_LIFETIME,
        )
    )
    return code


async def get_valid_reset_token(
    user: User, code: str, db: AsyncSession
) -> PasswordResetToken | None:
    """Fetch a valid, unused reset token for a user."""
    now = datetime.now(timezone.utc)
    result = await db.execute(
        select(PasswordResetToken).where(
            PasswordResetToken.user_id == user.id,
            PasswordResetToken.token_hash == sha256_hex(code),
            PasswordResetToken.used == False,  # noqa: E712
            PasswordResetToken.expires_at > now,
        )
    )
    return result.scalar_one_or_none()


async def get_valid_verification_token(
    user: User, code: str, db: AsyncSession
) -> EmailVerificationToken | None:
    """Fetch a valid, unused email-verification token for a user."""
    now = datetime.now(timezone.utc)
    result = await db.execute(
        select(EmailVerificationToken).where(
            EmailVerificationToken.user_id == user.id,
            EmailVerificationToken.token_hash == sha256_hex(code),
            EmailVerificationToken.used == False,  # noqa: E712
            EmailVerificationToken.expires_at > now,
        )
    )
    return result.scalar_one_or_none()