"""
Property ORM model.

Maps the MapPLUTO dataset to the `properties` table in PostgreSQL.
Each row represents one NYC tax lot (identified by its BBL).

Column groups
─────────────
1. Identification & Location   — bbl, address, borough, zipcode, ownername
2. Classification & Zoning     — bldgclass, landuse, zonedist1, spdist1, landmark
3. Building & Lot Dimensions   — bldgarea, comarea, resarea, officearea, retailarea,
                                  factryarea, lotarea, bldgfront, bldgdepth,
                                  lotfront, lotdepth
4. Characteristics & History   — numfloors, numbldgs, yearbuilt, yearalter1,
                                  unitstotal, unitsres
5. Financials & Air Rights     — assessland, assesstot, builtfar, residfar,
                                  commfar, facilfar
6. Audit                       — ingested_at (pipeline run timestamp)
"""

from datetime import datetime

from sqlalchemy import DateTime, Integer, Numeric, String, func
from sqlalchemy.orm import Mapped, mapped_column

from app.database import Base


class Property(Base):
    __tablename__ = "properties"

    # ── 1. Identification & Location ─────────────────────────────────────────
    bbl: Mapped[str] = mapped_column(
        String(10),
        primary_key=True,
        comment="Borough-Block-Lot: 10-digit zero-padded unique lot identifier",
    )
    address: Mapped[str | None] = mapped_column(String(255), nullable=True)
    borough: Mapped[str | None] = mapped_column(
        String(5),
        nullable=True,
        comment="2-letter borough code: MN BK QN BX SI",
    )
    zipcode: Mapped[str | None] = mapped_column(String(10), nullable=True)
    ownername: Mapped[str | None] = mapped_column(String(255), nullable=True)

    # ── 2. Classification & Zoning ───────────────────────────────────────────
    bldgclass: Mapped[str | None] = mapped_column(String(10), nullable=True)
    landuse: Mapped[str | None] = mapped_column(
        String(5),
        nullable=True,
        comment="Land use category code (1-11)",
    )
    zonedist1: Mapped[str | None] = mapped_column(String(50), nullable=True)
    spdist1: Mapped[str | None] = mapped_column(String(50), nullable=True)
    landmark: Mapped[str | None] = mapped_column(String(500), nullable=True)

    # ── 3. Building & Lot Dimensions ─────────────────────────────────────────
    bldgarea: Mapped[float] = mapped_column(Numeric(12, 2), default=0, server_default="0")
    comarea: Mapped[float] = mapped_column(Numeric(12, 2), default=0, server_default="0")
    resarea: Mapped[float] = mapped_column(Numeric(12, 2), default=0, server_default="0")
    officearea: Mapped[float] = mapped_column(Numeric(12, 2), default=0, server_default="0")
    retailarea: Mapped[float] = mapped_column(Numeric(12, 2), default=0, server_default="0")
    factryarea: Mapped[float] = mapped_column(Numeric(12, 2), default=0, server_default="0")
    lotarea: Mapped[float] = mapped_column(Numeric(12, 2), default=0, server_default="0")
    bldgfront: Mapped[float] = mapped_column(Numeric(10, 4), default=0, server_default="0")
    bldgdepth: Mapped[float] = mapped_column(Numeric(10, 4), default=0, server_default="0")
    lotfront: Mapped[float] = mapped_column(Numeric(10, 4), default=0, server_default="0")
    lotdepth: Mapped[float] = mapped_column(Numeric(10, 4), default=0, server_default="0")

    # ── 4. Characteristics & History ─────────────────────────────────────────
    numfloors: Mapped[float] = mapped_column(Numeric(6, 2), default=0, server_default="0")
    numbldgs: Mapped[int] = mapped_column(Integer, default=0, server_default="0")
    yearbuilt: Mapped[int] = mapped_column(Integer, default=0, server_default="0")
    yearalter1: Mapped[int] = mapped_column(Integer, default=0, server_default="0")
    unitstotal: Mapped[int] = mapped_column(Integer, default=0, server_default="0")
    unitsres: Mapped[int] = mapped_column(Integer, default=0, server_default="0")

    # ── 5. Financials & Air Rights ───────────────────────────────────────────
    assessland: Mapped[float] = mapped_column(Numeric(14, 2), default=0, server_default="0")
    assesstot: Mapped[float] = mapped_column(Numeric(14, 2), default=0, server_default="0")
    builtfar: Mapped[float] = mapped_column(Numeric(10, 5), default=0, server_default="0")
    residfar: Mapped[float] = mapped_column(Numeric(10, 5), default=0, server_default="0")
    commfar: Mapped[float] = mapped_column(Numeric(10, 5), default=0, server_default="0")
    facilfar: Mapped[float] = mapped_column(Numeric(10, 5), default=0, server_default="0")

    # ── 6. Audit & Change Tracking ───────────────────────────────────────────
    row_hash: Mapped[str | None] = mapped_column(
        String(64),
        nullable=True,
        index=True,
        comment="Deterministic BLAKE2b hash of non-key attributes for zero-write dirty checking",
    )
    ingested_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        comment="Timestamp when this record was written by the pipeline",
    )

    def __repr__(self) -> str:
        return f"<Property bbl={self.bbl} address={self.address!r}>"

