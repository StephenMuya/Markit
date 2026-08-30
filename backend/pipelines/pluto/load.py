"""
PLUTO pipeline - Loading module.

Accepts validated, typed records from the transformer and bulk-upserts
them into the PostgreSQL `properties` table.

Public API
----------
    load_pluto_chunk(session, clean_records)  ->  LoadResult

Design decisions
----------------
* Native PostgreSQL ON CONFLICT (bbl) DO UPDATE for full idempotency.
* Commits every `batch_size` rows (default 900) so a mid-run crash
  never discards more than one batch of work.
* Counts inserted vs updated rows via PostgreSQL xmax system column.
* _sqlite_compat=True swaps in session.get() + setattr() for tests
  that use an in-memory SQLite engine.
"""

import logging
from dataclasses import dataclass

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.property import Property

logger = logging.getLogger(__name__)

# All 33 data columns (excludes the audit ingested_at which has a server default)
_ALL_COLUMNS: list[str] = [
    "bbl", "address", "borough", "zipcode", "ownername",
    "bldgclass", "landuse", "zonedist1", "spdist1", "landmark",
    "bldgarea", "comarea", "resarea", "officearea", "retailarea", "factryarea",
    "lotarea", "bldgfront", "bldgdepth", "lotfront", "lotdepth",
    "numfloors", "numbldgs", "yearbuilt", "yearalter1", "unitstotal", "unitsres",
    "assessland", "assesstot", "builtfar", "residfar", "commfar", "facilfar",
]

# All columns that should be refreshed on conflict (every column except the PK)
_UPDATE_COLUMNS: list[str] = [c for c in _ALL_COLUMNS if c != "bbl"]

# asyncpg hard-caps parameterised queries at 32,767 arguments.
# With 33 columns per row the maximum safe batch is floor(32767 / 33) = 992 rows.
_MAX_BATCH_SIZE: int = 32_767 // len(_ALL_COLUMNS)  # 992


# -- Result type --------------------------------------------------------------

@dataclass
class LoadResult:
    """
    Returned by load_pluto_chunk.

    Attributes
    ----------
    inserted     : Rows written for the first time (new BBLs).
    updated      : Rows that already existed and were refreshed.
    error_count  : Batches that failed and were rolled back.
    """
    inserted: int = 0
    updated: int = 0
    error_count: int = 0

    @property
    def total(self) -> int:
        """Total rows successfully written (inserted + updated)."""
        return self.inserted + self.updated


# -- Private helpers ----------------------------------------------------------

async def _upsert_postgresql(
    session: AsyncSession,
    batch: list[dict],
    result: LoadResult,
) -> None:
    """
    Bulk upsert via PostgreSQL-native INSERT ... ON CONFLICT DO UPDATE.
    Uses RETURNING xmax to distinguish new inserts from updates:
      - xmax == 0  ->  row was freshly inserted
      - xmax != 0  ->  row already existed and was updated in place
    """
    from sqlalchemy import literal_column
    from sqlalchemy.dialects.postgresql import insert as pg_insert

    stmt = pg_insert(Property).values(batch)
    stmt = stmt.on_conflict_do_update(
        index_elements=["bbl"],
        set_={col: getattr(stmt.excluded, col) for col in _UPDATE_COLUMNS},
    )
    # xmax trick: 0 = freshly inserted, non-zero = updated in place
    stmt = stmt.returning(literal_column("(xmax = 0)").label("is_insert"))

    cursor = await session.execute(stmt)
    for row in cursor:
        if row[0]:
            result.inserted += 1
        else:
            result.updated += 1


async def _upsert_sqlite(
    session: AsyncSession,
    batch: list[dict],
    result: LoadResult,
) -> None:
    """
    SQLite-compatible upsert using session.get() + setattr().
    Used exclusively in tests where an in-memory SQLite engine is active.
    ON CONFLICT DO UPDATE is not supported by SQLite.
    """
    for record in batch:
        bbl = record["bbl"]
        existing = await session.get(Property, bbl)
        if existing is None:
            session.add(Property(**record))
            result.inserted += 1
        else:
            for col, val in record.items():
                if col != "bbl":
                    setattr(existing, col, val)
            result.updated += 1


# -- Public function ----------------------------------------------------------

async def load_pluto_chunk(
    session: AsyncSession,
    clean_records: list[dict],
    batch_size: int = 900,
    *,
    _sqlite_compat: bool = False,
) -> LoadResult:
    """
    Write one chunk of clean records to the properties table.

    Records are committed in batches of `batch_size` rows. A failure in
    one batch is logged and counted as errors; all other batches continue.

    Args:
        session        : Active async SQLAlchemy session.
        clean_records  : List of typed dicts from TransformationResult.
        batch_size     : Rows per commit (default 900).
        _sqlite_compat : Set True in tests to bypass PG-specific SQL.

    Returns:
        LoadResult with inserted, updated, and error_count totals.
    """
    result = LoadResult()

    if not clean_records:
        return result

    # Silently cap at asyncpg's 32,767-argument limit (33 cols × 992 rows = 32,736)
    if batch_size > _MAX_BATCH_SIZE:
        logger.warning(
            "batch_size=%d exceeds asyncpg limit; capped at %d rows",
            batch_size,
            _MAX_BATCH_SIZE,
        )
        batch_size = _MAX_BATCH_SIZE

    total_batches = (len(clean_records) + batch_size - 1) // batch_size

    for batch_index, batch_start in enumerate(range(0, len(clean_records), batch_size), start=1):
        batch = clean_records[batch_start : batch_start + batch_size]

        try:
            if _sqlite_compat:
                await _upsert_sqlite(session, batch, result)
            else:
                await _upsert_postgresql(session, batch, result)

            await session.commit()
            logger.debug(
                "Committed batch %d/%d  (%d rows)",
                batch_index,
                total_batches,
                len(batch),
            )

        except Exception as exc:
            await session.rollback()
            logger.error(
                "Batch %d/%d failed and was rolled back: %s",
                batch_index,
                total_batches,
                exc,
            )
            result.error_count += len(batch)

    return result
