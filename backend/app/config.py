"""
Application settings loaded from environment variables.

Reads DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASSWORD (and others) from the
project-root .env file — the same file the frontend and legacy Spring Boot
config already reference.
"""

from pathlib import Path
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
    DB_HOST: str = "localhost"
    DB_PORT: int = 5432
    DB_NAME: str = "markit"
    DB_USER: str = "postgres"
    DB_PASSWORD: str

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

    # ── Derived ────────────────────────────────────────────────────────────
    @property
    def async_database_url(self) -> str:
        """Async connection string for SQLAlchemy + asyncpg."""
        return (
            f"postgresql+asyncpg://{self.DB_USER}:{self.DB_PASSWORD}"
            f"@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}"
        )

    @property
    def sync_database_url(self) -> str:
        """Sync connection string used by Alembic migrations."""
        return (
            f"postgresql://{self.DB_USER}:{self.DB_PASSWORD}"
            f"@{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}"
        )


settings = Settings()
