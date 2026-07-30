"""
Pydantic schemas for authentication requests and responses.

Every request model maps 1:1 to a form state in SignIn.jsx:
  - RegisterRequest  → mode === "signup"   (name + email + password)
  - LoginRequest     → mode === "signin"   (email + password + remember-me)
  - ForgotPasswordRequest → start of reset flow (email only)
  - ResetPasswordRequest  → mode === "reset" (email + code + new password)
  - VerifyEmailRequest    → post-registration verification (email + code)
  - RefreshTokenRequest   → silent token refresh (refresh_token)
"""

from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, EmailStr, Field


# ── Requests ──────────────────────────────────────────────────────────────────


class RegisterRequest(BaseModel):
    """Maps to sign-up form: name, email, password."""

    name: str = Field(min_length=1, max_length=255)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    """Maps to sign-in form: email, password, remember-me checkbox."""

    email: EmailStr
    password: str
    remember_me: bool = False


class ForgotPasswordRequest(BaseModel):
    """First step of password reset — just the email."""

    email: EmailStr


class ResetPasswordRequest(BaseModel):
    """
    Second step of password reset.
    Maps to the reset form: account email, 6-digit code, new password.
    """

    email: EmailStr
    reset_code: str = Field(min_length=6, max_length=6)
    new_password: str = Field(min_length=8, max_length=128)


class VerifyEmailRequest(BaseModel):
    """
    Confirms the 6-digit code that was emailed after registration.
    Marks the account as email_verified once successful.
    """

    email: EmailStr
    verification_code: str = Field(min_length=6, max_length=6)


class RefreshTokenRequest(BaseModel):
    """
    Exchanges a valid refresh token for a new access + refresh token pair.
    Called silently by the frontend when the short-lived access token expires.
    """

    refresh_token: str


# ── Responses ─────────────────────────────────────────────────────────────────


class UserResponse(BaseModel):
    """Public user profile — never includes password_hash."""

    id: UUID
    full_name: str
    email: str
    email_verified: bool
    created_at: datetime

    model_config = {"from_attributes": True}


class TokenResponse(BaseModel):
    """Returned on successful login, registration, or token refresh."""

    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserResponse


class MessageResponse(BaseModel):
    """Generic success/info message."""

    message: str
