"""
Real Estate Analytics & Municipal Valuation Aggregation Service.
"""

from __future__ import annotations

import logging
from typing import Any

import orjson


import redis.asyncio as aioredis
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.property import Property
from app.schemas.analytics import (
    AnalyticsSummaryResponse,
    BoroughValuationSummary,
    FARDensityItem,
    LandUseDistributionItem,
)

logger = logging.getLogger(__name__)

_ANALYTICS_CACHE_TTL = 3600  # 1 hour

_BOROUGH_NAMES: dict[str, str] = {
    "MN": "Manhattan",
    "BK": "Brooklyn",
    "QN": "Queens",
    "BX": "Bronx",
    "SI": "Staten Island",
}

_LAND_USE_NAMES: dict[str, str] = {
    "01": "One & Two Family Buildings",
    "02": "Multi-Family Walk-Up Buildings",
    "03": "Multi-Family Elevator Buildings",
    "04": "Mixed Commercial / Residential",
    "05": "Commercial & Office Buildings",
    "06": "Industrial & Manufacturing",
    "07": "Transportation & Utility",
    "08": "Public Facilities & Institutions",
    "09": "Open Space & Outdoor Recreation",
    "10": "Parking Facilities",
    "11": "Vacant Land",
}


async def get_analytics_summary(
    db: AsyncSession,
    redis_client: aioredis.Redis | None = None,
) -> AnalyticsSummaryResponse:
    """
    Compute comprehensive citywide real estate and zoning analytics.
    Results are cached in Redis with a 1-hour TTL.
    """
    cache_key = "analytics:summary"

    # 1. Check Redis Cache
    if redis_client is not None:
        try:
            cached_json = await redis_client.get(cache_key)
            if cached_json:
                data = orjson.loads(cached_json)
                return AnalyticsSummaryResponse.model_validate(data)
        except Exception as exc:
            logger.warning("Redis cache read failed for analytics summary: %s", exc)


    # 2. Citywide Overview Query
    citywide_query = select(
        func.count(Property.bbl).label("total_props"),
        func.coalesce(func.sum(Property.assesstot), 0).label("total_assesstot"),
        func.coalesce(func.sum(Property.bldgarea), 0).label("total_bldgarea"),
    )
    cw_result = await db.execute(citywide_query)
    cw_row = cw_result.one()
    total_citywide_props = int(cw_row.total_props or 0)
    total_citywide_assessed = float(cw_row.total_assesstot or 0.0)
    total_citywide_area = float(cw_row.total_bldgarea or 0.0)

    # 3. Borough Breakdown Aggregations
    borough_query = (
        select(
            Property.borough,
            func.count(Property.bbl).label("prop_count"),
            func.coalesce(func.sum(Property.assesstot), 0).label("sum_assesstot"),
            func.coalesce(func.sum(Property.assessland), 0).label("sum_assessland"),
            func.coalesce(func.avg(Property.assesstot), 0).label("avg_assesstot"),
            func.coalesce(func.avg(Property.builtfar), 0).label("avg_builtfar"),
            func.coalesce(func.avg(Property.residfar), 0).label("avg_residfar"),
            func.coalesce(func.avg(Property.commfar), 0).label("avg_commfar"),
        )
        .where(Property.borough.is_not(None))
        .group_by(Property.borough)
        .order_by(Property.borough)
    )
    b_result = await db.execute(borough_query)
    b_rows = b_result.all()

    borough_summaries: list[BoroughValuationSummary] = []
    far_densities: list[FARDensityItem] = []

    for row in b_rows:
        b_code = row.borough or "UNKNOWN"
        b_name = _BOROUGH_NAMES.get(b_code, b_code)
        count = int(row.prop_count or 0)
        sum_assessed = float(row.sum_assesstot or 0.0)
        sum_land = float(row.sum_assessland or 0.0)
        avg_assessed = float(row.avg_assesstot or 0.0)
        avg_built = float(row.avg_builtfar or 0.0)
        avg_resid = float(row.avg_residfar or 0.0)
        avg_comm = float(row.avg_commfar or 0.0)

        borough_summaries.append(
            BoroughValuationSummary(
                borough=b_code,
                borough_name=b_name,
                total_properties=count,
                total_assessed_value=sum_assessed,
                total_land_value=sum_land,
                avg_assessed_value=round(avg_assessed, 2),
                avg_built_far=round(avg_built, 3),
            )
        )

        far_densities.append(
            FARDensityItem(
                borough=b_code,
                borough_name=b_name,
                avg_built_far=round(avg_built, 3),
                avg_resid_far=round(avg_resid, 3),
                avg_comm_far=round(avg_comm, 3),
            )
        )

    # 4. Land Use Category Breakdown Aggregations
    lu_query = (
        select(
            Property.landuse,
            func.count(Property.bbl).label("prop_count"),
            func.coalesce(func.sum(Property.bldgarea), 0).label("sum_bldgarea"),
        )
        .where(Property.landuse.is_not(None))
        .group_by(Property.landuse)
        .order_by(Property.landuse)
    )
    lu_result = await db.execute(lu_query)
    lu_rows = lu_result.all()

    land_use_items: list[LandUseDistributionItem] = []
    for row in lu_rows:
        lu_code = row.landuse or "00"
        lu_name = _LAND_USE_NAMES.get(lu_code, f"Land Use Category {lu_code}")
        count = int(row.prop_count or 0)
        area = float(row.sum_bldgarea or 0.0)
        pct = round((count / total_citywide_props * 100), 2) if total_citywide_props > 0 else 0.0

        land_use_items.append(
            LandUseDistributionItem(
                landuse_code=lu_code,
                landuse_name=lu_name,
                property_count=count,
                total_building_area=round(area, 2),
                percentage_of_total=pct,
            )
        )

    response = AnalyticsSummaryResponse(
        total_citywide_properties=total_citywide_props,
        total_citywide_assessed_value=total_citywide_assessed,
        total_citywide_building_area=total_citywide_area,
        borough_breakdown=borough_summaries,
        land_use_distribution=land_use_items,
        far_density=far_densities,
    )

    # 5. Populate Redis Cache
    if redis_client is not None:
        try:
            payload_str = orjson.dumps(response.model_dump(mode="json")).decode("utf-8")
            await redis_client.set(
                cache_key,
                payload_str,
                ex=_ANALYTICS_CACHE_TTL,
            )
        except Exception as exc:
            logger.warning("Redis cache write failed for analytics summary: %s", exc)

    return response

