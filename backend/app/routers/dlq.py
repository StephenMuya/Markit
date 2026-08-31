"""
Dead-Letter Queue (DLQ) Operational API Router.
"""

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.schemas.dlq import DLQRecordResponse, PaginatedDLQResponse
from app.services.dlq_service import get_dlq_record_by_id, get_dlq_records

router = APIRouter(prefix="/v1/admin/dlq", tags=["Admin / Dead-Letter Queue"])


@router.get(
    "",
    response_model=PaginatedDLQResponse,
    summary="Query quarantined DLQ pipeline records",
    description="List and filter malformed, invalid, or invariant-violating records quarantined during ETL ingestion.",
)
async def list_dlq_records_endpoint(
    pipeline_name: str | None = Query(default=None, description="Filter by originating pipeline"),
    error_type: str | None = Query(default=None, description="Filter by error category (e.g. INVALID_BBL, DOMAIN_INVARIANT_VIOLATION)"),
    bbl: str | None = Query(default=None, description="Filter by tax lot BBL"),
    page: int = Query(default=1, ge=1, description="Page number (1-indexed)"),
    page_size: int = Query(default=25, ge=1, le=100, description="Records per page"),
    db: AsyncSession = Depends(get_db),
) -> PaginatedDLQResponse:
    """Return paginated list of quarantined DLQ records."""
    return await get_dlq_records(
        db,
        pipeline_name=pipeline_name,
        error_type=error_type,
        bbl=bbl,
        page=page,
        page_size=page_size,
    )


@router.get(
    "/{dlq_id}",
    response_model=DLQRecordResponse,
    summary="Get single DLQ record details",
    description="Retrieve the complete error trace, field context, and raw JSON payload for a quarantined record.",
    responses={
        200: {"description": "DLQ record retrieved"},
        404: {"description": "DLQ record with specified ID not found"},
    },
)
async def get_dlq_record_endpoint(
    dlq_id: int,
    db: AsyncSession = Depends(get_db),
) -> DLQRecordResponse:
    """Fetch single quarantined record by its primary key ID."""
    record = await get_dlq_record_by_id(db, dlq_id)
    if record is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"DLQ record with ID {dlq_id} not found.",
        )
    return record
