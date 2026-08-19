"""
HTTP cookie utilities for secure token transport.

Tokens are stored in httpOnly cookies — invisible to JavaScript and
protected from XSS. The access token cookie covers all paths; the
refresh token cookie is scoped to /api/auth so it's only sent on
auth-related requests.
"""

from fastapi.responses import JSONResponse

from app.config import settings

# In production (DATABASE_URL set → HTTPS), cookies must be Secure.
_SECURE = settings.use_ssl


def set_auth_cookies(
    response: JSONResponse,
    access_token: str,
    refresh_token: str,
    remember_me: bool = False,
) -> JSONResponse:
    """Attach httpOnly auth cookies to a response."""
    response.set_cookie(
        key="access_token",
        value=access_token,
        httponly=True,
        secure=_SECURE,
        samesite="lax",
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        path="/",
    )
    refresh_days = 30 if remember_me else settings.REFRESH_TOKEN_EXPIRE_DAYS
    response.set_cookie(
        key="refresh_token",
        value=refresh_token,
        httponly=True,
        secure=_SECURE,
        samesite="lax",
        max_age=refresh_days * 86400,
        path="/api/auth",
    )
    return response


def clear_auth_cookies(response: JSONResponse) -> JSONResponse:
    """Remove auth cookies from the client."""
    response.delete_cookie(key="access_token", path="/", httponly=True, samesite="lax")
    response.delete_cookie(key="refresh_token", path="/api/auth", httponly=True, samesite="lax")
    return response
