"""
Unit and integration tests for /api/v1/admin/dlq endpoints.
"""

import pytest
from httpx import AsyncClient

from app.database import get_db
from app.models.pipeline_dlq import PipelineDLQ


@pytest.mark.asyncio
async def test_dlq_endpoints(async_client: AsyncClient):
    from app.main import app
    db_factory = app.dependency_overrides[get_db]

    async for session in db_factory():
        rec1 = PipelineDLQ(
            pipeline_name="pluto_pipeline",
            bbl=None,
            error_type="INVALID_BBL",
            error_message="Missing tax lot BBL",
            error_fields=["bbl"],
            raw_payload={"address": "123 MAIN ST"},
        )
        rec2 = PipelineDLQ(
            pipeline_name="pluto_pipeline",
            bbl="1000010010",
            error_type="DOMAIN_INVARIANT_VIOLATION",
            error_message="YearBuilt 2999 exceeds historical bounds",
            error_fields=["yearbuilt"],
            raw_payload={"bbl": "1000010010", "yearbuilt": "2999"},
        )
        session.add_all([rec1, rec2])
        await session.commit()

    # 1. List all DLQ records
    resp = await async_client.get("/api/v1/admin/dlq")
    assert resp.status_code == 200
    data = resp.json()
    assert data["total"] == 2
    assert len(data["items"]) == 2

    # 2. Filter by error_type
    resp_filt = await async_client.get("/api/v1/admin/dlq?error_type=INVALID_BBL")
    assert resp_filt.status_code == 200
    data_filt = resp_filt.json()
    assert data_filt["total"] == 1
    assert data_filt["items"][0]["error_type"] == "INVALID_BBL"

    # 3. Get single DLQ record by ID
    rec_id = data["items"][0]["id"]
    resp_single = await async_client.get(f"/api/v1/admin/dlq/{rec_id}")
    assert resp_single.status_code == 200
    assert resp_single.json()["id"] == rec_id

    # 4. Get non-existent DLQ record -> 404
    resp_404 = await async_client.get("/api/v1/admin/dlq/99999")
    assert resp_404.status_code == 404
