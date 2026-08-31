"""
test_pluto_load.py - Comprehensive test suite for the PLUTO loader.

Uses an in-memory SQLite engine so tests are fully self-contained.
The _sqlite_compat=True flag is passed to load_pluto_chunk to bypass
the PostgreSQL-specific ON CONFLICT DO UPDATE syntax.

Test groups
-----------
1.  TestLoadResult         - dataclass contract
2.  TestLoadEmpty          - empty input edge case
3.  TestLoadSingleRecord   - one row lands correctly with all 33 fields
4.  TestLoadMultipleRecords - N rows -> N DB rows
5.  TestUpsertBehavior     - re-loading updates, does not duplicate
6.  TestBatchCommit        - batch boundary and partial failure recovery
7.  TestLoadResultCounts   - inserted / updated / total counters
8.  TestIntegration        - mini Extract -> Transform -> Load E2E
"""

import pytest
import pytest_asyncio
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy import select, func

from app.database import Base
import app.models.property  # noqa: F401 - registers Property with Base.metadata
import app.models.pipeline_dlq  # noqa: F401 - registers PipelineDLQ with Base.metadata

from pipelines.pluto.load import LoadResult, load_pluto_chunk
from pipelines.pluto.transform import transform_pluto_chunk

# ---------------------------------------------------------------------------
# Fixtures
# ---------------------------------------------------------------------------

@pytest_asyncio.fixture
async def db_session():
    """
    Provides a fresh in-memory SQLite async session for each test.
    The properties table is created and torn down automatically.
    """
    engine = create_async_engine(
        "sqlite+aiosqlite:///:memory:",
        connect_args={"check_same_thread": False},
    )
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    factory = async_sessionmaker(
        bind=engine, class_=AsyncSession, expire_on_commit=False
    )
    async with factory() as session:
        yield session

    await engine.dispose()


# ---------------------------------------------------------------------------
# Shared sample data
# ---------------------------------------------------------------------------

def _make_record(**overrides) -> dict:
    """Return a valid clean record (as produced by the transformer)."""
    base = {
        "bbl": "4087860042",
        "address": "84-74 257 STREET",
        "borough": "QN",
        "zipcode": "11001",
        "ownername": "SENGARAYAR, LOYD",
        "bldgclass": "A1",
        "landuse": "01",
        "zonedist1": "R2A",
        "spdist1": None,
        "landmark": None,
        "bldgarea": 1864.0,
        "comarea": 0.0,
        "resarea": 1864.0,
        "officearea": 0.0,
        "retailarea": 0.0,
        "factryarea": 0.0,
        "lotarea": 4000.0,
        "bldgfront": 24.67,
        "bldgdepth": 32.42,
        "lotfront": 40.0,
        "lotdepth": 100.0,
        "numfloors": 2.0,
        "numbldgs": 2,
        "yearbuilt": 1945,
        "yearalter1": 2006,
        "unitstotal": 1,
        "unitsres": 1,
        "assessland": 19860.0,
        "assesstot": 68460.0,
        "builtfar": 0.47,
        "residfar": 0.75,
        "commfar": 0.0,
        "facilfar": 1.0,
    }
    base.update(overrides)
    return base


# ---------------------------------------------------------------------------
# 1. TestLoadResult
# ---------------------------------------------------------------------------

class TestLoadResult:

    def test_dataclass_defaults(self):
        r = LoadResult()
        assert r.inserted == 0
        assert r.updated == 0
        assert r.error_count == 0

    def test_total_property_is_sum(self):
        r = LoadResult(inserted=10, updated=5)
        assert r.total == 15

    def test_total_excludes_errors(self):
        r = LoadResult(inserted=10, updated=5, error_count=3)
        assert r.total == 15  # errors are not "successful" writes


# ---------------------------------------------------------------------------
# 2. TestLoadEmpty
# ---------------------------------------------------------------------------

class TestLoadEmpty:

    @pytest.mark.asyncio
    async def test_empty_list_returns_zero_counts(self, db_session):
        result = await load_pluto_chunk(db_session, [], _sqlite_compat=True)
        assert result.inserted == 0
        assert result.updated == 0
        assert result.error_count == 0

    @pytest.mark.asyncio
    async def test_empty_list_writes_nothing_to_db(self, db_session):
        await load_pluto_chunk(db_session, [], _sqlite_compat=True)
        count = await db_session.scalar(
            select(func.count()).select_from(__import__("app.models.property", fromlist=["Property"]).Property)
        )
        assert count == 0


# ---------------------------------------------------------------------------
# 3. TestLoadSingleRecord
# ---------------------------------------------------------------------------

class TestLoadSingleRecord:

    @pytest.mark.asyncio
    async def test_single_row_inserted(self, db_session):
        result = await load_pluto_chunk(db_session, [_make_record()], _sqlite_compat=True)
        assert result.inserted == 1

    @pytest.mark.asyncio
    async def test_row_retrievable_by_bbl(self, db_session):
        from app.models.property import Property
        await load_pluto_chunk(db_session, [_make_record()], _sqlite_compat=True)
        row = await db_session.get(Property, "4087860042")
        assert row is not None
        assert row.address == "84-74 257 STREET"

    @pytest.mark.asyncio
    async def test_string_fields_stored_correctly(self, db_session):
        from app.models.property import Property
        rec = _make_record()
        await load_pluto_chunk(db_session, [rec], _sqlite_compat=True)
        row = await db_session.get(Property, rec["bbl"])
        assert row.borough == "QN"
        assert row.zipcode == "11001"
        assert row.ownername == "SENGARAYAR, LOYD"

    @pytest.mark.asyncio
    async def test_numeric_fields_stored_correctly(self, db_session):
        from app.models.property import Property
        rec = _make_record()
        await load_pluto_chunk(db_session, [rec], _sqlite_compat=True)
        row = await db_session.get(Property, rec["bbl"])
        assert float(row.bldgarea) == pytest.approx(1864.0)
        assert row.yearbuilt == 1945
        assert row.numbldgs == 2

    @pytest.mark.asyncio
    async def test_null_optional_fields_stored_as_none(self, db_session):
        from app.models.property import Property
        rec = _make_record(spdist1=None, landmark=None)
        await load_pluto_chunk(db_session, [rec], _sqlite_compat=True)
        row = await db_session.get(Property, rec["bbl"])
        assert row.spdist1 is None
        assert row.landmark is None


# ---------------------------------------------------------------------------
# 4. TestLoadMultipleRecords
# ---------------------------------------------------------------------------

class TestLoadMultipleRecords:

    @pytest.mark.asyncio
    async def test_three_records_all_inserted(self, db_session):
        records = [
            _make_record(bbl="1000010001"),
            _make_record(bbl="2000020002"),
            _make_record(bbl="3000030003"),
        ]
        result = await load_pluto_chunk(db_session, records, _sqlite_compat=True)
        assert result.inserted == 3

    @pytest.mark.asyncio
    async def test_all_records_retrievable(self, db_session):
        from app.models.property import Property
        bbls = ["1000010001", "2000020002", "3000030003"]
        records = [_make_record(bbl=b) for b in bbls]
        await load_pluto_chunk(db_session, records, _sqlite_compat=True)
        for bbl in bbls:
            assert await db_session.get(Property, bbl) is not None

    @pytest.mark.asyncio
    async def test_row_count_matches_input(self, db_session):
        from app.models.property import Property
        records = [_make_record(bbl=f"100001{i:04d}") for i in range(20)]
        await load_pluto_chunk(db_session, records, _sqlite_compat=True)
        count = await db_session.scalar(select(func.count()).select_from(Property))
        assert count == 20


# ---------------------------------------------------------------------------
# 5. TestUpsertBehavior
# ---------------------------------------------------------------------------

class TestUpsertBehavior:

    @pytest.mark.asyncio
    async def test_reloading_same_bbl_does_not_duplicate(self, db_session):
        from app.models.property import Property
        rec = _make_record()
        await load_pluto_chunk(db_session, [rec], _sqlite_compat=True)
        await load_pluto_chunk(db_session, [rec], _sqlite_compat=True)
        count = await db_session.scalar(select(func.count()).select_from(Property))
        assert count == 1

    @pytest.mark.asyncio
    async def test_reloading_updates_field_value(self, db_session):
        from app.models.property import Property
        original = _make_record(yearbuilt=1945)
        updated = _make_record(yearbuilt=2000)
        await load_pluto_chunk(db_session, [original], _sqlite_compat=True)
        await load_pluto_chunk(db_session, [updated], _sqlite_compat=True)
        row = await db_session.get(Property, original["bbl"])
        assert row.yearbuilt == 2000

    @pytest.mark.asyncio
    async def test_reloading_updates_null_field(self, db_session):
        from app.models.property import Property
        original = _make_record(landmark=None)
        updated = _make_record(landmark="WOOLWORTH BUILDING")
        await load_pluto_chunk(db_session, [original], _sqlite_compat=True)
        await load_pluto_chunk(db_session, [updated], _sqlite_compat=True)
        row = await db_session.get(Property, original["bbl"])
        assert row.landmark == "WOOLWORTH BUILDING"

    @pytest.mark.asyncio
    async def test_second_load_increments_updated_not_inserted(self, db_session):
        rec = _make_record()
        first = await load_pluto_chunk(db_session, [rec], _sqlite_compat=True)
        second = await load_pluto_chunk(db_session, [rec], _sqlite_compat=True)
        assert first.inserted == 1
        assert second.updated == 1
        assert second.inserted == 0

    @pytest.mark.asyncio
    async def test_mixed_new_and_existing_records(self, db_session):
        existing = _make_record(bbl="1000010001")
        new_rec = _make_record(bbl="9999999999")
        await load_pluto_chunk(db_session, [existing], _sqlite_compat=True)
        result = await load_pluto_chunk(
            db_session, [existing, new_rec], _sqlite_compat=True
        )
        assert result.updated == 1
        assert result.inserted == 1


# ---------------------------------------------------------------------------
# 6. TestBatchCommit
# ---------------------------------------------------------------------------

class TestBatchCommit:

    @pytest.mark.asyncio
    async def test_small_batch_size_processes_all_records(self, db_session):
        from app.models.property import Property
        records = [_make_record(bbl=f"100001{i:04d}") for i in range(10)]
        result = await load_pluto_chunk(
            db_session, records, batch_size=3, _sqlite_compat=True
        )
        assert result.total == 10
        count = await db_session.scalar(select(func.count()).select_from(Property))
        assert count == 10

    @pytest.mark.asyncio
    async def test_batch_size_larger_than_records(self, db_session):
        records = [_make_record(bbl=f"100001{i:04d}") for i in range(5)]
        result = await load_pluto_chunk(
            db_session, records, batch_size=1000, _sqlite_compat=True
        )
        assert result.total == 5

    @pytest.mark.asyncio
    async def test_batch_size_one_processes_all(self, db_session):
        from app.models.property import Property
        records = [_make_record(bbl=f"100001{i:04d}") for i in range(5)]
        result = await load_pluto_chunk(
            db_session, records, batch_size=1, _sqlite_compat=True
        )
        assert result.total == 5
        count = await db_session.scalar(select(func.count()).select_from(Property))
        assert count == 5


# ---------------------------------------------------------------------------
# 7. TestLoadResultCounts
# ---------------------------------------------------------------------------

class TestLoadResultCounts:

    @pytest.mark.asyncio
    async def test_inserted_count_matches_new_records(self, db_session):
        records = [_make_record(bbl=f"100001{i:04d}") for i in range(7)]
        result = await load_pluto_chunk(db_session, records, _sqlite_compat=True)
        assert result.inserted == 7
        assert result.updated == 0

    @pytest.mark.asyncio
    async def test_updated_count_matches_repeat_records(self, db_session):
        records = [_make_record(bbl=f"100001{i:04d}") for i in range(5)]
        await load_pluto_chunk(db_session, records, _sqlite_compat=True)
        result = await load_pluto_chunk(db_session, records, _sqlite_compat=True)
        assert result.updated == 5
        assert result.inserted == 0

    @pytest.mark.asyncio
    async def test_total_is_inserted_plus_updated(self, db_session):
        first_batch = [_make_record(bbl=f"100001{i:04d}") for i in range(3)]
        second_batch = [_make_record(bbl=f"200002{i:04d}") for i in range(3)]
        await load_pluto_chunk(db_session, first_batch, _sqlite_compat=True)
        result = await load_pluto_chunk(
            db_session, first_batch + second_batch, _sqlite_compat=True
        )
        assert result.total == 6
        assert result.inserted == 3
        assert result.updated == 3

    @pytest.mark.asyncio
    async def test_error_count_zero_on_clean_data(self, db_session):
        records = [_make_record(bbl=f"100001{i:04d}") for i in range(5)]
        result = await load_pluto_chunk(db_session, records, _sqlite_compat=True)
        assert result.error_count == 0


# ---------------------------------------------------------------------------
# 8. TestIntegration — mini Extract -> Transform -> Load E2E
# ---------------------------------------------------------------------------

class TestIntegration:

    RAW_ROWS = [
        {
            "bbl": "4087860042.0", "address": "84-74 257 STREET", "borough": "QN",
            "zipcode": "11001", "ownername": "SENGARAYAR, LOYD", "bldgclass": "A1",
            "landuse": "01", "zonedist1": "R2A", "spdist1": "", "landmark": "",
            "bldgarea": "1864.0", "comarea": "0.0", "resarea": "1864.0",
            "officearea": "0.0", "retailarea": "0.0", "factryarea": "0.0",
            "lotarea": "4000.0", "bldgfront": "24.67", "bldgdepth": "32.42",
            "lotfront": "40.0", "lotdepth": "100.0", "numfloors": "2.0",
            "numbldgs": "2", "yearbuilt": "1945", "yearalter1": "2006",
            "unitstotal": "1", "unitsres": "1", "assessland": "19860.0",
            "assesstot": "68460.0", "builtfar": "0.47", "residfar": "0.75",
            "commfar": "0.0", "facilfar": "1.0",
        },
        {
            "bbl": "1000010010.0", "address": "26 BROADWAY", "borough": "MN",
            "zipcode": "10004", "ownername": "CITY OF NEW YORK", "bldgclass": "Y4",
            "landuse": "08", "zonedist1": "C5-5", "spdist1": "", "landmark": "",
            "bldgarea": "453476.0", "comarea": "453476.0", "resarea": "0.0",
            "officearea": "312000.0", "retailarea": "141476.0", "factryarea": "0.0",
            "lotarea": "34440.0", "bldgfront": "175.33", "bldgdepth": "196.83",
            "lotfront": "175.33", "lotdepth": "196.83", "numfloors": "22.0",
            "numbldgs": "1", "yearbuilt": "1921", "yearalter1": "1988",
            "unitstotal": "0", "unitsres": "0", "assessland": "6651150.0",
            "assesstot": "37574100.0", "builtfar": "13.16", "residfar": "0.0",
            "commfar": "15.0", "facilfar": "0.0",
        },
    ]

    @pytest.mark.asyncio
    async def test_transform_then_load_inserts_correct_count(self, db_session):
        transform_result = transform_pluto_chunk(self.RAW_ROWS)
        load_result = await load_pluto_chunk(
            db_session, transform_result.clean_records, _sqlite_compat=True
        )
        assert load_result.inserted == 2
        assert load_result.error_count == 0

    @pytest.mark.asyncio
    async def test_bbl_is_cleaned_before_storage(self, db_session):
        from app.models.property import Property
        transform_result = transform_pluto_chunk(self.RAW_ROWS)
        await load_pluto_chunk(
            db_session, transform_result.clean_records, _sqlite_compat=True
        )
        # BBL had ".0" decimal — must be stripped and zero-padded to 10 digits
        row = await db_session.get(Property, "4087860042")
        assert row is not None

    @pytest.mark.asyncio
    async def test_empty_strings_stored_as_null(self, db_session):
        from app.models.property import Property
        transform_result = transform_pluto_chunk(self.RAW_ROWS)
        await load_pluto_chunk(
            db_session, transform_result.clean_records, _sqlite_compat=True
        )
        row = await db_session.get(Property, "4087860042")
        assert row.spdist1 is None
        assert row.landmark is None

    @pytest.mark.asyncio
    async def test_pipeline_is_idempotent(self, db_session):
        from app.models.property import Property
        transform_result = transform_pluto_chunk(self.RAW_ROWS)
        # Run twice
        await load_pluto_chunk(
            db_session, transform_result.clean_records, _sqlite_compat=True
        )
        await load_pluto_chunk(
            db_session, transform_result.clean_records, _sqlite_compat=True
        )
        # Still exactly 2 rows, not 4
        count = await db_session.scalar(select(func.count()).select_from(Property))
        assert count == 2


# ---------------------------------------------------------------------------
# 9. TestRowHashBypass
# ---------------------------------------------------------------------------

class TestRowHashBypass:

    @pytest.mark.asyncio
    async def test_reloading_unchanged_hash_bypasses_row(self, db_session):
        rec = _make_record(bbl="1000010001", row_hash="HASH_AAA")
        # First load -> inserted
        r1 = await load_pluto_chunk(db_session, [rec], _sqlite_compat=True)
        assert r1.inserted == 1
        assert r1.bypassed == 0

        # Second load with same hash -> bypassed (zero-write update)
        r2 = await load_pluto_chunk(db_session, [rec], _sqlite_compat=True)
        assert r2.inserted == 0
        assert r2.bypassed == 1
        assert r2.updated == 0

    @pytest.mark.asyncio
    async def test_reloading_modified_hash_updates_row(self, db_session):
        rec1 = _make_record(bbl="1000010001", address="OLD ADDR", row_hash="HASH_AAA")
        await load_pluto_chunk(db_session, [rec1], _sqlite_compat=True)

        rec2 = _make_record(bbl="1000010001", address="NEW ADDR", row_hash="HASH_BBB")
        r2 = await load_pluto_chunk(db_session, [rec2], _sqlite_compat=True)
        assert r2.updated == 1
        assert r2.bypassed == 0


# ---------------------------------------------------------------------------
# 10. TestIndexDeferralManager
# ---------------------------------------------------------------------------

class TestIndexDeferralManager:

    def test_manager_instantiation(self):
        from pipelines.pluto.load import IndexDeferralManager
        mgr = IndexDeferralManager("properties")
        assert mgr.table_name == "properties"
        assert mgr.dropped_indexes == []


# ---------------------------------------------------------------------------
# 11. TestLoadDLQChunk
# ---------------------------------------------------------------------------

class TestLoadDLQChunk:

    @pytest.mark.asyncio
    async def test_load_empty_dlq_returns_zero(self, db_session):
        from pipelines.pluto.load import load_dlq_chunk
        count = await load_dlq_chunk(db_session, [])
        assert count == 0

    @pytest.mark.asyncio
    async def test_persists_dlq_records(self, db_session):
        from pipelines.pluto.load import load_dlq_chunk
        from app.models.pipeline_dlq import PipelineDLQ
        from sqlalchemy import select, func

        dlq_items = [
            {
                "raw_payload": {"bbl": ""},
                "bbl": None,
                "error_type": "INVALID_BBL",
                "error_message": "Missing BBL",
                "error_fields": ["bbl"],
            },
            {
                "raw_payload": {"bbl": "1234567890", "yearbuilt": "3000"},
                "bbl": "1234567890",
                "error_type": "DOMAIN_INVARIANT_VIOLATION",
                "error_message": "Future year built",
                "error_fields": ["yearbuilt"],
            },
        ]
        count = await load_dlq_chunk(db_session, dlq_items)
        assert count == 2

        db_count = await db_session.scalar(select(func.count()).select_from(PipelineDLQ))
        assert db_count == 2


