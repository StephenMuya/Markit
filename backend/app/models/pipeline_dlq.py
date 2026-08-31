"""
Pipeline Dead-Letter Queue (DLQ) ORM model.

Quarantines unparseable, malformed, or invariant-violating records with full error traces
for auditing, inspection, and administrative re-drive capabilities.
"""

from datetime import datetime
from typing import Any

from sqlalchemy import DateTime, Integer, JSON, String, Text, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class PipelineDLQ(Base):
    __tablename__ = "pipeline_dlq"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    pipeline_name: Mapped[str] = mapped_column(
        String(64),
        nullable=False,
        default="pluto_pipeline",
        index=True,
        comment="Identifier of the originating ETL pipeline",
    )
    bbl: Mapped[str | None] = mapped_column(
        String(10),
        nullable=True,
        index=True,
        comment="Tax lot BBL if present in the raw record",
    )
    error_type: Mapped[str] = mapped_column(
        String(64),
        nullable=False,
        index=True,
        comment="Category of error (e.g. INVALID_BBL, SCHEMA_VALIDATION_ERROR, DOMAIN_INVARIANT_VIOLATION)",
    )
    error_message: Mapped[str] = mapped_column(
        Text,
        nullable=False,
        comment="Detailed validation or invariant violation message",
    )
    error_fields: Mapped[list[str] | None] = mapped_column(
        JSON,
        nullable=True,
        comment="List of specific column names that triggered the failure",
    )
    raw_payload: Mapped[dict[str, Any] | None] = mapped_column(
        JSON,
        nullable=True,
        comment="Original unparsed string dictionary as extracted from source",
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        comment="Timestamp when this quarantine record was created",
    )

    def __repr__(self) -> str:
        return f"<PipelineDLQ id={self.id} type={self.error_type} bbl={self.bbl}>"
