"""
Unit and integration tests for /api/v1/properties endpoints.
"""

import pytest
from httpx import AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models.property import Property


def _create_sample_property(
    bbl: str = "1000010001",
    address: str = "1 BROADWAY",
    borough: str = "MN",
    zipcode: str = "10004",
    ownername: str = "ONE BROADWAY CORP",
    bldgclass: str = "O4",
    landuse: str = "05",
    zonedist1: str = "C5-5",
    yearbuilt: int = 1920,
    bldgarea: float = 150000.0,
    assesstot: float = 5000000.0,
    builtfar: float = 12.5,
    row_hash: str = "HASH_SAMPLE_123",
) -> Property:
    return Property(

        bbl=bbl,
        address=address,
        borough=borough,
        zipcode=zipcode,
        ownername=ownername,
        bldgclass=bldgclass,
        landuse=landuse,
        zonedist1=zonedist1,
        bldgarea=bldgarea,
        comarea=bldgarea,
        resarea=0.0,
        officearea=bldgarea,
        retailarea=0.0,
        factryarea=0.0,
        lotarea=20000.0,
        bldgfront=100.0,
        bldgdepth=200.0,
        lotfront=100.0,
        lotdepth=200.0,
        numfloors=15.0,
        numbldgs=1,
        yearbuilt=yearbuilt,
        yearalter1=0,
        unitstotal=10,
        unitsres=0,
        assessland=1000000.0,
        assesstot=assesstot,
        builtfar=builtfar,
        residfar=0.0,
        commfar=15.0,
        facilfar=15.0,
        row_hash=row_hash,
    )



@pytest.mark.asyncio
async def test_search_properties_empty_database(async_client: AsyncClient):
    resp = await async_client.get("/api/v1/properties/search")
    assert resp.status_code == 200
    data = resp.json()
    assert data["total"] == 0
    assert data["items"] == []
    assert data["page"] == 1


@pytest.mark.asyncio
async def test_search_properties_with_filters(async_client: AsyncClient):
    # Insert fixtures
    from app.main import app
    db_factory = app.dependency_overrides[get_db]

    async for session in db_factory():
        p1 = _create_sample_property(bbl="1000010001", borough="MN", landuse="05", yearbuilt=1920, assesstot=5000000.0)
        p2 = _create_sample_property(bbl="3000020002", borough="BK", landuse="01", yearbuilt=1980, assesstot=1200000.0, address="45 FLATBUSH AVE")
        session.add_all([p1, p2])
        await session.commit()

    # Search all
    resp = await async_client.get("/api/v1/properties/search")
    assert resp.status_code == 200
    assert resp.json()["total"] == 2

    # Filter by borough MN
    resp_mn = await async_client.get("/api/v1/properties/search?borough=MN")
    assert resp_mn.status_code == 200
    data_mn = resp_mn.json()
    assert data_mn["total"] == 1
    assert data_mn["items"][0]["bbl"] == "1000010001"

    # Filter by yearbuilt range
    resp_yr = await async_client.get("/api/v1/properties/search?yearbuilt_min=1950")
    assert resp_yr.status_code == 200
    data_yr = resp_yr.json()
    assert data_yr["total"] == 1
    assert data_yr["items"][0]["bbl"] == "3000020002"

    # Filter by address substring
    resp_addr = await async_client.get("/api/v1/properties/search?address=flatbush")
    assert resp_addr.status_code == 200
    assert resp_addr.json()["total"] == 1


@pytest.mark.asyncio
async def test_get_property_detail_by_bbl(async_client: AsyncClient):
    from app.main import app
    db_factory = app.dependency_overrides[get_db]

    async for session in db_factory():
        p = _create_sample_property(bbl="1000010001", address="1 BROADWAY", ownername="ONE BROADWAY CORP")
        session.add(p)
        await session.commit()

    # Successful detail fetch
    resp = await async_client.get("/api/v1/properties/1000010001")
    assert resp.status_code == 200
    data = resp.json()
    assert data["bbl"] == "1000010001"
    assert data["address"] == "1 BROADWAY"
    assert data["ownername"] == "ONE BROADWAY CORP"
    assert data["assesstot"] == 5000000.0

    # Non-existent BBL -> 404
    resp_404 = await async_client.get("/api/v1/properties/9999999999")
    assert resp_404.status_code == 404

    # Invalid format BBL -> 422
    resp_422 = await async_client.get("/api/v1/properties/invalid-bbl")
    assert resp_422.status_code == 422


@pytest.mark.asyncio
async def test_keyset_cursor_pagination(async_client: AsyncClient):
    from app.main import app
    db_factory = app.dependency_overrides[get_db]

    # Insert 5 properties
    async for session in db_factory():
        props = [
            _create_sample_property(bbl=f"100000000{i}", assesstot=float(i * 1000000))
            for i in range(1, 6)
        ]
        session.add_all(props)
        await session.commit()

    # 1. Page 1 via Keyset pagination (page_size=2)
    resp1 = await async_client.get("/api/v1/properties/search?page_size=2&sort_by=assesstot&sort_order=asc")
    assert resp1.status_code == 200
    data1 = resp1.json()
    assert len(data1["items"]) == 2
    assert data1["has_next"] is True
    assert data1["next_cursor"] is not None
    assert data1["items"][0]["bbl"] == "1000000001"
    assert data1["items"][1]["bbl"] == "1000000002"

    # 2. Page 2 using next_cursor
    cursor1 = data1["next_cursor"]
    resp2 = await async_client.get(f"/api/v1/properties/search?page_size=2&sort_by=assesstot&sort_order=asc&cursor={cursor1}")
    assert resp2.status_code == 200
    data2 = resp2.json()
    assert len(data2["items"]) == 2
    assert data2["has_next"] is True
    assert data2["items"][0]["bbl"] == "1000000003"
    assert data2["items"][1]["bbl"] == "1000000004"

    # 3. Page 3 using second cursor
    cursor2 = data2["next_cursor"]
    resp3 = await async_client.get(f"/api/v1/properties/search?page_size=2&sort_by=assesstot&sort_order=asc&cursor={cursor2}")
    assert resp3.status_code == 200
    data3 = resp3.json()
    assert len(data3["items"]) == 1
    assert data3["has_next"] is False
    assert data3["next_cursor"] is None
    assert data3["items"][0]["bbl"] == "1000000005"


@pytest.mark.asyncio
async def test_batch_property_retrieval(async_client: AsyncClient):
    from app.main import app
    db_factory = app.dependency_overrides[get_db]

    async for session in db_factory():
        p1 = _create_sample_property(bbl="1000010001", address="1 BROADWAY")
        p2 = _create_sample_property(bbl="1000010002", address="2 BROADWAY")
        session.add_all([p1, p2])
        await session.commit()

    # 1. First batch request (Cache miss, queries DB)
    resp1 = await async_client.post(
        "/api/v1/properties/batch",
        json={"bbls": ["1000010001", "1000010002", "9999999999"]},
    )
    assert resp1.status_code == 200
    data1 = resp1.json()
    assert data1["total_requested"] == 3
    assert data1["total_found"] == 2
    assert data1["cache_misses"] == 3
    assert len(data1["items"]) == 2

    # 2. Second batch request (Cache hit for the two found properties)
    resp2 = await async_client.post(
        "/api/v1/properties/batch",
        json={"bbls": ["1000010001", "1000010002"]},
    )
    assert resp2.status_code == 200
    data2 = resp2.json()
    assert data2["total_requested"] == 2
    assert data2["total_found"] == 2
    assert data2["cache_hits"] == 2
    assert data2["cache_misses"] == 0


@pytest.mark.asyncio
async def test_property_etag_and_304_not_modified(async_client: AsyncClient):
    from app.main import app
    db_factory = app.dependency_overrides[get_db]

    async for session in db_factory():
        p = _create_sample_property(bbl="1000010001", row_hash="HASH_ETAG_TEST_123")
        session.add(p)
        await session.commit()

    # 1. Initial request -> 200 OK + ETag header
    resp1 = await async_client.get("/api/v1/properties/1000010001")
    assert resp1.status_code == 200
    etag = resp1.headers.get("etag")
    assert etag is not None
    assert "HASH_ETAG_TEST_123" in etag

    # 2. Subsequent request with matching If-None-Match -> 304 Not Modified
    resp2 = await async_client.get(
        "/api/v1/properties/1000010001",
        headers={"If-None-Match": etag},
    )
    assert resp2.status_code == 304
    assert resp2.content == b""

    # 3. Request with mismatched If-None-Match -> 200 OK
    resp3 = await async_client.get(
        "/api/v1/properties/1000010001",
        headers={"If-None-Match": '"OUTDATED_HASH"'},
    )
    assert resp3.status_code == 200


@pytest.mark.asyncio
async def test_server_timing_and_response_headers(async_client: AsyncClient):
    resp = await async_client.get("/api/v1/properties/search")
    assert resp.status_code == 200

    # Verify W3C Server-Timing header presence
    server_timing = resp.headers.get("server-timing")
    assert server_timing is not None
    assert "total;dur=" in server_timing

    # Verify X-Response-Time-Ms
    resp_time = resp.headers.get("x-response-time-ms")
    assert resp_time is not None
    assert float(resp_time) >= 0.0




