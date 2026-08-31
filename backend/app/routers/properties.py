"""
Properties API Router — Search, multi-criteria filtering, and BBL tax lot detail.
"""

from typing import Annotated

import redis.asyncio as aioredis
from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response, status
from sqlalchemy.ext.asyncio import AsyncSession


from app.database import get_db
from app.redis import get_redis
from app.schemas.property import (
    BatchPropertyRequest,
    BatchPropertyResponse,
    PaginatedPropertiesResponse,
    PropertyDetailResponse,
    PropertyFilterParams,
)
from app.services.property_service import (
    get_properties_batch,
    get_property_by_bbl,
    search_properties,
)


router = APIRouter(prefix="/v1/properties", tags=["Properties"])


def _optional_redis() -> aioredis.Redis | None:
    """Dependency that returns the Redis client or None if uninitialized."""
    try:
        return get_redis()
    except Exception:
        return None


@router.get(
    "/search",
    response_model=PaginatedPropertiesResponse,
    summary="Multi-criteria property search",
    description="Query NYC tax lots with categorical filters, numerical ranges, address substring search, and pagination.",
)
async def search_properties_endpoint(
    filters: Annotated[PropertyFilterParams, Depends()],
    db: AsyncSession = Depends(get_db),
) -> PaginatedPropertiesResponse:
    """Execute dynamic property search and return paginated summary records."""
    return await search_properties(db, filters)


@router.post(
    "/batch",
    response_model=BatchPropertyResponse,
    summary="Batch tax lot retrieval",
    description="Retrieve up to 100 property details in a single request using pipelined Redis MGET and vectorized DB queries.",
)
async def batch_property_endpoint(
    payload: BatchPropertyRequest,
    db: AsyncSession = Depends(get_db),
    redis_client: aioredis.Redis | None = Depends(_optional_redis),
) -> BatchPropertyResponse:
    """Execute high-speed pipelined batch lookup across Redis and PostgreSQL."""
    return await get_properties_batch(db, payload.bbls, redis_client=redis_client)


@router.get(
    "/{bbl}",
    response_model=PropertyDetailResponse,
    summary="Get property detail by BBL",
    description="Retrieve all 33+ MapPLUTO intelligence attributes with ETag and 304 conditional caching.",
    responses={
        200: {"description": "Tax lot intelligence record retrieved"},
        304: {"description": "Resource not modified since client cached revision (ETag match)"},
        404: {"description": "Property lot not found for given BBL"},
    },
)
async def get_property_detail_endpoint(
    bbl: str,
    request: Request,
    response: Response,
    db: AsyncSession = Depends(get_db),
    redis_client: aioredis.Redis | None = Depends(_optional_redis),
) -> PropertyDetailResponse | Response:
    """Fetch complete property details with sub-millisecond Redis caching & ETag validation."""
    cleaned_bbl = bbl.strip()
    if len(cleaned_bbl) != 10 or not cleaned_bbl.isdigit():
        raise HTTPException(
            status_code=422,
            detail=f"Invalid BBL format: '{bbl}'. Expected a 10-digit numeric string.",
        )

    prop = await get_property_by_bbl(db, cleaned_bbl, redis_client=redis_client)
    if prop is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Property with BBL '{cleaned_bbl}' not found.",
        )

    # ── ETag & Conditional 304 Caching ────────────────────────────────────────
    etag = f'"{prop.row_hash}"' if prop.row_hash else f'"{cleaned_bbl}"'
    if_none_match = request.headers.get("if-none-match")

    if if_none_match and (if_none_match == etag or if_none_match.strip('"') == (prop.row_hash or cleaned_bbl)):
        return Response(
            status_code=status.HTTP_304_NOT_MODIFIED,
            headers={
                "ETag": etag,
                "Cache-Control": "public, max-age=86400, stale-while-revalidate=3600",
            },
        )

    response.headers["ETag"] = etag
    response.headers["Cache-Control"] = "public, max-age=86400, stale-while-revalidate=3600"
    return prop


