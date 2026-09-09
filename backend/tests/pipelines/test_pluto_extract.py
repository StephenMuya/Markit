"""
Tests for pipelines/pluto/extract.py

Every test is self-contained: CSV data is written to a temporary file on
disk so the extractor exercises real file I/O without touching pluto_26v2.csv.

Test groups
───────────
1. Happy path          — correct data in, correct dicts out
2. Chunking            — batch boundaries respected
3. Column resilience   — capitalisation, whitespace, hidden chars, BOM
4. Missing columns     — partial miss (warn) vs total miss (raise)
5. Short rows          — malformed rows filled with ""
6. Value whitespace    — leading/trailing spaces stripped from cell values
7. File-level errors   — not found, not a file, empty file, header-only
8. Custom columns      — caller-supplied column override
9. Non-UTF-8 bytes     — bad bytes replaced, not raised
"""

import logging
import os
import tempfile
from pathlib import Path

import pytest

# pyrefly: ignore [missing-import]
from pipelines.pluto.extract import (
    COLUMNS_TO_KEEP,
    DEFAULT_CHUNK_SIZE,
    ExtractionError,
    _build_column_index,
    _sanitize_column_name,
    extract_pluto_chunks,
)


# ── Helpers ────────────────────────────────────────────────────────────────────

def _write_csv(tmp_path: Path, content: str, *, encoding: str = "utf-8") -> Path:
    """Write *content* to a temp file inside tmp_path and return its Path."""
    csv_file = tmp_path / "pluto_test.csv"
    csv_file.write_text(content, encoding=encoding, newline="")
    return csv_file


def _write_bytes(tmp_path: Path, data: bytes) -> Path:
    """Write raw bytes to a temp file inside tmp_path and return its Path."""
    csv_file = tmp_path / "pluto_test.csv"
    csv_file.write_bytes(data)
    return csv_file


def _collect(csv_path, **kwargs) -> list[dict]:
    """Exhaust extract_pluto_chunks and return every row as a flat list."""
    rows = []
    for chunk in extract_pluto_chunks(csv_path, **kwargs):
        rows.extend(chunk)
    return rows


# Minimal valid header using the canonical column names
_HEADER = ",".join(COLUMNS_TO_KEEP)


def _minimal_row(**overrides) -> str:
    """Return one CSV data row. Every field defaults to its column name."""
    values = {col: col for col in COLUMNS_TO_KEEP}
    values.update(overrides)
    return ",".join(values[col] for col in COLUMNS_TO_KEEP)


# ── 1. Happy path ──────────────────────────────────────────────────────────────

class TestHappyPath:
    def test_single_row_returned(self, tmp_path):
        """One data row produces one dict."""
        csv_file = _write_csv(tmp_path, f"{_HEADER}\n{_minimal_row()}\n")
        rows = _collect(csv_file)
        assert len(rows) == 1

    def test_all_expected_keys_present(self, tmp_path):
        """Every key in COLUMNS_TO_KEEP appears in each output dict."""
        csv_file = _write_csv(tmp_path, f"{_HEADER}\n{_minimal_row()}\n")
        rows = _collect(csv_file)
        assert set(rows[0].keys()) == set(COLUMNS_TO_KEEP)

    def test_values_match_source(self, tmp_path):
        """Specific field values are extracted correctly."""
        csv_file = _write_csv(
            tmp_path,
            f"{_HEADER}\n{_minimal_row(bbl='1000010001', address='26 BROADWAY')}\n",
        )
        rows = _collect(csv_file)
        assert rows[0]["bbl"] == "1000010001"
        assert rows[0]["address"] == "26 BROADWAY"

    def test_multiple_rows_all_returned(self, tmp_path):
        """All 50 data rows are returned across chunks."""
        data_rows = "\n".join(_minimal_row(bbl=str(i)) for i in range(50))
        csv_file = _write_csv(tmp_path, f"{_HEADER}\n{data_rows}\n")
        rows = _collect(csv_file)
        assert len(rows) == 50

    def test_accepts_str_path(self, tmp_path):
        """extract_pluto_chunks accepts a plain str, not only a Path."""
        csv_file = _write_csv(tmp_path, f"{_HEADER}\n{_minimal_row()}\n")
        rows = _collect(str(csv_file))
        assert len(rows) == 1


# ── 2. Chunking ────────────────────────────────────────────────────────────────

class TestChunking:
    def test_chunk_size_respected(self, tmp_path):
        """Each yielded chunk has at most chunk_size rows."""
        data_rows = "\n".join(_minimal_row(bbl=str(i)) for i in range(25))
        csv_file = _write_csv(tmp_path, f"{_HEADER}\n{data_rows}\n")
        chunks = list(extract_pluto_chunks(csv_file, chunk_size=10))
        # 25 rows / 10 → 2 full + 1 remainder
        assert len(chunks) == 3
        assert len(chunks[0]) == 10
        assert len(chunks[1]) == 10
        assert len(chunks[2]) == 5

    def test_total_rows_across_chunks(self, tmp_path):
        """Sum of chunk lengths equals total data rows."""
        n = 137
        data_rows = "\n".join(_minimal_row(bbl=str(i)) for i in range(n))
        csv_file = _write_csv(tmp_path, f"{_HEADER}\n{data_rows}\n")
        total = sum(len(c) for c in extract_pluto_chunks(csv_file, chunk_size=50))
        assert total == n

    def test_chunk_size_larger_than_data(self, tmp_path):
        """When all rows fit in one chunk, exactly one chunk is yielded."""
        data_rows = "\n".join(_minimal_row(bbl=str(i)) for i in range(5))
        csv_file = _write_csv(tmp_path, f"{_HEADER}\n{data_rows}\n")
        chunks = list(extract_pluto_chunks(csv_file, chunk_size=1000))
        assert len(chunks) == 1
        assert len(chunks[0]) == 5

    def test_default_chunk_size_is_ten_thousand(self):
        """DEFAULT_CHUNK_SIZE must be exactly 10 000."""
        assert DEFAULT_CHUNK_SIZE == 10_000


# ── 3. Column resilience ───────────────────────────────────────────────────────

class TestColumnResilience:
    def test_uppercase_headers_matched(self, tmp_path):
        """ALL-CAPS headers in the CSV are matched to lowercase COLUMNS_TO_KEEP."""
        upper_header = ",".join(col.upper() for col in COLUMNS_TO_KEEP)
        csv_file = _write_csv(tmp_path, f"{upper_header}\n{_minimal_row(bbl='X')}\n")
        rows = _collect(csv_file)
        assert rows[0]["bbl"] == "X"

    def test_mixed_case_headers_matched(self, tmp_path):
        """Title-case headers (e.g. 'Bbl', 'ZipCode') are normalised correctly."""
        mixed = [col.title() for col in COLUMNS_TO_KEEP]
        mixed_header = ",".join(mixed)
        csv_file = _write_csv(tmp_path, f"{mixed_header}\n{_minimal_row(bbl='MX')}\n")
        rows = _collect(csv_file)
        assert rows[0]["bbl"] == "MX"

    def test_whitespace_in_headers_stripped(self, tmp_path):
        """Headers with surrounding spaces still match."""
        spaced_header = ",".join(f"  {col}  " for col in COLUMNS_TO_KEEP)
        csv_file = _write_csv(tmp_path, f"{spaced_header}\n{_minimal_row(bbl='SP')}\n")
        rows = _collect(csv_file)
        assert rows[0]["bbl"] == "SP"

    def test_null_byte_in_header_stripped(self, tmp_path):
        """A null byte (\\x00) embedded in a column name is stripped before matching."""
        headers = list(COLUMNS_TO_KEEP)
        headers[0] = "b\x00bl"          # "bbl" with embedded null
        csv_file = _write_csv(
            tmp_path,
            f"{','.join(headers)}\n{_minimal_row(bbl='NUL')}\n",
        )
        rows = _collect(csv_file)
        assert rows[0]["bbl"] == "NUL"

    def test_zero_width_space_in_header_stripped(self, tmp_path):
        """A zero-width space (U+200B) in a header is stripped before matching."""
        headers = list(COLUMNS_TO_KEEP)
        headers[0] = "b\u200bbl"        # "bbl" with zero-width space
        csv_file = _write_csv(
            tmp_path,
            f"{','.join(headers)}\n{_minimal_row(bbl='ZWS')}\n",
        )
        rows = _collect(csv_file)
        assert rows[0]["bbl"] == "ZWS"

    def test_bom_prefix_stripped(self, tmp_path):
        """A UTF-8 BOM at the start of the file does not corrupt the first header."""
        # utf-8-sig encoding makes Python prepend the BOM automatically
        csv_file = _write_csv(
            tmp_path,
            f"{_HEADER}\n{_minimal_row(bbl='BOM')}\n",
            encoding="utf-8-sig",
        )
        rows = _collect(csv_file)
        # Without BOM stripping, "bbl" would read as "\ufeffbbl" and not match
        assert rows[0]["bbl"] == "BOM"


# ── 4. Missing columns ─────────────────────────────────────────────────────────

class TestMissingColumns:
    def test_partial_missing_filled_with_empty_string(self, tmp_path):
        """Columns in COLUMNS_TO_KEEP but absent from the CSV get value ''."""
        csv_file = _write_csv(tmp_path, "bbl,address\n1234567890,26 BROADWAY\n")
        rows = _collect(csv_file)
        assert rows[0]["bbl"] == "1234567890"
        assert rows[0]["address"] == "26 BROADWAY"
        for col in COLUMNS_TO_KEEP:
            if col not in ("bbl", "address"):
                assert rows[0][col] == "", f"Expected '' for absent column '{col}'"

    def test_partial_missing_logs_warning(self, tmp_path, caplog):
        """A WARNING is emitted when some requested columns are absent."""
        csv_file = _write_csv(tmp_path, "bbl,address\n1,A\n")
        with caplog.at_level(logging.WARNING, logger="pipelines.pluto.extract"):
            _collect(csv_file)
        assert any("NOT found" in r.message for r in caplog.records)

    def test_all_columns_missing_raises(self, tmp_path):
        """If zero requested columns exist in the CSV, ExtractionError is raised."""
        csv_file = _write_csv(tmp_path, "foo,bar,baz\n1,2,3\n")
        with pytest.raises(ExtractionError, match="None of the requested columns"):
            _collect(csv_file)

    def test_extra_columns_in_csv_are_ignored(self, tmp_path):
        """CSV columns not in COLUMNS_TO_KEEP do not appear in the output dicts."""
        extra_header = f"{_HEADER},extra_col_1,extra_col_2"
        csv_file = _write_csv(
            tmp_path,
            f"{extra_header}\n{_minimal_row()},IGNORE,IGNORE\n",
        )
        rows = _collect(csv_file)
        assert "extra_col_1" not in rows[0]
        assert "extra_col_2" not in rows[0]
        assert set(rows[0].keys()) == set(COLUMNS_TO_KEEP)


# ── 5. Short rows ──────────────────────────────────────────────────────────────

class TestShortRows:
    def test_row_shorter_than_header_gets_empty_string(self, tmp_path):
        """A row with fewer fields than the header is padded with '' not an error."""
        # Header has all columns; row only has the first two values
        csv_file = _write_csv(
            tmp_path, f"{_HEADER}\n1234567890,26 BROADWAY\n"
        )
        rows = _collect(csv_file)
        assert rows[0]["bbl"] == "1234567890"
        assert rows[0]["address"] == "26 BROADWAY"
        # The third column and beyond must be empty string
        assert rows[0]["borough"] == ""


# ── 6. Value whitespace ────────────────────────────────────────────────────────

class TestValueWhitespace:
    def test_leading_trailing_spaces_stripped(self, tmp_path):
        """Cell values with surrounding whitespace are stripped."""
        row = ",".join(
            "  1000010001  " if col == "bbl"
            else "  26 BROADWAY  " if col == "address"
            else col
            for col in COLUMNS_TO_KEEP
        )
        csv_file = _write_csv(tmp_path, f"{_HEADER}\n{row}\n")
        rows = _collect(csv_file)
        assert rows[0]["bbl"] == "1000010001"
        assert rows[0]["address"] == "26 BROADWAY"


# ── 7. File-level errors ───────────────────────────────────────────────────────

class TestFileLevelErrors:
    def test_file_not_found_raises(self, tmp_path):
        """A non-existent path raises ExtractionError."""
        with pytest.raises(ExtractionError, match="not found"):
            _collect(tmp_path / "does_not_exist.csv")

    def test_directory_path_raises(self, tmp_path):
        """Passing a directory path instead of a file raises ExtractionError."""
        with pytest.raises(ExtractionError, match="not a file"):
            _collect(tmp_path)

    def test_empty_file_raises(self, tmp_path):
        """A zero-byte file raises ExtractionError."""
        csv_file = tmp_path / "empty.csv"
        csv_file.write_bytes(b"")
        with pytest.raises(ExtractionError, match="empty"):
            _collect(csv_file)

    def test_header_only_yields_no_rows(self, tmp_path):
        """A file with only a header and no data rows yields zero rows, no error."""
        csv_file = _write_csv(tmp_path, f"{_HEADER}\n")
        rows = _collect(csv_file)
        assert rows == []

    def test_completely_unrecognised_header_raises(self, tmp_path):
        """A file whose header shares no columns with COLUMNS_TO_KEEP raises."""
        csv_file = _write_csv(tmp_path, "foo,bar,baz\n1,2,3\n")
        with pytest.raises(ExtractionError, match="None of the requested columns"):
            _collect(csv_file)


# ── 8. Custom columns ──────────────────────────────────────────────────────────

class TestCustomColumns:
    def test_caller_columns_override_default(self, tmp_path):
        """Passing columns=[...] extracts only those named columns."""
        csv_file = _write_csv(
            tmp_path,
            f"{_HEADER}\n{_minimal_row(bbl='BBL1', address='ADDR1')}\n",
        )
        rows = _collect(csv_file, columns=["bbl", "address"])
        assert set(rows[0].keys()) == {"bbl", "address"}
        assert rows[0]["bbl"] == "BBL1"
        assert rows[0]["address"] == "ADDR1"


# ── 9. Non-UTF-8 bytes ─────────────────────────────────────────────────────────

class TestNonUtf8Bytes:
    def test_invalid_utf8_bytes_replaced_not_raised(self, tmp_path):
        """A file with invalid UTF-8 sequences is read without raising."""
        header_bytes = _HEADER.encode("utf-8") + b"\n"
        # 0xFF 0xFE are not valid UTF-8 — they appear in some legacy GIS exports
        bad_row = b"1000010001,26 BROADWAY\xff\xfe,MN," + b"x," * 29 + b"x\n"
        csv_file = _write_bytes(tmp_path, header_bytes + bad_row)
        # Must not raise — bad bytes become U+FFFD replacement characters
        rows = _collect(csv_file)
        assert len(rows) >= 1


# ── Unit tests for internal helpers ───────────────────────────────────────────

class TestSanitizeColumnName:
    def test_lowercases(self):
        assert _sanitize_column_name("BBL") == "bbl"

    def test_strips_whitespace(self):
        assert _sanitize_column_name("  bbl  ") == "bbl"

    def test_strips_null_byte(self):
        assert _sanitize_column_name("b\x00bl") == "bbl"

    def test_strips_zero_width_space(self):
        assert _sanitize_column_name("b\u200bbl") == "bbl"

    def test_strips_carriage_return(self):
        assert _sanitize_column_name("bbl\r") == "bbl"

    def test_nfkc_normalisation(self):
        # Fullwidth letters U+FF22 U+FF22 U+FF2C → 'BBL' → 'bbl'
        assert _sanitize_column_name("\uff22\uff22\uff2c") == "bbl"


class TestBuildColumnIndex:
    def test_maps_present_columns(self):
        idx, missing = _build_column_index(["bbl", "address", "borough"], ["bbl", "borough"])
        assert idx == {"bbl": 0, "borough": 2}
        assert missing == []

    def test_reports_missing_columns(self):
        idx, missing = _build_column_index(["bbl", "address"], ["bbl", "zipcode"])
        assert "zipcode" in missing
        assert "bbl" in idx

    def test_case_insensitive_matching(self):
        idx, missing = _build_column_index(["BBL", "ADDRESS"], ["bbl", "address"])
        assert idx == {"bbl": 0, "address": 1}
        assert missing == []

    def test_all_missing(self):
        idx, missing = _build_column_index(["foo", "bar"], ["bbl", "address"])
        assert idx == {}
        assert set(missing) == {"bbl", "address"}


# ── 10. Gzip & Zip In-Memory Decompression ───────────────────────────────────

class TestCompressedStreaming:
    def test_gzip_file_streaming(self, tmp_path):
        """A .gz compressed file is decompressed on-the-fly and streamed."""
        import gzip
        gz_file = tmp_path / "pluto_test.csv.gz"
        content = f"{_HEADER}\n{_minimal_row(bbl='GZ1')}\n{_minimal_row(bbl='GZ2')}\n"
        with gzip.open(gz_file, "wb") as f:
            f.write(content.encode("utf-8"))

        rows = _collect(gz_file)
        assert len(rows) == 2
        assert rows[0]["bbl"] == "GZ1"
        assert rows[1]["bbl"] == "GZ2"

    def test_zip_file_streaming(self, tmp_path):
        """A .zip archive containing a CSV is extracted directly from memory."""
        import zipfile
        zip_file = tmp_path / "pluto_test.zip"
        content = f"{_HEADER}\n{_minimal_row(bbl='ZIP1')}\n"
        with zipfile.ZipFile(zip_file, "w") as zf:
            zf.writestr("nyc_mappluto.csv", content)

        rows = _collect(zip_file)
        assert len(rows) == 1
        assert rows[0]["bbl"] == "ZIP1"


# ── 11. Stream Null-Byte and BOM Sanitization ─────────────────────────────────

class TestStreamSanitization:
    def test_null_bytes_in_data_cells_stripped(self, tmp_path):
        """Null bytes (\\0) in data rows are stripped before CSV parsing."""
        bad_data = f"{_HEADER}\n{_minimal_row(bbl='BBL\x00100', address='26\x00 BROADWAY')}\n"
        csv_file = _write_csv(tmp_path, bad_data)
        rows = _collect(csv_file)
        assert len(rows) == 1
        assert rows[0]["bbl"] == "BBL100"
        assert rows[0]["address"] == "26 BROADWAY"


# ── 12. Chunk-Level Checkpointing ────────────────────────────────────────────

class TestCheckpointing:
    def test_memory_checkpoint_tracker_records_progress(self, tmp_path):
        """MemoryCheckpointTracker records chunk index and processed rows."""
        from pipelines.pluto.extract import MemoryCheckpointTracker
        tracker = MemoryCheckpointTracker()

        data_rows = "\n".join(_minimal_row(bbl=str(i)) for i in range(25))
        csv_file = _write_csv(tmp_path, f"{_HEADER}\n{data_rows}\n")

        chunks = list(extract_pluto_chunks(csv_file, chunk_size=10, checkpoint_tracker=tracker))
        assert len(chunks) == 3

        cp = tracker.get_latest_checkpoint("pluto_pipeline", str(csv_file))
        assert cp is not None
        assert cp.chunk_index == 3
        assert cp.rows_processed == 25

    def test_resumes_from_target_chunk(self, tmp_path):
        """Resuming from chunk 2 skips chunk 1 and yields starting from chunk 2."""
        data_rows = "\n".join(_minimal_row(bbl=f"ROW_{i}") for i in range(30))
        csv_file = _write_csv(tmp_path, f"{_HEADER}\n{data_rows}\n")

        chunks = list(extract_pluto_chunks(csv_file, chunk_size=10, resume_from_chunk=2))
        assert len(chunks) == 2
        assert chunks[0][0]["bbl"] == "ROW_10"
        assert chunks[1][0]["bbl"] == "ROW_20"


# ── 13. Release Auditing & Checksum Verification ─────────────────────────────

class TestReleaseAuditing:
    def test_audit_local_file_sha256_match(self, tmp_path):
        """Local file audit identifies unchanged data when SHA-256 matches."""
        import hashlib
        from pipelines.pluto.extract import audit_source

        csv_file = _write_csv(tmp_path, f"{_HEADER}\n{_minimal_row()}\n")
        real_sha = hashlib.sha256(csv_file.read_bytes()).hexdigest()

        audit = audit_source(csv_file, expected_sha256=real_sha)
        assert audit.is_modified is False

        audit_diff = audit_source(csv_file, expected_sha256="different_hash")
        assert audit_diff.is_modified is True

    def test_unchanged_release_halts_when_configured(self, tmp_path):
        """halt_on_unchanged=True raises UnchangedDatasetError when auditing detects no change."""
        from unittest.mock import patch
        from pipelines.pluto.extract import AuditResult, UnchangedDatasetError

        csv_file = _write_csv(tmp_path, f"{_HEADER}\n{_minimal_row()}\n")

        mock_audit = AuditResult(source_uri=str(csv_file), is_modified=False, etag="TAG123")
        with patch("pipelines.pluto.extract.audit_source", return_value=mock_audit):
            with pytest.raises(UnchangedDatasetError):
                list(extract_pluto_chunks(csv_file, audit_etag="TAG123", halt_on_unchanged=True))

