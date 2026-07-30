"""
Authentication router.

Exposes eight endpoints that map directly to the frontend auth modal
(SignIn.jsx) and Navbar session check:

  POST /api/auth/register        → "Create Account" button  (mode=signup)
  POST /api/auth/login           → "Sign In" button         (mode=signin)
  POST /api/auth/logout          → future user-menu action
  GET  /api/auth/me              → Navbar session check on page load
  POST /api/auth/forgot-password → "Forgot password?" link   (mode=reset step 1)
  POST /api/auth/reset-password  → "Update Password" button  (mode=reset step 2)
  POST /api/auth/verify-email    → post-registration email confirmation
  POST /api/auth/refresh         → silent access-token renewal

Rate limits:
  - register, login, forgot-password: 10 requests / minute per IP
  - All other endpoints: governed by the global 200/minute app-level limit
"""

import logging

from fastapi import APIRouter, Depends, Request, status
from slowapi import Limiter
from slowapi.util import get_remote_address
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.dependencies import get_current_user
from app.database import get_db
from app.models.user import User
from app.schemas.auth import (
    ForgotPasswordRequest,
    LoginRequest,
    MessageResponse,
    RefreshTokenRequest,
    RegisterRequest,
    ResetPasswordRequest,
    TokenResponse,
    UserResponse,
    VerifyEmailRequest,
)
from app.services import auth_service

logger = logging.getLogger(__name__)

# The limiter instance is attached to app.state in main.py; here we re-create
# it with the same key function so the decorator syntax works in routers.
limiter = Limiter(key_func=get_remote_address)

router = APIRouter(tags=["auth"])


# ── Registration ──────────────────────────────────────────────────────────────


@router.post(
    "/register",
    response_model=TokenResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new user account",
)
@limiter.limit("10/minute")
async def register(
    request: Request,
    body: RegisterRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    Register a new account.

    Matches the sign-up form fields: name, email, password.
    Returns JWT access + refresh tokens on success.
    A 6-digit email-verification code is generated at the same time.
    """
    return await auth_service.register(body, db)


# ── Login ─────────────────────────────────────────────────────────────────────


@router.post(
    "/login",
    response_model=TokenResponse,
    summary="Authenticate an existing user",
)
@limiter.limit("10/minute")
async def login(
    request: Request,
    body: LoginRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    Login with email and password.

    If remember_me is True, the refresh token lives for 30 days instead of 7.
    Locks the account after 5 consecutive failed attempts.
    """
    return await auth_service.login(body, db)


# ── Logout ────────────────────────────────────────────────────────────────────


@router.post(
    "/logout",
    response_model=MessageResponse,
    summary="Logout (client-side token discard)",
)
async def logout(current_user: User = Depends(get_current_user)):
    """
    With stateless JWT auth, logout is handled client-side by discarding
    the tokens.  This endpoint exists so the frontend has a consistent
    API surface and for future server-side token blacklisting.
    """
    logger.info("User %s logged out", current_user.email)
    return MessageResponse(message="Successfully logged out")


# ── Session Check ─────────────────────────────────────────────────────────────


@router.get(
    "/me",
    response_model=UserResponse,
    summary="Get the current authenticated user",
)
async def get_me(current_user: User = Depends(get_current_user)):
    """
    Returns the profile of the currently authenticated user.

    Called by the frontend on page load to decide whether to show
    "Sign In" or a user avatar in the Navbar.
    """
    return UserResponse.model_validate(current_user)


# ── Forgot Password ──────────────────────────────────────────────────────────


@router.post(
    "/forgot-password",
    response_model=MessageResponse,
    summary="Request a password-reset code",
)
@limiter.limit("10/minute")
async def forgot_password(
    request: Request,
    body: ForgotPasswordRequest,
    db: AsyncSession = Depends(get_db),
):
    """
    Generates a 6-digit reset code and (in production) sends it via email.

    Always returns 200 — never reveals whether the email exists, to prevent
    user-enumeration attacks.
    """
    code = await auth_service.forgot_password(body, db)

    if code:
        # In development, log the code. In production, send an email instead.
        logger.info("Password reset code for %s: %s", body.email, code)

    return MessageResponse(
        message="If that email is registered, a reset code has been sent."
    )


# ── Reset Password ───────────────────────────────────────────────────────────


@router.post(
    "/reset-password",
    response_model=MessageResponse,
    summary="Set a new password using the reset code",
)
async def reset_password(
    body: ResetPasswordRequest, db: AsyncSession = Depends(get_db)
):
    """
    Verifies the 6-digit code and updates the user's password.

    Matches the reset-password form fields: email, reset_code, new_password.
    """
    await auth_service.reset_password(body, db)
    return MessageResponse(message="Password has been updated successfully.")


# ── Verify Email ─────────────────────────────────────────────────────────────


@router.post(
    "/verify-email",
    response_model=MessageResponse,
    summary="Confirm the 6-digit email-verification code",
)
async def verify_email(
    body: VerifyEmailRequest, db: AsyncSession = Depends(get_db)
):
    """
    Marks the user's email as verified once they submit the correct code.

    The code is delivered via email at registration time.
    Re-submission after successful verification is a no-op (idempotent).
    """
    await auth_service.verify_email(body, db)
    return MessageResponse(message="Email verified successfully.")


# ── Refresh Token ─────────────────────────────────────────────────────────────


@router.post(
    "/refresh",
    response_model=TokenResponse,
    summary="Exchange a refresh token for a new token pair",
)
async def refresh_token(
    body: RefreshTokenRequest, db: AsyncSession = Depends(get_db)
):
    """
    Accepts a valid refresh token and returns a fresh access + refresh pair.

    Called silently by the frontend just before the 30-minute access token
    expires — users never see a login screen mid-session.
    """
    return await auth_service.refresh_access_token(body, db)
