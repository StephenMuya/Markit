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

from fastapi import APIRouter, Depends, HTTPException, Request, status
from fastapi.responses import JSONResponse
from slowapi import Limiter
from slowapi.util import get_remote_address
from sqlalchemy.ext.asyncio import AsyncSession

from app.config import settings
from app.core.cookies import clear_auth_cookies, set_auth_cookies
from app.core.dependencies import get_current_user
from app.core.security import blacklist_token, decode_token
from app.database import get_db
from app.models.user import User
from app.schemas.auth import (
    AuthResponse,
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
limiter = Limiter(key_func=get_remote_address, storage_uri=settings.REDIS_URL)

router = APIRouter(tags=["auth"])


# ── Registration ──────────────────────────────────────────────────────────────


@router.post(
    "/register",
    response_model=AuthResponse,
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
    Returns the created user while attaching access + refresh tokens as httpOnly cookies.
    A 6-digit email-verification code is generated at the same time.
    """
    result = await auth_service.register(body, db)
    response = JSONResponse(
        content={"user": result.user.model_dump(mode="json")},
        status_code=status.HTTP_201_CREATED,
    )
    return set_auth_cookies(response, result.access_token, result.refresh_token)


# ── Login ─────────────────────────────────────────────────────────────────────


@router.post(
    "/login",
    response_model=AuthResponse,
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
    Attaches httpOnly cookies for access and refresh tokens.
    """
    result = await auth_service.login(body, db)
    response = JSONResponse(
        content={"user": result.user.model_dump(mode="json")},
    )
    return set_auth_cookies(
        response, result.access_token, result.refresh_token, remember_me=body.remember_me
    )


# ── Logout ────────────────────────────────────────────────────────────────────


@router.post(
    "/logout",
    response_model=MessageResponse,
    summary="Logout and revoke the current access token",
)
async def logout(
    request: Request,
    current_user: User = Depends(get_current_user),
):
    """
    Server-side logout: blacklists the caller's access token in Redis
    so it cannot be reused, and clears the httpOnly cookies.
    """
    from datetime import datetime, timezone

    token = request.headers.get("Authorization", "").removeprefix("Bearer ").strip()
    if not token:
        token = request.cookies.get("access_token", "")

    if token:
        payload = decode_token(token)
        jti = payload.get("jti")
        exp = payload.get("exp")
        if jti and exp:
            ttl = max(int(exp - datetime.now(timezone.utc).timestamp()), 0)
            await blacklist_token(jti, ttl)

    logger.info("User %s logged out (token blacklisted)", current_user.email)
    response = JSONResponse(content={"message": "Successfully logged out"})
    return clear_auth_cookies(response)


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
        logger.debug("Password reset code for %s: %s", body.email, code)

    return MessageResponse(
        message="If that email is registered, a reset code has been sent."
    )


# ── Reset Password ───────────────────────────────────────────────────────────


@router.post(
    "/reset-password",
    response_model=MessageResponse,
    summary="Set a new password using the reset code",
)
@limiter.limit("5/minute")
async def reset_password(
    request: Request,
    body: ResetPasswordRequest,
    db: AsyncSession = Depends(get_db),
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
@limiter.limit("5/minute")
async def verify_email(
    request: Request,
    body: VerifyEmailRequest,
    db: AsyncSession = Depends(get_db),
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
    response_model=AuthResponse,
    summary="Exchange a refresh token for a new token pair",
)
async def refresh_token(
    request: Request,
    body: RefreshTokenRequest | None = None,
    db: AsyncSession = Depends(get_db),
):
    """
    Accepts a valid refresh token (from httpOnly cookie or request body) and returns
    a fresh token pair attached as httpOnly cookies.

    Called silently by the frontend just before the access token expires.
    """
    token = request.cookies.get("refresh_token")
    if body and body.refresh_token:
        token = body.refresh_token

    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="No refresh token provided",
        )

    result = await auth_service.refresh_access_token(
        RefreshTokenRequest(refresh_token=token), db
    )
    response = JSONResponse(
        content={"user": result.user.model_dump(mode="json")},
    )
    return set_auth_cookies(response, result.access_token, result.refresh_token)
