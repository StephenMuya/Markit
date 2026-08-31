"""
Unit and integration tests for /api/v1/analytics endpoints.
"""

import pytest
from httpx import AsyncClient

from app.database import get_db
from app.models.property import Property


def _make_prop(bbl: str, borough: str, landuse: str, assesstot: float, assessland: float, bldgarea: float, builtfar: float) -> Property:
    return Property(
        bbl=bbl,
        address="TEST ADDR",
        borough=borough,
        zipcode="10001",
        ownername="TEST OWNER",
        bldgclass="A1",
        landuse=landuse,
        zonedist1="R6",
        bldgarea=bldgarea,
        comarea=0.0,
        resarea=bldgarea,
        officearea=0.0,
        retailarea=0.0,
        factryarea=0.0,
        lotarea=5000.0,
        bldgfront=50.0,
        bldgdepth=100.0,
        lotfront=50.0,
        lotdepth=100.0,
        numfloors=3.0,
        numbldgs=1,
        yearbuilt=1950,
        yearalter1=0,
        unitstotal=2,
        unitsres=2,
        assessland=assessland,
        assesstot=assesstot,
        builtfar=builtfar,
        residfar=2.43,
        commfar=0.0,
        facilfar=4.8,
        row_hash="HASH_ANALYTICS_TEST",
    )


@pytest.mark.asyncio
async def test_analytics_summary_endpoints(async_client: AsyncClient):
    from app.main import app
    db_factory = app.dependency_overrides[get_db]

    async for session in db_factory():
        p1 = _make_prop("1000010001", "MN", "05", 10000000.0, 3000000.0, 50000.0, 10.0)
        p2 = _make_prop("3000020002", "BK", "01", 1500000.0, 400000.0, 3000.0, 1.5)
        p3 = _make_prop("4000030003", "QN", "01", 800000.0, 200000.0, 2000.0, 1.0)
        session.add_all([p1, p2, p3])
        await session.commit()

    # 1. Full Summary
    resp_sum = await async_client.get("/api/v1/analytics/summary")
    assert resp_sum.status_code == 200
    data_sum = resp_sum.json()
    assert data_sum["total_citywide_properties"] == 3
    assert data_sum["total_citywide_assessed_value"] == 12300000.0
    assert len(data_sum["borough_breakdown"]) == 3
    assert len(data_sum["land_use_distribution"]) == 2

    # 2. Borough Stats
    resp_b = await async_client.get("/api/v1/analytics/borough-stats")
    assert resp_b.status_code == 200
    data_b = resp_b.json()
    assert len(data_b) == 3
    mn = next(b for b in data_b if b["borough"] == "MN")
    assert mn["borough_name"] == "Manhattan"
    assert mn["total_properties"] == 1
    assert mn["total_assessed_value"] == 10000000.0

    # 3. Land Use Breakdown
    resp_lu = await async_client.get("/api/v1/analytics/land-use")
    assert resp_lu.status_code == 200
    data_lu = resp_lu.json()
    assert len(data_lu) == 2
    lu_01 = next(item for item in data_lu if item["landuse_code"] == "01")
    assert lu_01["property_count"] == 2
    assert lu_01["landuse_name"] == "One & Two Family Buildings"

    # 4. FAR Density
    resp_far = await async_client.get("/api/v1/analytics/far-density")
    assert resp_far.status_code == 200
    data_far = resp_far.json()
    assert len(data_far) == 3
