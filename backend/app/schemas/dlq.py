"""
Pydantic V2 Schemas for Dead-Letter Queue (DLQ) Operational Endpoints.
"""

from __future__ import annotations

from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field


class DLQRecordResponse(BaseModel):
    """Quarantined pipeline record model."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    pipeline_name: str
    bbl: str | None
    error_type: str
    error_message: str
    error_fields: list[str] | None
    raw_payload: dict[str, Any] | None
    created_at: datetime


class PaginatedDLQResponse(BaseModel):
    """Paginated envelope for DLQ queries."""
    items: list[DLQRecordResponse]
    total: int
    page: int
    page_size: int
    total_pages: int
