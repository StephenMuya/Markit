"""
Property Data Service — High-speed querying, filtering, and Redis caching.
"""

from __future__ import annotations

import base64
import logging
from math import ceil
from typing import Any

import orjson
import redis.asyncio as aioredis
from sqlalchemy import Select, and_, asc, desc, func, or_, select, text
from sqlalchemy.ext.asyncio import AsyncSession


from app.models.property import Property
from app.schemas.property import (
    BatchPropertyResponse,
    PaginatedPropertiesResponse,
    PropertyDetailResponse,
    PropertyFilterParams,
    PropertySummaryResponse,
)


logger = logging.getLogger(__name__)

# Redis cache TTL for tax lot records: 24 hours (86,400 seconds)
_PROPERTY_CACHE_TTL_SECONDS = 86_400


from decimal import Decimal


def encode_cursor(sort_val: Any, bbl: str) -> str:
    """Encode sort value and BBL into an opaque URL-safe base64 cursor token."""
    clean_val = float(sort_val) if isinstance(sort_val, (Decimal, int, float)) else (str(sort_val) if sort_val is not None else None)
    raw = orjson.dumps({"v": clean_val, "b": bbl})
    return base64.urlsafe_b64encode(raw).decode("ascii")


def decode_cursor(cursor_str: str) -> tuple[Any, str] | None:
    """Decode an opaque URL-safe base64 cursor token into (sort_value, bbl)."""
    try:
        raw = base64.urlsafe_b64decode(cursor_str.encode("ascii"))
        payload = orjson.loads(raw)
        return payload.get("v"), str(payload.get("b", ""))
    except Exception:
        return None



def _build_filter_query(filters: PropertyFilterParams) -> Select:
    """Build a SQLAlchemy Select query applied with dynamic search predicates."""
    query = select(Property)

    # 1. Categorical & Geographic Predicates (triggers partition pruning if borough set)
    if filters.borough:
        query = query.where(Property.borough == filters.borough)
    if filters.zipcode:
        query = query.where(Property.zipcode == filters.zipcode)
    if filters.bldgclass:
        query = query.where(Property.bldgclass == filters.bldgclass)
    if filters.landuse:
        query = query.where(Property.landuse == filters.landuse)
    if filters.zonedist1:
        query = query.where(Property.zonedist1 == filters.zonedist1)

    # 2. Numerical Range Bounds
    if filters.yearbuilt_min is not None:
        query = query.where(Property.yearbuilt >= filters.yearbuilt_min)
    if filters.yearbuilt_max is not None:
        query = query.where(Property.yearbuilt <= filters.yearbuilt_max)
    if filters.bldgarea_min is not None:
        query = query.where(Property.bldgarea >= filters.bldgarea_min)
    if filters.bldgarea_max is not None:
        query = query.where(Property.bldgarea <= filters.bldgarea_max)
    if filters.assesstot_min is not None:
        query = query.where(Property.assesstot >= filters.assesstot_min)
    if filters.assesstot_max is not None:
        query = query.where(Property.assesstot <= filters.assesstot_max)

    # 3. Substring / Full-Text Search
    if filters.address:
        query = query.where(Property.address.ilike(f"%{filters.address}%"))
    if filters.ownername:
        query = query.where(Property.ownername.ilike(f"%{filters.ownername}%"))

    return query


def _is_unfiltered(filters: PropertyFilterParams) -> bool:
    """Return True if no search predicates or filters are applied."""
    return (
        filters.borough is None
        and filters.zipcode is None
        and filters.bldgclass is None
        and filters.landuse is None
        and filters.zonedist1 is None
        and filters.yearbuilt_min is None
        and filters.yearbuilt_max is None
        and filters.bldgarea_min is None
        and filters.bldgarea_max is None
        and filters.assesstot_min is None
        and filters.assesstot_max is None
        and not filters.address
        and not filters.ownername
    )


async def search_properties(

    db: AsyncSession,
    filters: PropertyFilterParams,
) -> PaginatedPropertiesResponse:
    """
    Search and paginate properties with multi-criteria filtering.
    Supports both O(1) Keyset cursor pagination and standard offset pagination.
    """
    base_query = _build_filter_query(filters)
    sort_column = getattr(Property, filters.sort_by, Property.bbl)
    order_func = desc if filters.sort_order == "desc" else asc

    # ── Keyset Cursor Pagination Path (O(1) Ultra-Fast) ──────────────────────
    if filters.cursor:
        decoded = decode_cursor(filters.cursor)
        if decoded:
            c_val, c_bbl = decoded
            if filters.sort_by == "bbl":
                if filters.sort_order == "desc":
                    base_query = base_query.where(Property.bbl < c_bbl)
                else:
                    base_query = base_query.where(Property.bbl > c_bbl)
            else:
                if filters.sort_order == "desc":
                    base_query = base_query.where(
                        or_(
                            sort_column < c_val,
                            and_(sort_column == c_val, Property.bbl > c_bbl),
                        )
                    )
                else:
                    base_query = base_query.where(
                        or_(
                            sort_column > c_val,
                            and_(sort_column == c_val, Property.bbl > c_bbl),
                        )
                    )

        # Fetch page_size + 1 to check if another page exists in O(1) time
        order_clauses = [order_func(sort_column)]
        if filters.sort_by != "bbl":
            order_clauses.append(asc(Property.bbl))

        cursor_query = base_query.order_by(*order_clauses).limit(filters.page_size + 1)
        result = await db.scalars(cursor_query)
        fetched_rows = list(result.all())

        has_next = len(fetched_rows) > filters.page_size
        paged_rows = fetched_rows[:filters.page_size] if has_next else fetched_rows

        items = [PropertySummaryResponse.model_validate(row) for row in paged_rows]
        next_cursor = None
        if has_next and paged_rows:
            last = paged_rows[-1]
            last_sort_val = getattr(last, filters.sort_by)
            next_cursor = encode_cursor(last_sort_val, last.bbl)

        return PaginatedPropertiesResponse(
            items=items,
            total=None,
            page=None,
            page_size=filters.page_size,
            total_pages=None,
            next_cursor=next_cursor,
            has_next=has_next,
        )

    # ── Offset Pagination Path (Traditional Page Jumps) ──────────────────────
    if _is_unfiltered(filters):

        try:
            # Fast instant estimate from PostgreSQL pg_class (0.05ms)
            pg_rel = await db.scalar(text("SELECT reltuples::bigint FROM pg_class WHERE relname = 'properties'"))
            if pg_rel is not None and pg_rel > 0:
                total_count = int(pg_rel)
            else:
                total_count = (await db.scalar(select(func.count(Property.bbl)))) or 0
        except Exception:
            total_count = (await db.scalar(select(func.count(Property.bbl)))) or 0
    else:
        count_query = select(func.count()).select_from(base_query.subquery())
        total_count = (await db.scalar(count_query)) or 0


    order_clauses = [order_func(sort_column)]
    if filters.sort_by != "bbl":
        order_clauses.append(asc(Property.bbl))

    offset = (filters.page - 1) * filters.page_size
    paginated_query = base_query.order_by(*order_clauses).offset(offset).limit(filters.page_size + 1)

    result = await db.scalars(paginated_query)
    fetched_rows = list(result.all())

    has_next = len(fetched_rows) > filters.page_size
    paged_rows = fetched_rows[:filters.page_size] if has_next else fetched_rows

    items = [PropertySummaryResponse.model_validate(row) for row in paged_rows]
    total_pages = ceil(total_count / filters.page_size) if total_count > 0 else 1

    next_cursor = None
    if has_next and paged_rows:
        last = paged_rows[-1]
        last_sort_val = getattr(last, filters.sort_by)
        next_cursor = encode_cursor(last_sort_val, last.bbl)

    return PaginatedPropertiesResponse(
        items=items,
        total=total_count,
        page=filters.page,
        page_size=filters.page_size,
        total_pages=total_pages,
        next_cursor=next_cursor,
        has_next=has_next,
    )



async def get_property_by_bbl(
    db: AsyncSession,
    bbl: str,
    redis_client: aioredis.Redis | None = None,
) -> PropertyDetailResponse | None:
    """
    Fetch complete 33-attribute property intelligence record by 10-digit BBL.
    Utilizes Redis cache-aside with 24h TTL.
    """
    cleaned_bbl = bbl.strip()
    cache_key = f"property:{cleaned_bbl}"

    # 1. Attempt Redis Cache Read
    if redis_client is not None:
        try:
            cached_json = await redis_client.get(cache_key)
            if cached_json:
                data = orjson.loads(cached_json)
                return PropertyDetailResponse.model_validate(data)
        except Exception as exc:
            logger.warning("Redis cache read failed for BBL %s: %s", cleaned_bbl, exc)

    # 2. Database Lookup
    query = select(Property).where(Property.bbl == cleaned_bbl)
    result = await db.scalars(query)
    prop = result.first()

    if prop is None:
        return None

    response = PropertyDetailResponse.model_validate(prop)

    # 3. Populate Redis Cache
    if redis_client is not None:
        try:
            payload_str = orjson.dumps(response.model_dump(mode="json")).decode("utf-8")
            await redis_client.set(
                cache_key,
                payload_str,
                ex=_PROPERTY_CACHE_TTL_SECONDS,
            )
        except Exception as exc:
            logger.warning("Redis cache write failed for BBL %s: %s", cleaned_bbl, exc)

    return response



async def get_properties_batch(
    db: AsyncSession,
    bbls: list[str],
    redis_client: aioredis.Redis | None = None,
) -> BatchPropertyResponse:
    """
    High-performance batch retrieval of up to 100 properties.
    Executes a single pipelined Redis MGET, queries remaining misses from PostgreSQL in one query,
    and populates the cache for misses.
    """
    seen: set[str] = set()
    unique_bbls: list[str] = []
    for b in bbls:
        cleaned = b.strip()
        if cleaned and cleaned not in seen and len(cleaned) == 10 and cleaned.isdigit():
            seen.add(cleaned)
            unique_bbls.append(cleaned)

    if not unique_bbls:
        return BatchPropertyResponse(
            items=[],
            total_requested=0,
            total_found=0,
            cache_hits=0,
            cache_misses=0,
        )

    resolved: dict[str, PropertyDetailResponse] = {}
    missing_bbls: list[str] = []
    cache_hits = 0

    # 1. Redis Pipelined MGET
    if redis_client is not None:
        try:
            keys = [f"property:{bbl}" for bbl in unique_bbls]
            cached_values = await redis_client.mget(keys)
            for bbl, raw_json in zip(unique_bbls, cached_values):
                if raw_json:
                    data = orjson.loads(raw_json)
                    resolved[bbl] = PropertyDetailResponse.model_validate(data)
                    cache_hits += 1
                else:
                    missing_bbls.append(bbl)
        except Exception as exc:
            logger.warning("Redis batch MGET failed: %s", exc)
            missing_bbls = list(unique_bbls)
    else:
        missing_bbls = list(unique_bbls)

    # 2. Single Vectorized PostgreSQL Lookup for Misses
    cache_misses = len(missing_bbls)
    if missing_bbls:
        query = select(Property).where(Property.bbl.in_(missing_bbls))
        result = await db.scalars(query)
        db_props = result.all()

        to_cache: dict[str, str] = {}
        for prop in db_props:
            detail = PropertyDetailResponse.model_validate(prop)
            resolved[prop.bbl] = detail
            to_cache[f"property:{prop.bbl}"] = orjson.dumps(detail.model_dump(mode="json")).decode("utf-8")

        # 3. Populate Redis Cache for Misses
        if redis_client is not None and to_cache:
            try:
                for key, val_str in to_cache.items():
                    await redis_client.set(key, val_str, ex=_PROPERTY_CACHE_TTL_SECONDS)
            except Exception as exc:
                logger.warning("Redis batch set failed: %s", exc)

    items = [resolved[bbl] for bbl in unique_bbls if bbl in resolved]

    return BatchPropertyResponse(
        items=items,
        total_requested=len(unique_bbls),
        total_found=len(items),
        cache_hits=cache_hits,
        cache_misses=cache_misses,
    )

