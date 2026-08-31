"""
Alembic migration environment configuration.

Loads database configuration from app/config.py and registers all ORM models
for schema migrations.
"""

import asyncio
import sys
from logging.config import fileConfig
from pathlib import Path

from alembic import context
from sqlalchemy import pool
from sqlalchemy.ext.asyncio import create_async_engine

# ── Make the backend/ package importable ──────────────────────────────────────
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from app.config import settings  # noqa: E402
from app.database import Base  # noqa: E402

# Import all models so that Base.metadata is fully populated.
import app.models.email_verification  # noqa: E402, F401
import app.models.password_reset  # noqa: E402, F401
import app.models.user  # noqa: E402, F401
import app.models.property  # noqa: E402, F401
import app.models.pipeline_dlq  # noqa: E402, F401
import app.models.pipeline_checkpoint  # noqa: E402, F401

# ── Alembic Config object ────────────────────────────────────────────────────
config = context.config

if config.config_file_name is not None:
    fileConfig(config.config_file_name)

target_metadata = Base.metadata


# ── Offline mode ──────────────────────────────────────────────────────────────

def run_migrations_offline() -> None:
    """Run migrations in 'offline' mode — emits SQL to stdout."""
    context.configure(
        url=settings.async_database_url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )
    with context.begin_transaction():
        context.run_migrations()


# ── Online mode ───────────────────────────────────────────────────────────────

def do_run_migrations(connection) -> None:
    context.configure(connection=connection, target_metadata=target_metadata)
    with context.begin_transaction():
        context.run_migrations()


async def run_async_migrations() -> None:
    """Create an async engine directly from the settings URL.
    ssl is passed via connect_args (not the URL) because SQLAlchemy's asyncpg
    dialect mishandles the ?ssl=require query parameter.
    """
    connect_args = {"ssl": "require"} if settings.use_ssl else {}
    connectable = create_async_engine(
        settings.async_database_url,
        poolclass=pool.NullPool,
        connect_args=connect_args,
    )

    async with connectable.connect() as connection:
        await connection.run_sync(do_run_migrations)

    await connectable.dispose()


def run_migrations_online() -> None:
    """Run migrations in 'online' mode — connects to the database."""
    asyncio.run(run_async_migrations())


def main() -> None:
    if context.is_offline_mode():
        run_migrations_offline()
    else:
        run_migrations_online()


if __name__ == "__main__" or __name__ == "alembic.env":
    main()
