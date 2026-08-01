"""
Custom exception classes and a global exception handler.

These exceptions are raised in services/routers and caught by FastAPI's
exception handler to return consistent JSON error responses.
"""

from fastapi import Request
from fastapi.responses import JSONResponse


# ── Custom Exceptions ─────────────────────────────────────────────────────────


class DuplicateResourceError(Exception):
    """Raised when a unique constraint would be violated (e.g. email exists)."""

    def __init__(self, message: str = "Resource already exists"):
        super().__init__(message)
        self.message = message


class InvalidCredentialsError(Exception):
    """Raised on bad email/password combination."""

    def __init__(self, message: str = "Invalid email or password"):
        super().__init__(message)
        self.message = message


class AccountLockedError(Exception):
    """Raised when a locked account tries to authenticate."""

    def __init__(self, message: str = "Account is locked due to too many failed attempts"):
        super().__init__(message)
        self.message = message


class InvalidResetTokenError(Exception):
    """Raised when the password-reset code is wrong, expired, or already used."""

    def __init__(self, message: str = "Invalid or expired reset code"):
        super().__init__(message)
        self.message = message


class InvalidVerificationTokenError(Exception):
    """Raised when the email-verification code is wrong, expired, or already used."""

    def __init__(self, message: str = "Invalid or expired verification code"):
        super().__init__(message)
        self.message = message


# ── Handlers ──────────────────────────────────────────────────────────────────


async def duplicate_resource_handler(request: Request, exc: DuplicateResourceError):
    return JSONResponse(
        status_code=409,
        content={"detail": exc.message, "path": str(request.url.path)},
    )


async def invalid_credentials_handler(request: Request, exc: InvalidCredentialsError):
    return JSONResponse(
        status_code=401,
        content={"detail": exc.message, "path": str(request.url.path)},
    )


async def account_locked_handler(request: Request, exc: AccountLockedError):
    return JSONResponse(
        status_code=423,
        content={"detail": exc.message, "path": str(request.url.path)},
    )


async def invalid_reset_token_handler(request: Request, exc: InvalidResetTokenError):
    return JSONResponse(
        status_code=400,
        content={"detail": exc.message, "path": str(request.url.path)},
    )


async def invalid_verification_token_handler(
    request: Request, exc: InvalidVerificationTokenError
):
    return JSONResponse(
        status_code=400,
        content={"detail": exc.message, "path": str(request.url.path)},
    )
