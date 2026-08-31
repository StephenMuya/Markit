"""
Markit API — FastAPI application entry point.

Assembles middleware, exception handlers, routers, and the startup event
that creates database tables.
"""

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse, ORJSONResponse
from slowapi import _rate_limit_exceeded_handler
from slowapi.errors import RateLimitExceeded


from app.config import settings
from app.core.limiter import limiter
from app.core.middleware import ServerTimingMiddleware
from app.database import Base, engine

from app.redis import init_redis, close_redis
from app.exceptions.handlers import (
    AccountLockedError,
    DuplicateResourceError,
    InvalidCredentialsError,
    InvalidResetTokenError,
    InvalidVerificationTokenError,
    account_locked_handler,
    duplicate_resource_handler,
    invalid_credentials_handler,
    invalid_reset_token_handler,
    invalid_verification_token_handler,
)

from app.routers import analytics, auth, dlq, health, properties, users


# ── Logging ───────────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)-8s  %(name)s  %(message)s",
)
logger = logging.getLogger(__name__)


# ── Lifespan ──────────────────────────────────────────────────────────────────


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    On startup: optionally create all database tables that don't exist yet.
    On shutdown: dispose of the engine connection pool.

    Note: For production, use Alembic migrations instead of create_all.
    Automatic table creation is opt-in for local development only.
    """
    # Import models so SQLAlchemy registers them with Base.metadata
    import app.models.email_verification  # noqa: F401
    import app.models.password_reset  # noqa: F401
    import app.models.user  # noqa: F401

    if settings.AUTO_CREATE_TABLES:
        async with engine.begin() as conn:
            await conn.run_sync(Base.metadata.create_all)
        logger.info("Database tables verified / created")
    else:
        logger.info("Automatic table creation disabled; expecting Alembic-managed schema")

    # ── Redis ─────────────────────────────────────────────────────────────
    await init_redis()

    yield  # ← application runs here

    await close_redis()
    await engine.dispose()
    logger.info("Database engine disposed")


# ── App ───────────────────────────────────────────────────────────────────────

app = FastAPI(
    title="Markit API",
    description="Back-end for the Markit real-estate intelligence platform.",
    version="0.1.0",
    lifespan=lifespan,
)


# Attach the rate-limiter to the app so it's accessible from route decorators.
app.state.limiter = limiter

# ── Response Compression (Gzip payloads > 1KB) ──────────────────────────────
app.add_middleware(GZipMiddleware, minimum_size=1000)

# ── W3C Server-Timing Observability ─────────────────────────────────────────
app.add_middleware(ServerTimingMiddleware)

# ── CORS (allow the Vite dev server) ──────────────────────────────────────────


app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Security Headers ──────────────────────────────────────────────────────────
@app.middleware("http")
async def add_security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["X-XSS-Protection"] = "1; mode=block"
    response.headers["Permissions-Policy"] = "camera=(), microphone=(), geolocation=()"
    if request.url.scheme == "https":
        response.headers["Strict-Transport-Security"] = "max-age=63072000; includeSubDomains"
    return response

# ── Exception handlers ───────────────────────────────────────────────────────
app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)
app.add_exception_handler(DuplicateResourceError, duplicate_resource_handler)
app.add_exception_handler(InvalidCredentialsError, invalid_credentials_handler)
app.add_exception_handler(AccountLockedError, account_locked_handler)
app.add_exception_handler(InvalidResetTokenError, invalid_reset_token_handler)
app.add_exception_handler(
    InvalidVerificationTokenError, invalid_verification_token_handler
)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(health.router, prefix="/api")
app.include_router(auth.router, prefix="/api/auth")
app.include_router(users.router, prefix="/api/users")
app.include_router(properties.router, prefix="/api")
app.include_router(analytics.router, prefix="/api")
app.include_router(dlq.router, prefix="/api")
