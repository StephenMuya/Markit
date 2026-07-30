"""
Test fixtures.

Uses an in-memory SQLite database (via aiosqlite) so tests are completely
self-contained and never touch the real PostgreSQL instance.

The engine and tables are created fresh for each test; with
asyncio_mode=auto (pytest.ini) every test gets its own event loop.
"""

from typing import AsyncGenerator

import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

from app.database import Base, get_db
from app.main import app as fastapi_app

# ── In-memory SQLite engine ───────────────────────────────────────────────────
# check_same_thread=False is required for SQLite when used from multiple
# coroutines.
_TEST_DB_URL = "sqlite+aiosqlite:///:memory:"


@pytest_asyncio.fixture
async def async_client() -> AsyncGenerator[AsyncClient, None]:
    """
    Async HTTPX client wired to the FastAPI ASGI app.

    For every test:
      1. A fresh in-memory SQLite engine is created.
      2. All ORM tables are built via create_all.
      3. The app's get_db dependency is overridden to use this engine.
      4. The engine is disposed after the test.
    """
    # Import all models so SQLAlchemy registers them with Base.metadata
    import app.models.email_verification  # noqa: F401
    import app.models.password_reset  # noqa: F401
    import app.models.user  # noqa: F401

    engine = create_async_engine(
        _TEST_DB_URL,
        connect_args={"check_same_thread": False},
    )
    session_factory = async_sessionmaker(
        bind=engine,
        class_=AsyncSession,
        expire_on_commit=False,
    )

    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    async def override_get_db():
        async with session_factory() as session:
            try:
                yield session
            finally:
                await session.close()

    fastapi_app.dependency_overrides[get_db] = override_get_db

    async with AsyncClient(
        transport=ASGITransport(app=fastapi_app),
        base_url="http://test",
    ) as client:
        yield client

    # Teardown
    fastapi_app.dependency_overrides.clear()
    await engine.dispose()
