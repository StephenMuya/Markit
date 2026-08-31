"""
Test fixtures.

Uses an in-memory SQLite database (via aiosqlite) and in-memory Redis mock
so tests are completely self-contained and never touch external infrastructure.

The engine and tables are created fresh for each test; with
asyncio_mode=auto (pytest.ini) every test gets its own event loop.
"""

from typing import AsyncGenerator

import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

import app.redis as app_redis
from app.database import Base, get_db
from app.main import app as fastapi_app, limiter

# ── In-memory SQLite engine ───────────────────────────────────────────────────
# check_same_thread=False is required for SQLite when used from multiple
# coroutines.
_TEST_DB_URL = "sqlite+aiosqlite:///:memory:"


class InMemoryAsyncRedis:
    """Lightweight in-memory async Redis mock for self-contained tests."""

    def __init__(self):
        self._data: dict[str, str] = {}

    async def get(self, key: str) -> str | None:
        return self._data.get(str(key))

    async def mget(self, keys: list[str] | tuple[str, ...] | str, *args: str) -> list[str | None]:
        if isinstance(keys, (list, tuple)):
            all_keys = list(keys)
        else:
            all_keys = [keys]
        all_keys.extend(args)
        return [self._data.get(str(k)) for k in all_keys]

    async def set(self, key: str, value: str, ex: int | None = None) -> bool:
        self._data[str(key)] = str(value)
        return True


    async def delete(self, *keys: str) -> int:
        count = 0
        for k in keys:
            if str(k) in self._data:
                del self._data[str(k)]
                count += 1
        return count

    async def incr(self, key: str) -> int:
        val = int(self._data.get(str(key), 0)) + 1
        self._data[str(key)] = str(val)
        return val

    async def expire(self, key: str, time: int) -> bool:
        return str(key) in self._data

    async def exists(self, *keys: str) -> int:
        return sum(1 for k in keys if str(k) in self._data)

    async def ping(self) -> bool:
        return True

    async def aclose(self) -> None:
        self._data.clear()


@pytest_asyncio.fixture
async def async_client() -> AsyncGenerator[AsyncClient, None]:
    """
    Async HTTPX client wired to the FastAPI ASGI app.

    For every test:
      1. A fresh in-memory SQLite engine is created.
      2. All ORM tables are built via create_all.
      3. The app's get_db dependency is overridden to use this engine.
      4. Rate-limiter is disabled and Redis is mocked in-memory.
      5. The engine is disposed after the test.
    """
    # Import all models so SQLAlchemy registers them with Base.metadata
    import app.models.email_verification  # noqa: F401
    import app.models.password_reset  # noqa: F401
    import app.models.user  # noqa: F401
    import app.models.property  # noqa: F401
    import app.models.pipeline_dlq  # noqa: F401
    import app.models.pipeline_checkpoint  # noqa: F401

    # Disable rate-limiting during tests
    limiter.enabled = False

    # Mock Redis in-memory
    fake_redis = InMemoryAsyncRedis()
    app_redis._redis = fake_redis
    fastapi_app.dependency_overrides[app_redis.get_redis] = lambda: fake_redis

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
    app_redis._redis = None
    limiter.enabled = True
    await engine.dispose()

