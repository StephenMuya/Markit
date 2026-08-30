import uuid
import pytest
from httpx import AsyncClient

# ── Helpers ───────────────────────────────────────────────────────────────────

def random_email():
    return f"testuser_{uuid.uuid4().hex[:8]}@example.com"

# ── Tests ─────────────────────────────────────────────────────────────────────

@pytest.mark.asyncio
async def test_health_check(async_client: AsyncClient):
    response = await async_client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


@pytest.mark.asyncio
async def test_register_and_login(async_client: AsyncClient):
    email = random_email()
    password = "SecurePassword123!"

    # 1. Register
    reg_res = await async_client.post(
        "/api/auth/register",
        json={"name": "Integration Test", "email": email, "password": password},
    )
    assert reg_res.status_code == 201
    reg_data = reg_res.json()
    assert "access_token" in reg_res.cookies
    assert reg_data["user"]["email"] == email

    # 2. Login
    login_res = await async_client.post(
        "/api/auth/login",
        json={"email": email, "password": password, "remember_me": False},
    )
    assert login_res.status_code == 200
    login_data = login_res.json()
    assert "access_token" in login_res.cookies
    assert login_data["user"]["email"] == email

    access_token = login_res.cookies["access_token"]

    # 3. Get /me (via Authorization header or cookie)
    me_res = await async_client.get(
        "/api/auth/me",
        headers={"Authorization": f"Bearer {access_token}"},
    )
    assert me_res.status_code == 200
    assert me_res.json()["email"] == email


@pytest.mark.asyncio
async def test_register_duplicate_email(async_client: AsyncClient):
    email = random_email()
    password = "SecurePassword123!"
    payload = {"name": "Test", "email": email, "password": password}
    
    # First registration
    res1 = await async_client.post("/api/auth/register", json=payload)
    assert res1.status_code == 201
    
    # Second registration with same email
    res2 = await async_client.post("/api/auth/register", json=payload)
    assert res2.status_code == 409
    assert res2.json()["detail"] == "Email is already registered"


@pytest.mark.asyncio
async def test_login_invalid_credentials(async_client: AsyncClient):
    email = random_email()
    
    login_res = await async_client.post(
        "/api/auth/login",
        json={"email": email, "password": "WrongPassword123!", "remember_me": False},
    )
    assert login_res.status_code == 401
    assert login_res.json()["detail"] == "Invalid email or password"


@pytest.mark.asyncio
async def test_forgot_password(async_client: AsyncClient):
    email = random_email()
    # It should return 200 even for non-existent users
    res = await async_client.post("/api/auth/forgot-password", json={"email": email})
    assert res.status_code == 200
    assert "reset code has been sent" in res.json()["message"]
