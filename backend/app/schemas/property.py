"""
Pydantic V2 Schemas for Property Search, Filtering, and Detail endpoints.
"""

from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


# ── Search & Filter Parameter Schema ──────────────────────────────────────────

class PropertyFilterParams(BaseModel):
    """Query parameter container for multi-criteria property search."""
    model_config = ConfigDict(extra="forbid")

    # Categorical & Geographic Filters
    borough: Literal["MN", "BK", "QN", "BX", "SI"] | None = Field(
        default=None,
        description="2-letter borough code: MN (Manhattan), BK (Brooklyn), QN (Queens), BX (Bronx), SI (Staten Island)",
    )
    zipcode: str | None = Field(default=None, max_length=10, description="5-digit NYC postal code")
    bldgclass: str | None = Field(default=None, max_length=10, description="NYC Building Classification code (e.g. A1, O4, C0)")
    landuse: str | None = Field(default=None, max_length=5, description="Land Use category code (01 through 11)")
    zonedist1: str | None = Field(default=None, max_length=50, description="Primary zoning district code (e.g. R6, C4-2, M1-1)")

    # Numerical Range Bounds
    yearbuilt_min: int | None = Field(default=None, ge=1600, description="Minimum construction year")
    yearbuilt_max: int | None = Field(default=None, le=2100, description="Maximum construction year")
    bldgarea_min: float | None = Field(default=None, ge=0, description="Minimum building gross square footage")
    bldgarea_max: float | None = Field(default=None, ge=0, description="Maximum building gross square footage")
    assesstot_min: float | None = Field(default=None, ge=0, description="Minimum total assessed valuation ($)")
    assesstot_max: float | None = Field(default=None, ge=0, description="Maximum total assessed valuation ($)")

    # Substring & Name Search
    address: str | None = Field(default=None, max_length=255, description="Address search substring (case-insensitive)")
    ownername: str | None = Field(default=None, max_length=255, description="Owner name search substring (case-insensitive)")

    # Sorting & Pagination
    sort_by: Literal["assesstot", "bldgarea", "yearbuilt", "bbl", "address"] = Field(
        default="bbl",
        description="Attribute column to sort by",
    )
    sort_order: Literal["asc", "desc"] = Field(
        default="asc",
        description="Sort direction",
    )
    page: int = Field(default=1, ge=1, description="Page number (1-indexed, for offset pagination)")
    page_size: int = Field(default=25, ge=1, le=100, description="Number of records per page (max 100)")
    cursor: str | None = Field(default=None, description="Opaque Base64 cursor for O(1) keyset pagination across massive datasets")


# ── Response Data Schemas ──────────────────────────────────────────────────────

class PropertySummaryResponse(BaseModel):
    """Lightweight representation for search result listings and map pins."""
    model_config = ConfigDict(from_attributes=True)

    bbl: str = Field(description="10-digit Borough-Block-Lot unique identifier")
    address: str | None = Field(default=None, description="Primary street address")
    borough: str | None = Field(default=None, description="Borough code (MN, BK, QN, BX, SI)")
    zipcode: str | None = Field(default=None, description="Postal zipcode")
    bldgclass: str | None = Field(default=None, description="Building classification code")
    landuse: str | None = Field(default=None, description="Land use category code")
    bldgarea: float = Field(description="Gross building area in sqft")
    numfloors: float = Field(description="Number of floors")
    yearbuilt: int = Field(description="Year built")
    assesstot: float = Field(description="Total assessed market valuation ($)")
    builtfar: float = Field(description="Built Floor Area Ratio")


class PropertyDetailResponse(PropertySummaryResponse):
    """Full 33-attribute tax lot intelligence model for single property deep-dives."""
    ownername: str | None = None
    zonedist1: str | None = None
    spdist1: str | None = None
    landmark: str | None = None
    comarea: float = 0.0
    resarea: float = 0.0
    officearea: float = 0.0
    retailarea: float = 0.0
    factryarea: float = 0.0
    lotarea: float = 0.0
    bldgfront: float = 0.0
    bldgdepth: float = 0.0
    lotfront: float = 0.0
    lotdepth: float = 0.0
    numbldgs: int = 0
    yearalter1: int = 0
    unitstotal: int = 0
    unitsres: int = 0
    assessland: float = 0.0
    residfar: float = 0.0
    commfar: float = 0.0
    facilfar: float = 0.0
    row_hash: str | None = None
    ingested_at: datetime


class PaginatedPropertiesResponse(BaseModel):
    """Paginated envelope for property search results supporting both O(1) Keyset Cursors and Offset navigation."""
    items: list[PropertySummaryResponse]
    total: int | None = Field(default=None, description="Total matching records (populated on offset queries or exact counts)")
    page: int | None = Field(default=None, description="Current page number if offset pagination is used")
    page_size: int = Field(description="Records per page")
    total_pages: int | None = Field(default=None, description="Total number of available pages (for offset pagination)")
    next_cursor: str | None = Field(default=None, description="Opaque cursor token for O(1) fetch of the next page")
    has_next: bool = Field(default=False, description="Whether more records exist after this page")


class BatchPropertyRequest(BaseModel):
    """Request payload for bulk tax lot retrieval."""
    bbls: list[str] = Field(
        min_length=1,
        max_length=100,
        description="List of 10-digit tax lot BBL identifiers (max 100 per request)",
    )


class BatchPropertyResponse(BaseModel):
    """Batch property response envelope with cache hit/miss observability."""
    items: list[PropertyDetailResponse] = Field(description="List of resolved property detail records")
    total_requested: int = Field(description="Total number of distinct BBLs requested")
    total_found: int = Field(description="Number of properties found and returned")
    cache_hits: int = Field(description="Number of records retrieved from Redis in sub-millisecond time")
    cache_misses: int = Field(description="Number of records fetched from PostgreSQL")


