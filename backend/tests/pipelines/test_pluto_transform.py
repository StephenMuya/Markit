"""
test_pluto_transform.py — Comprehensive test suite for the PLUTO transformer.

Test groups
───────────
1.  TestCleanBBL         — pure _clean_bbl helper
2.  TestCleanStr         — pure _clean_str helper
3.  TestCleanInt         — pure _clean_int helper
4.  TestCleanFloat       — pure _clean_float helper
5.  TestPlutoProperty    — Pydantic model construction
6.  TestAllKeysPresent   — model_dump returns all 33 expected columns
7.  TestBBLSkipBehavior  — empty/invalid BBL → skipped, not raised
8.  TestNullNumericDefaults — None / empty numerics → 0 / 0.0
9.  TestTransformChunk   — transform_pluto_chunk integration
10. TestTransformationResult — skipped / error counts
"""

import pytest

from pipelines.pluto.transform import (
    PlutoProperty,
    TransformationResult,
    _clean_bbl,
    _clean_float,
    _clean_int,
    _clean_str,
    transform_pluto_chunk,
)

# ── Shared fixtures ───────────────────────────────────────────────────────────

REAL_ROW: dict = {
    # MapPLUTO-style raw strings, straight out of the extractor
    "bbl": "1000010010.00000000",
    "address": "  26 BROADWAY  ",
    "borough": "MN",
    "zipcode": "10004",
    "ownername": "CITY OF NEW YORK",
    "bldgclass": "Y4",
    "landuse": "08",
    "zonedist1": "C5-5",
    "spdist1": "",
    "landmark": "",
    "bldgarea": "453476.00000000",
    "comarea": "453476.00000000",
    "resarea": "0.00000000",
    "officearea": "312000.00000000",
    "retailarea": "141476.00000000",
    "factryarea": "0.00000000",
    "lotarea": "34440.00000000",
    "bldgfront": "175.33000000",
    "bldgdepth": "196.83000000",
    "lotfront": "175.33000000",
    "lotdepth": "196.83000000",
    "numfloors": "22.00000000",
    "numbldgs": "1",
    "yearbuilt": "1921",
    "yearalter1": "1988",
    "unitstotal": "0",
    "unitsres": "0",
    "assessland": "6651150.00000000",
    "assesstot": "37574100.00000000",
    "builtfar": "13.16000000",
    "residfar": "0.00000000",
    "commfar": "15.00000000",
    "facilfar": "0.00000000",
}

EXPECTED_KEYS = [
    "bbl", "address", "borough", "zipcode", "ownername",
    "bldgclass", "landuse", "zonedist1", "spdist1", "landmark",
    "bldgarea", "comarea", "resarea", "officearea", "retailarea", "factryarea",
    "lotarea", "bldgfront", "bldgdepth", "lotfront", "lotdepth",
    "numfloors", "numbldgs", "yearbuilt", "yearalter1", "unitstotal", "unitsres",
    "assessland", "assesstot", "builtfar", "residfar", "commfar", "facilfar",
]


# ─────────────────────────────────────────────────────────────────────────────
# 1. TestCleanBBL
# ─────────────────────────────────────────────────────────────────────────────

class TestCleanBBL:

    def test_strips_decimal_suffix(self):
        assert _clean_bbl("4087860042.00000000") == "4087860042"

    def test_zero_pads_to_10_digits(self):
        assert _clean_bbl("100001001.0") == "0100001001"

    def test_already_10_digits_unchanged(self):
        assert _clean_bbl("1000010010") == "1000010010"

    def test_none_returns_none(self):
        assert _clean_bbl(None) is None

    def test_empty_string_returns_none(self):
        assert _clean_bbl("") is None

    def test_whitespace_only_returns_none(self):
        assert _clean_bbl("   ") is None

    def test_non_digit_returns_none(self):
        assert _clean_bbl("ABCDE12345") is None

    def test_integer_input_accepted(self):
        assert _clean_bbl(1000010010) == "1000010010"


# ─────────────────────────────────────────────────────────────────────────────
# 2. TestCleanStr
# ─────────────────────────────────────────────────────────────────────────────

class TestCleanStr:

    def test_strips_leading_trailing_spaces(self):
        assert _clean_str("  26 BROADWAY  ") == "26 BROADWAY"

    def test_empty_string_returns_none(self):
        assert _clean_str("") is None

    def test_whitespace_only_returns_none(self):
        assert _clean_str("   ") is None

    def test_none_returns_none(self):
        assert _clean_str(None) is None

    def test_valid_string_returned(self):
        assert _clean_str("MN") == "MN"


# ─────────────────────────────────────────────────────────────────────────────
# 3. TestCleanInt
# ─────────────────────────────────────────────────────────────────────────────

class TestCleanInt:

    def test_integer_string(self):
        assert _clean_int("1945") == 1945

    def test_float_string_truncated(self):
        assert _clean_int("1945.00000") == 1945

    def test_empty_string_returns_zero(self):
        assert _clean_int("") == 0

    def test_none_returns_zero(self):
        assert _clean_int(None) == 0

    def test_whitespace_returns_zero(self):
        assert _clean_int("   ") == 0

    def test_invalid_string_returns_zero(self):
        assert _clean_int("N/A") == 0

    def test_returns_int_type(self):
        assert isinstance(_clean_int("10"), int)


# ─────────────────────────────────────────────────────────────────────────────
# 4. TestCleanFloat
# ─────────────────────────────────────────────────────────────────────────────

class TestCleanFloat:

    def test_decimal_string(self):
        assert _clean_float("24.6700000") == pytest.approx(24.67)

    def test_integer_string(self):
        assert _clean_float("1000") == pytest.approx(1000.0)

    def test_empty_string_returns_zero(self):
        assert _clean_float("") == 0.0

    def test_none_returns_zero(self):
        assert _clean_float(None) == 0.0

    def test_whitespace_returns_zero(self):
        assert _clean_float("   ") == 0.0

    def test_invalid_string_returns_zero(self):
        assert _clean_float("N/A") == 0.0

    def test_returns_float_type(self):
        assert isinstance(_clean_float("3.14"), float)


# ─────────────────────────────────────────────────────────────────────────────
# 5. TestPlutoProperty — model construction
# ─────────────────────────────────────────────────────────────────────────────

class TestPlutoProperty:

    def test_constructs_from_real_row(self):
        prop = PlutoProperty(**REAL_ROW)
        assert prop.bbl == "1000010010"

    def test_bbl_decimal_stripped(self):
        prop = PlutoProperty(**REAL_ROW)
        assert "." not in prop.bbl

    def test_bbl_zero_padded(self):
        row = {**REAL_ROW, "bbl": "100001001.0"}
        prop = PlutoProperty(**row)
        assert prop.bbl == "0100001001"

    def test_address_stripped(self):
        prop = PlutoProperty(**REAL_ROW)
        assert prop.address == "26 BROADWAY"

    def test_empty_spdist1_becomes_none(self):
        prop = PlutoProperty(**REAL_ROW)
        assert prop.spdist1 is None

    def test_yearbuilt_is_int(self):
        prop = PlutoProperty(**REAL_ROW)
        assert isinstance(prop.yearbuilt, int)
        assert prop.yearbuilt == 1921

    def test_bldgarea_is_float(self):
        prop = PlutoProperty(**REAL_ROW)
        assert isinstance(prop.bldgarea, float)
        assert prop.bldgarea == pytest.approx(453476.0)


# ─────────────────────────────────────────────────────────────────────────────
# 6. TestAllKeysPresent
# ─────────────────────────────────────────────────────────────────────────────

class TestAllKeysPresent:

    def test_model_dump_has_all_33_fields(self):
        prop = PlutoProperty(**REAL_ROW)
        dumped = prop.model_dump()
        for key in EXPECTED_KEYS:
            assert key in dumped, f"Missing key: {key}"

    def test_no_extra_unexpected_keys(self):
        prop = PlutoProperty(**REAL_ROW)
        dumped = prop.model_dump()
        assert set(dumped.keys()) == set(EXPECTED_KEYS)


# ─────────────────────────────────────────────────────────────────────────────
# 7. TestBBLSkipBehavior
# ─────────────────────────────────────────────────────────────────────────────

class TestBBLSkipBehavior:

    def test_record_with_empty_bbl_is_skipped(self):
        bad_row = {**REAL_ROW, "bbl": ""}
        result = transform_pluto_chunk([bad_row])
        assert result.skipped_count == 1
        assert result.clean_records == []

    def test_record_with_none_bbl_is_skipped(self):
        bad_row = {**REAL_ROW, "bbl": None}
        result = transform_pluto_chunk([bad_row])
        assert result.skipped_count == 1

    def test_record_with_alpha_bbl_is_skipped(self):
        bad_row = {**REAL_ROW, "bbl": "INVALID"}
        result = transform_pluto_chunk([bad_row])
        assert result.skipped_count == 1

    def test_valid_record_not_skipped(self):
        result = transform_pluto_chunk([REAL_ROW])
        assert result.skipped_count == 0


# ─────────────────────────────────────────────────────────────────────────────
# 8. TestNullNumericDefaults
# ─────────────────────────────────────────────────────────────────────────────

class TestNullNumericDefaults:

    def _row_with(self, **overrides) -> dict:
        return {**REAL_ROW, **overrides}

    def test_empty_float_field_defaults_to_zero(self):
        row = self._row_with(bldgarea="")
        result = transform_pluto_chunk([row])
        assert result.clean_records[0]["bldgarea"] == 0.0

    def test_empty_int_field_defaults_to_zero(self):
        row = self._row_with(yearbuilt="")
        result = transform_pluto_chunk([row])
        assert result.clean_records[0]["yearbuilt"] == 0

    def test_none_float_field_defaults_to_zero(self):
        row = self._row_with(assesstot=None)
        result = transform_pluto_chunk([row])
        assert result.clean_records[0]["assesstot"] == 0.0

    def test_none_int_field_defaults_to_zero(self):
        row = self._row_with(numbldgs=None)
        result = transform_pluto_chunk([row])
        assert result.clean_records[0]["numbldgs"] == 0


# ─────────────────────────────────────────────────────────────────────────────
# 9. TestTransformChunk — integration
# ─────────────────────────────────────────────────────────────────────────────

class TestTransformChunk:

    def test_single_valid_row_produces_one_record(self):
        result = transform_pluto_chunk([REAL_ROW])
        assert len(result.clean_records) == 1

    def test_empty_chunk_produces_empty_result(self):
        result = transform_pluto_chunk([])
        assert result.clean_records == []
        assert result.skipped_count == 0
        assert result.error_count == 0

    def test_multiple_valid_rows(self):
        rows = [
            {**REAL_ROW, "bbl": "1000010010.0"},
            {**REAL_ROW, "bbl": "2000020020.0"},
            {**REAL_ROW, "bbl": "3000030030.0"},
        ]
        result = transform_pluto_chunk(rows)
        assert len(result.clean_records) == 3

    def test_mixed_valid_and_invalid_rows(self):
        rows = [
            REAL_ROW,
            {**REAL_ROW, "bbl": ""},    # skipped
            {**REAL_ROW, "bbl": "2000020020.0"},
        ]
        result = transform_pluto_chunk(rows)
        assert len(result.clean_records) == 2
        assert result.skipped_count == 1

    def test_all_invalid_rows_empty_clean_records(self):
        rows = [
            {**REAL_ROW, "bbl": ""},
            {**REAL_ROW, "bbl": "   "},
        ]
        result = transform_pluto_chunk(rows)
        assert result.clean_records == []
        assert result.skipped_count == 2


# ─────────────────────────────────────────────────────────────────────────────
# 10. TestTransformationResult
# ─────────────────────────────────────────────────────────────────────────────

class TestTransformationResult:

    def test_result_is_dataclass(self):
        result = TransformationResult()
        assert hasattr(result, "clean_records")
        assert hasattr(result, "skipped_count")
        assert hasattr(result, "error_count")

    def test_defaults_are_zero_and_empty(self):
        result = TransformationResult()
        assert result.clean_records == []
        assert result.skipped_count == 0
        assert result.error_count == 0

    def test_skipped_count_increments_per_bad_bbl(self):
        rows = [{**REAL_ROW, "bbl": ""} for _ in range(5)]
        result = transform_pluto_chunk(rows)
        assert result.skipped_count == 5

    def test_clean_records_count_matches_valid_inputs(self):
        rows = [
            {**REAL_ROW, "bbl": f"100001{i:04d}.0"}
            for i in range(10)
        ]
        result = transform_pluto_chunk(rows)
        assert len(result.clean_records) == 10
        assert result.skipped_count == 0

    def test_total_property_matches_clean_records(self):
        rows = [{**REAL_ROW, "bbl": f"100001{i:04d}.0"} for i in range(4)]
        result = transform_pluto_chunk(rows)
        assert result.total == 4


# ─────────────────────────────────────────────────────────────────────────────
# 11. TestDeterministicRowHashing
# ─────────────────────────────────────────────────────────────────────────────

class TestDeterministicRowHashing:

    def test_computes_64_char_hex_hash(self):
        from pipelines.pluto.transform import compute_row_hash
        h = compute_row_hash(REAL_ROW)
        assert isinstance(h, str)
        assert len(h) == 64

    def test_deterministic_for_identical_data(self):
        from pipelines.pluto.transform import compute_row_hash
        h1 = compute_row_hash(REAL_ROW)
        h2 = compute_row_hash(dict(REAL_ROW))
        assert h1 == h2

    def test_different_for_mutated_data(self):
        from pipelines.pluto.transform import compute_row_hash
        h1 = compute_row_hash(REAL_ROW)
        mutated = {**REAL_ROW, "address": "99 WALL STREET"}
        h2 = compute_row_hash(mutated)
        assert h1 != h2

    def test_row_hash_attached_to_clean_records(self):
        result = transform_pluto_chunk([REAL_ROW])
        assert "row_hash" in result.clean_records[0]
        assert len(result.clean_records[0]["row_hash"]) == 64


# ─────────────────────────────────────────────────────────────────────────────
# 12. TestDomainInvariants
# ─────────────────────────────────────────────────────────────────────────────

class TestDomainInvariants:

    def test_invalid_future_yearbuilt_rejected_to_dlq(self):
        bad_row = {**REAL_ROW, "yearbuilt": "2999"}
        result = transform_pluto_chunk([bad_row])
        assert len(result.clean_records) == 0
        assert result.error_count == 1
        assert len(result.dlq_records) == 1
        assert result.dlq_records[0].error_type == "DOMAIN_INVARIANT_VIOLATION"
        assert "YearBuilt" in result.dlq_records[0].error_message

    def test_alteration_preceding_yearbuilt_rejected(self):
        bad_row = {**REAL_ROW, "yearbuilt": "1990", "yearalter1": "1950"}
        result = transform_pluto_chunk([bad_row])
        assert result.error_count == 1
        assert "YearAlter1" in result.dlq_records[0].error_message

    def test_residential_units_exceeding_total_units_rejected(self):
        bad_row = {**REAL_ROW, "unitstotal": "5", "unitsres": "10"}
        result = transform_pluto_chunk([bad_row])
        assert result.error_count == 1
        assert "UnitsRes" in result.dlq_records[0].error_message

    def test_land_assessment_exceeding_total_assessment_rejected(self):
        bad_row = {**REAL_ROW, "assessland": "50000000.00", "assesstot": "10000000.00"}
        result = transform_pluto_chunk([bad_row])
        assert result.error_count == 1
        assert "AssessLand" in result.dlq_records[0].error_message

    def test_negative_far_rejected(self):
        bad_row = {**REAL_ROW, "builtfar": "-2.5"}
        result = transform_pluto_chunk([bad_row])
        assert result.error_count == 1
        assert "builtfar" in result.dlq_records[0].error_message


# ─────────────────────────────────────────────────────────────────────────────
# 13. TestDeadLetterQueue
# ─────────────────────────────────────────────────────────────────────────────

class TestDeadLetterQueue:

    def test_invalid_bbl_records_in_dlq(self):
        bad_row = {**REAL_ROW, "bbl": ""}
        result = transform_pluto_chunk([bad_row])
        assert len(result.dlq_records) == 1
        dlq = result.dlq_records[0]
        assert dlq.error_type == "INVALID_BBL"
        assert dlq.bbl is None
        assert dlq.raw_payload["bbl"] == ""

    def test_valid_records_do_not_produce_dlq_entries(self):
        result = transform_pluto_chunk([REAL_ROW])
        assert len(result.dlq_records) == 0


# ─────────────────────────────────────────────────────────────────────────────
# 14. TestStringInterning
# ─────────────────────────────────────────────────────────────────────────────

class TestStringInterning:

    def test_interns_identical_strings(self):
        from pipelines.pluto.transform import _clean_intern_str
        s1 = _clean_intern_str("MN")
        s2 = _clean_intern_str(" MN ")
        assert s1 is s2  # Identical memory address pointer

