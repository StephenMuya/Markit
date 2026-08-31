"""
Dead-Letter Queue (DLQ) Operational & Inspection Service.
"""

from __future__ import annotations

import logging
from math import ceil

from sqlalchemy import desc, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.pipeline_dlq import PipelineDLQ
from app.schemas.dlq import DLQRecordResponse, PaginatedDLQResponse

logger = logging.getLogger(__name__)


async def get_dlq_records(
    db: AsyncSession,
    pipeline_name: str | None = None,
    error_type: str | None = None,
    bbl: str | None = None,
    page: int = 1,
    page_size: int = 25,
) -> PaginatedDLQResponse:
    """
    Search and paginate quarantined DLQ pipeline error logs.
    """
    query = select(PipelineDLQ)

    if pipeline_name:
        query = query.where(PipelineDLQ.pipeline_name == pipeline_name)
    if error_type:
        query = query.where(PipelineDLQ.error_type == error_type)
    if bbl:
        query = query.where(PipelineDLQ.bbl == bbl.strip())

    count_query = select(func.count()).select_from(query.subquery())
    total_count = (await db.scalar(count_query)) or 0

    offset = (page - 1) * page_size
    paginated_query = query.order_by(desc(PipelineDLQ.created_at)).offset(offset).limit(page_size)

    result = await db.scalars(paginated_query)
    rows = result.all()

    items = [DLQRecordResponse.model_validate(row) for row in rows]
    total_pages = ceil(total_count / page_size) if total_count > 0 else 1

    return PaginatedDLQResponse(
        items=items,
        total=total_count,
        page=page,
        page_size=page_size,
        total_pages=total_pages,
    )


async def get_dlq_record_by_id(
    db: AsyncSession,
    dlq_id: int,
) -> DLQRecordResponse | None:
    """Fetch single quarantined record by its primary key ID."""
    record = await db.get(PipelineDLQ, dlq_id)
    if record is None:
        return None
    return DLQRecordResponse.model_validate(record)
