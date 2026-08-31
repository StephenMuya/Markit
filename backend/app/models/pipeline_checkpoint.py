"""
Pipeline Checkpoint ORM model.

Tracks chunk-level execution progress, offsets, and row counts in PostgreSQL
to support fault-tolerant stream resumption without starting from row 0.
"""

from datetime import datetime

from sqlalchemy import BigInteger, DateTime, Integer, String, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class PipelineCheckpoint(Base):
    __tablename__ = "pipeline_checkpoints"
    __table_args__ = (
        UniqueConstraint("pipeline_name", "dataset_identifier", name="uq_pipeline_dataset"),
    )

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    pipeline_name: Mapped[str] = mapped_column(
        String(64),
        nullable=False,
        index=True,
        comment="Identifier of the ETL pipeline",
    )
    dataset_identifier: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
        comment="Source URI, filename, or release tag",
    )
    chunk_index: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        comment="Latest fully committed chunk index",
    )
    rows_processed: Mapped[int] = mapped_column(
        BigInteger,
        nullable=False,
        default=0,
        comment="Cumulative row count processed",
    )
    status: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        default="COMMITTED",
        comment="Checkpoint status: IN_PROGRESS, COMMITTED, FAILED",
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        onupdate=func.now(),
        comment="Timestamp when this checkpoint was updated",
    )

    def __repr__(self) -> str:
        return f"<PipelineCheckpoint pipeline={self.pipeline_name} chunk={self.chunk_index} rows={self.rows_processed}>"
