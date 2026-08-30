"""
Tests for POST /api/auth/refresh.
"""

import uuid
import pytest
from httpx import AsyncClient


def random_email():
    return f"testuser_{uuid.uuid4().hex[:8]}@example.com"


@pytest.mark.asyncio
async def test_refresh_returns_new_token_pair(async_client: AsyncClient):
    """A valid refresh token should exchange for a new access + refresh pair."""
    email = random_email()
    password = "SecurePassword123!"

    # Register to get initial tokens in cookies
    reg = await async_client.post(
        "/api/auth/register",
        json={"name": "Refresh Test", "email": email, "password": password},
    )
    assert reg.status_code == 201
    assert "refresh_token" in reg.cookies
    refresh_token = reg.cookies["refresh_token"]

    # Exchange the refresh token
    res = await async_client.post(
        "/api/auth/refresh",
        json={"refresh_token": refresh_token},
    )
    assert res.status_code == 200
    assert "access_token" in res.cookies
    assert "refresh_token" in res.cookies
    # The response must include a user profile
    assert res.json()["user"]["email"] == email


@pytest.mark.asyncio
async def test_refresh_with_invalid_token_returns_401(async_client: AsyncClient):
    """A garbage token should be rejected with 401."""
    res = await async_client.post(
        "/api/auth/refresh",
        json={"refresh_token": "not.a.real.token"},
    )
    assert res.status_code == 401


@pytest.mark.asyncio
async def test_refresh_with_access_token_returns_401(async_client: AsyncClient):
    """An access token must not be accepted as a refresh token."""
    email = random_email()
    password = "SecurePassword123!"

    reg = await async_client.post(
        "/api/auth/register",
        json={"name": "Access Token Test", "email": email, "password": password},
    )
    assert reg.status_code == 201
    assert "access_token" in reg.cookies
    access_token = reg.cookies["access_token"]

    # Try to use the access token as a refresh token
    res = await async_client.post(
        "/api/auth/refresh",
        json={"refresh_token": access_token},
    )
    assert res.status_code == 401
