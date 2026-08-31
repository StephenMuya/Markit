"""
Analytics API Router — Municipal valuation, land use, and zoning metrics.
"""

import redis.asyncio as aioredis
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.redis import get_redis
from app.schemas.analytics import (
    AnalyticsSummaryResponse,
    BoroughValuationSummary,
    FARDensityItem,
    LandUseDistributionItem,
)
from app.services.analytics_service import get_analytics_summary

router = APIRouter(prefix="/v1/analytics", tags=["Analytics"])


def _optional_redis() -> aioredis.Redis | None:
    """Dependency that returns the Redis client or None if uninitialized."""
    try:
        return get_redis()
    except Exception:
        return None


@router.get(
    "/summary",
    response_model=AnalyticsSummaryResponse,
    summary="Citywide real estate & zoning intelligence summary",
    description="Retrieve comprehensive aggregate valuation metrics, borough breakdowns, land use distribution, and FAR densities.",
)
async def get_analytics_summary_endpoint(
    db: AsyncSession = Depends(get_db),
    redis_client: aioredis.Redis | None = Depends(_optional_redis),
) -> AnalyticsSummaryResponse:
    """Return top-level citywide property analytics with 1-hour Redis caching."""
    return await get_analytics_summary(db, redis_client=redis_client)


@router.get(
    "/borough-stats",
    response_model=list[BoroughValuationSummary],
    summary="Borough-level valuation aggregations",
    description="Retrieve total tax lot counts, assessed market valuation, land values, and averages for each NYC borough.",
)
async def get_borough_stats_endpoint(
    db: AsyncSession = Depends(get_db),
    redis_client: aioredis.Redis | None = Depends(_optional_redis),
) -> list[BoroughValuationSummary]:
    """Return borough-level valuation summary array."""
    summary = await get_analytics_summary(db, redis_client=redis_client)
    return summary.borough_breakdown


@router.get(
    "/land-use",
    response_model=list[LandUseDistributionItem],
    summary="DCP Land use category breakdown",
    description="Retrieve distribution counts and percentages across all 11 NYC Department of City Planning land use classifications.",
)
async def get_land_use_endpoint(
    db: AsyncSession = Depends(get_db),
    redis_client: aioredis.Redis | None = Depends(_optional_redis),
) -> list[LandUseDistributionItem]:
    """Return land use category distribution array."""
    summary = await get_analytics_summary(db, redis_client=redis_client)
    return summary.land_use_distribution


@router.get(
    "/far-density",
    response_model=list[FARDensityItem],
    summary="Floor Area Ratio (FAR) utilization per borough",
    description="Retrieve average built FAR vs allowable residential and commercial zoning maximums.",
)
async def get_far_density_endpoint(
    db: AsyncSession = Depends(get_db),
    redis_client: aioredis.Redis | None = Depends(_optional_redis),
) -> list[FARDensityItem]:
    """Return borough FAR density comparisons."""
    summary = await get_analytics_summary(db, redis_client=redis_client)
    return summary.far_density
