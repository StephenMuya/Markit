"""
Application settings loaded from environment variables.

Reads DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD (and others) from the
project-root .env file — the same file the frontend and legacy Spring Boot
config already reference.
"""

from pathlib import Path

from sqlalchemy.engine import make_url
from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


# Resolve to the project-root .env (one level above backend/)
_ENV_FILE = Path(__file__).resolve().parent.parent.parent / ".env"


class Settings(BaseSettings):
    """Centralised configuration — every field can be overridden via env var."""

    model_config = SettingsConfigDict(
        env_file=str(_ENV_FILE),
        env_file_encoding="utf-8",
        extra="ignore",  # silently skip Spring Boot vars, etc.
    )

    # ── Database ──────────────────────────────────────────────────────────
    DATABASE_URL: str | None = None
    DB_HOST: str = "localhost"
    DB_PORT: int = 5432
    DB_NAME: str = "markit"
    DB_USER: str = "postgres"
    DB_PASSWORD: str = ""

    # ── Development convenience ───────────────────────────────────────────
    # When enabled, app startup will create missing tables automatically.
    # Keep this off in production and rely on Alembic migrations instead.
    AUTO_CREATE_TABLES: bool = False

    # ── JWT ────────────────────────────────────────────────────────────────
    SECRET_KEY: str = "change-me-in-production"
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # ── Server ─────────────────────────────────────────────────────────────
    SERVER_PORT: int = 8080
    CORS_ORIGINS: str = "http://localhost:5173,http://127.0.0.1:5173"

    # ── Redis ──────────────────────────────────────────────────────────────
    REDIS_URL: str = "redis://localhost:6379/0"

    @model_validator(mode="after")
    def validate_security_settings(self) -> "Settings":
        if not self.DATABASE_URL and not self.DB_PASSWORD:
            raise ValueError("DB_PASSWORD is required when DATABASE_URL is not set")
        
        # Enforce strong SECRET_KEY when DATABASE_URL is set (production environment)
        if self.DATABASE_URL:
            if "change-me" in self.SECRET_KEY.lower() or len(self.SECRET_KEY) < 32:
                raise ValueError(
                    "CRITICAL SECURITY RISK: SECRET_KEY must be a secure random string "
                    "(at least 32 characters) in production deployments."
                )
            if "*" in self.cors_origins:
                raise ValueError(
                    "CRITICAL SECURITY RISK: Wildcard '*' CORS origin is forbidden "
                    "when credentials (cookies) are enabled."
                )
        return self

    # ── Derived ────────────────────────────────────────────────────────────
    @property
    def use_ssl(self) -> bool:
        """True when connecting to a cloud/Render database that mandates SSL.
        Local dev databases do not need SSL.
        """
        return bool(self.DATABASE_URL)

    def _normalized_database_url(self, drivername: str) -> str:
        if self.DATABASE_URL:
            url = make_url(self.DATABASE_URL)
            if url.drivername != drivername:
                url = url.set(drivername=drivername)
            # Do NOT add ?ssl=require here — SQLAlchemy’s asyncpg dialect
            # mishandles it.  Pass ssl via connect_args in the engine instead.
            # IMPORTANT: use render_as_string(hide_password=False) — str(url)
            # replaces the password with "***" which breaks authentication.
            return url.render_as_string(hide_password=False)

        if drivername == "postgresql+asyncpg":
            return (
                f"postgresql+asyncpg://{self.DB_USER}:{self.DB_PASSWORD}"
                f"@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}"
            )

        return (
            f"postgresql://{self.DB_USER}:{self.DB_PASSWORD}"
            f"@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}"
        )

    @property
    def async_database_url(self) -> str:
        """Async connection string for SQLAlchemy + asyncpg."""
        return self._normalized_database_url("postgresql+asyncpg")

    @property
    def sync_database_url(self) -> str:
        """Sync connection string used by Alembic migrations."""
        return self._normalized_database_url("postgresql")

    @property
    def cors_origins(self) -> list[str]:
        """Comma-separated list of allowed frontend origins."""
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]


settings = Settings()
