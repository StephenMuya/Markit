"""
Pinpoint exactly why create_async_engine fails when asyncpg works directly.
Run from backend/ with DATABASE_URL set.
"""
import asyncio
import os
import sys

sys.path.insert(0, ".")

raw_url = os.environ.get("DATABASE_URL", "")
if not raw_url:
    print("ERROR: DATABASE_URL is not set")
    sys.exit(1)

from sqlalchemy import pool, text
from sqlalchemy.ext.asyncio import create_async_engine
from sqlalchemy.engine import make_url
from app.config import settings

print("=" * 60)
print(f"[A] Raw DATABASE_URL   : {raw_url}")
print(f"[B] settings.use_ssl   : {settings.use_ssl}")
print(f"[C] async_database_url : {settings.async_database_url}")

# Parse the URL ourselves and show every component
parsed = make_url(settings.async_database_url)
print(f"\n[D] URL components from make_url():")
print(f"    drivername : {parsed.drivername}")
print(f"    username   : {parsed.username}")
print(f"    password   : {parsed.password}")   # actual password, not masked
print(f"    host       : {parsed.host}")
print(f"    port       : {parsed.port}")
print(f"    database   : {parsed.database}")
print(f"    query      : {dict(parsed.query)}")

print("\n[E] Testing create_async_engine with connect_args={'ssl':'require'} ...")

async def test_engine(url, connect_args):
    try:
        engine = create_async_engine(url, poolclass=pool.NullPool, connect_args=connect_args)
        async with engine.connect() as conn:
            result = await conn.execute(text("SELECT 1"))
            print(f"    ✅ CONNECTED — result: {result.scalar()}")
        await engine.dispose()
        return True
    except Exception as e:
        print(f"    ❌ FAILED: {type(e).__name__}: {e}")
        return False

async def main():
    # Test 1: with connect_args ssl
    print("\n--- Test 1: async_database_url + connect_args={'ssl':'require'}")
    await test_engine(settings.async_database_url, {"ssl": "require"})

    # Test 2: use the RAW url string directly (no make_url conversion)
    raw_asyncpg = raw_url.replace("postgresql://", "postgresql+asyncpg://", 1)
    print(f"\n--- Test 2: raw URL with +asyncpg prefix + connect_args")
    print(f"    URL: {raw_asyncpg}")
    await test_engine(raw_asyncpg, {"ssl": "require"})

    # Test 3: no connect_args, just raw asyncpg URL (mirrors direct test)
    print(f"\n--- Test 3: raw asyncpg URL, NO connect_args")
    await test_engine(raw_asyncpg, {})

    # Test 4: no ssl at all, original URL (will likely fail but useful)
    print(f"\n--- Test 4: async_database_url, NO connect_args")
    await test_engine(settings.async_database_url, {})

asyncio.run(main())
