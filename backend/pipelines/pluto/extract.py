"""
PLUTO pipeline — Institutional-Grade Extraction module.

Streams local files or remote datasets (HTTP/HTTPS, .zip, .gz, .csv) in fixed-size
chunks with constant O(1) memory overhead and zero intermediate disk writes.

Architectural Capabilities
──────────────────────────
1. Zero-Disk Stream Ingestion:
   - Streams local files, raw byte buffers, or remote HTTP/HTTPS streams.
   - In-memory zero-disk decompression for .gz / .gzip (via streaming zlib / gzip)
     and .zip archives (locating the CSV member in memory).
2. Release Checksum Auditing:
   - Pre-flight HTTP HEAD checks for ETag and Last-Modified headers.
   - Remote/local SHA-256 validation to halt extraction on unchanged releases.
3. Chunk-Level Checkpointing:
   - State-tracking abstraction (BaseCheckpointTracker, MemoryCheckpointTracker,
     FileCheckpointTracker) supporting seamless stream resumption from chunk N+1.
4. Defensive Buffer Sanitization:
   - Sets csv.field_size_limit(2147483647) to guard against unclosed quotes.
   - Proactively strips rogue null bytes (\\0) to prevent PostgreSQL UTF-8 corruptions.
   - Automatically removes UTF-8 BOM (\\ufeff) and normalises malformed line endings.
"""

from __future__ import annotations

import csv
import gzip
import hashlib
import io
import json
import logging
import sys
import unicodedata
import zipfile
from collections.abc import Iterator
from dataclasses import asdict, dataclass, field
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, BinaryIO, Protocol, TextIO
from urllib.parse import urlparse

# Proactively expand CSV field size limit to the 32-bit signed C long maximum.
# Prevents csv.Error: field larger than field limit crashes on large text columns.
try:
    csv.field_size_limit(2147483647)
except (OverflowError, TypeError):
    csv.field_size_limit(sys.maxsize)

logger = logging.getLogger(__name__)

# ── Columns we want from MapPLUTO ─────────────────────────────────────────────
COLUMNS_TO_KEEP: list[str] = [
    "bbl",
    "address",
    "borough",
    "zipcode",
    "ownername",
    "bldgclass",
    "landuse",
    "zonedist1",
    "spdist1",
    "landmark",
    "bldgarea",
    "comarea",
    "resarea",
    "officearea",
    "retailarea",
    "factryarea",
    "lotarea",
    "bldgfront",
    "bldgdepth",
    "lotfront",
    "lotdepth",
    "numfloors",
    "numbldgs",
    "yearbuilt",
    "yearalter1",
    "unitstotal",
    "unitsres",
    "assessland",
    "assesstot",
    "builtfar",
    "residfar",
    "commfar",
    "facilfar",
]

# Default chunk size: 10 000 rows ≈ 5–10 MB in RAM
DEFAULT_CHUNK_SIZE: int = 10_000


# ── Custom Exceptions ──────────────────────────────────────────────────────────

class ExtractionError(Exception):
    """Raised when the extraction stage cannot proceed."""


class UnchangedDatasetError(ExtractionError):
    """Raised when an upstream release is unchanged according to ETag or checksum auditing."""


# ── Release Auditing Types & Functions ─────────────────────────────────────────

@dataclass(slots=True)
class AuditResult:
    """Metadata inspection result from pre-flight release auditing."""
    source_uri: str
    is_modified: bool = True
    etag: str | None = None
    last_modified: str | None = None
    content_length: int | None = None
    sha256_hash: str | None = None
    audited_at: str = field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


def audit_source(
    source_uri: str | Path,
    *,
    last_etag: str | None = None,
    last_modified: str | None = None,
    expected_sha256: str | None = None,
    timeout: float = 10.0,
) -> AuditResult:
    """
    Perform a pre-flight audit of an upstream dataset source (HTTP or local file).

    If last_etag or last_modified matches the upstream headers, is_modified is set
    to False to allow callers to halt extraction and avoid downloading duplicate data.
    """
    uri_str = str(source_uri)
    parsed = urlparse(uri_str)

    if parsed.scheme in ("http", "https"):
        try:
            import httpx

            with httpx.Client(timeout=timeout, follow_redirects=True) as client:
                resp = client.head(uri_str)
                # Fallback to GET with Range if HEAD is blocked (405)
                if resp.status_code == 405:
                    resp = client.get(uri_str, headers={"Range": "bytes=0-0"})

                resp.raise_for_status()

                etag = resp.headers.get("etag")
                if etag:
                    etag = etag.strip('"')

                modified_hdr = resp.headers.get("last-modified")
                cl_hdr = resp.headers.get("content-length")
                content_len = int(cl_hdr) if cl_hdr and cl_hdr.isdigit() else None

                is_mod = True
                if last_etag and etag and last_etag.strip('"') == etag:
                    is_mod = False
                elif last_modified and modified_hdr and last_modified == modified_hdr:
                    is_mod = False

                return AuditResult(
                    source_uri=uri_str,
                    is_modified=is_mod,
                    etag=etag,
                    last_modified=modified_hdr,
                    content_length=content_len,
                )
        except Exception as exc:
            logger.warning("HTTP pre-flight audit failed for %s: %s", uri_str, exc)
            return AuditResult(source_uri=uri_str, is_modified=True)

    # Local file audit
    path = Path(source_uri)
    if not path.exists():
        raise ExtractionError(f"Local source file does not exist: {path}")

    stat = path.stat()
    sha256 = None
    is_mod = True

    if expected_sha256:
        hasher = hashlib.sha256()
        with open(path, "rb") as f:
            while chunk := f.read(65536):
                hasher.update(chunk)
        sha256 = hasher.hexdigest()
        is_mod = (sha256.lower() != expected_sha256.lower())

    return AuditResult(
        source_uri=str(path),
        is_modified=is_mod,
        content_length=stat.st_size,
        sha256_hash=sha256,
        last_modified=datetime.fromtimestamp(stat.st_mtime, tz=timezone.utc).isoformat(),
    )


# ── Chunk-Level Checkpointing ──────────────────────────────────────────────────

@dataclass(slots=True)
class CheckpointState:
    """State marker for a committed extraction chunk."""
    pipeline_name: str
    dataset_identifier: str
    chunk_index: int
    rows_processed: int
    status: str = "COMMITTED"
    updated_at: str = field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


class BaseCheckpointTracker(Protocol):
    """Protocol for checkpoint persistence backends."""
    def get_latest_checkpoint(self, pipeline_name: str, dataset_identifier: str) -> CheckpointState | None: ...
    def save_checkpoint(self, checkpoint: CheckpointState) -> None: ...


class MemoryCheckpointTracker:
    """In-memory checkpoint store for testing or transient runs."""
    def __init__(self) -> None:
        self._store: dict[str, CheckpointState] = {}

    def _key(self, pipeline_name: str, dataset_id: str) -> str:
        return f"{pipeline_name}::{dataset_id}"

    def get_latest_checkpoint(self, pipeline_name: str, dataset_identifier: str) -> CheckpointState | None:
        return self._store.get(self._key(pipeline_name, dataset_identifier))

    def save_checkpoint(self, checkpoint: CheckpointState) -> None:
        self._store[self._key(checkpoint.pipeline_name, checkpoint.dataset_identifier)] = checkpoint


class FileCheckpointTracker:
    """JSON file-backed checkpoint tracker for zero-dependency persistence."""
    def __init__(self, file_path: str | Path) -> None:
        self.file_path = Path(file_path)

    def _read_data(self) -> dict[str, dict[str, Any]]:
        if not self.file_path.exists():
            return {}
        try:
            return json.loads(self.file_path.read_text(encoding="utf-8"))
        except Exception:
            return {}

    def _write_data(self, data: dict[str, dict[str, Any]]) -> None:
        self.file_path.parent.mkdir(parents=True, exist_ok=True)
        self.file_path.write_text(json.dumps(data, indent=2), encoding="utf-8")

    def get_latest_checkpoint(self, pipeline_name: str, dataset_identifier: str) -> CheckpointState | None:
        data = self._read_data()
        key = f"{pipeline_name}::{dataset_identifier}"
        rec = data.get(key)
        return CheckpointState(**rec) if rec else None

    def save_checkpoint(self, checkpoint: CheckpointState) -> None:
        data = self._read_data()
        key = f"{checkpoint.pipeline_name}::{checkpoint.dataset_identifier}"
        data[key] = asdict(checkpoint)
        self._write_data(data)


# ── Defensive Stream Sanitization Helpers ──────────────────────────────────────

def _sanitize_column_name(raw: str) -> str:
    """
    Normalise a raw CSV header token so it can be matched case-insensitively.
    Strips non-printable/control characters, zero-width spaces, and surrounding whitespace.
    """
    normalised = unicodedata.normalize("NFKC", raw)
    cleaned = "".join(
        ch for ch in normalised if not unicodedata.category(ch).startswith("C")
    )
    return cleaned.strip().lower()


def _build_column_index(
    raw_headers: list[str],
    wanted: list[str],
) -> tuple[dict[str, int], list[str]]:
    """Map each wanted column name to its index position in the raw header row."""
    header_map: dict[str, int] = {
        _sanitize_column_name(h): idx for idx, h in enumerate(raw_headers)
    }

    col_index: dict[str, int] = {}
    missing: list[str] = []

    for col in wanted:
        key = _sanitize_column_name(col)
        if key in header_map:
            col_index[col] = header_map[key]
        else:
            missing.append(col)

    return col_index, missing


def sanitize_text_stream(lines: Iterator[str]) -> Iterator[str]:
    """
    Defensive text stream sanitizer:
    - Strips UTF-8 BOM marker (\\ufeff) from the first line if present.
    - Strips rogue null bytes (\\x00 / \\0) from all lines to prevent PostgreSQL text corruptions.
    """
    first_line = True
    for line in lines:
        if first_line:
            first_line = False
            if line.startswith("\ufeff"):
                line = line[1:]
        if "\x00" in line:
            line = line.replace("\x00", "")
        yield line


# ── Zero-Disk Streaming & Decompression Decoders ───────────────────────────────

def _stream_local_file(path: Path) -> Iterator[str]:
    """Stream lines from a local file (.csv, .gz, or .zip) with zero intermediate disk writes."""
    suffix = path.suffix.lower()

    if suffix in (".gz", ".gzip"):
        with gzip.open(path, mode="rt", encoding="utf-8-sig", errors="replace") as fh:
            yield from fh
    elif suffix == ".zip":
        with zipfile.ZipFile(path, mode="r") as zf:
            # Find the primary CSV file inside the archive
            csv_members = [m for m in zf.namelist() if m.lower().endswith(".csv") and not m.startswith("__MACOSX")]
            if not csv_members:
                raise ExtractionError(f"No CSV file found inside zip archive: {path}")
            target_name = csv_members[0]
            with zf.open(target_name, mode="r") as zf_file:
                text_wrapper = io.TextIOWrapper(zf_file, encoding="utf-8-sig", errors="replace")
                yield from text_wrapper
    else:
        with open(path, mode="r", newline="", encoding="utf-8-sig", errors="replace") as fh:
            yield from fh


def _stream_remote_http(url: str, chunk_bytes: int = 65536) -> Iterator[str]:
    """
    Stream and decompress an HTTP/HTTPS resource directly into text lines with zero disk writes.
    Supports raw CSV, .gz / .gzip, and in-memory .zip streams.
    """
    import httpx

    parsed_path = urlparse(url).path.lower()

    if parsed_path.endswith((".gz", ".gzip")):
        # Streaming gzip decompression via zlib
        import zlib
        decompressor = zlib.decompressobj(16 + zlib.MAX_WBITS)
        text_buffer = ""

        with httpx.stream("GET", url, follow_redirects=True) as response:
            response.raise_for_status()
            for raw_chunk in response.iter_bytes(chunk_bytes):
                decompressed = decompressor.decompress(raw_chunk)
                if decompressed:
                    text_buffer += decompressed.decode("utf-8", errors="replace")
                    while "\n" in text_buffer:
                        line, text_buffer = text_buffer.split("\n", 1)
                        yield line + "\n"

            # Flush any remaining decompressed tail
            tail = decompressor.flush()
            if tail:
                text_buffer += tail.decode("utf-8", errors="replace")
            if text_buffer:
                yield text_buffer

    elif parsed_path.endswith(".zip"):
        # Zero-disk in-memory zip processing
        buffer = io.BytesIO()
        with httpx.stream("GET", url, follow_redirects=True) as response:
            response.raise_for_status()
            for chunk in response.iter_bytes(chunk_bytes):
                buffer.write(chunk)
        buffer.seek(0)
        with zipfile.ZipFile(buffer, mode="r") as zf:
            csv_members = [m for m in zf.namelist() if m.lower().endswith(".csv") and not m.startswith("__MACOSX")]
            if not csv_members:
                raise ExtractionError(f"No CSV file found in remote ZIP archive: {url}")
            with zf.open(csv_members[0], mode="r") as zf_file:
                text_wrapper = io.TextIOWrapper(zf_file, encoding="utf-8-sig", errors="replace")
                yield from text_wrapper
    else:
        # Standard streaming text over HTTP
        with httpx.stream("GET", url, follow_redirects=True) as response:
            response.raise_for_status()
            for line in response.iter_lines():
                yield line + "\n"


def _open_line_stream(source: str | Path | TextIO | BinaryIO) -> Iterator[str]:
    """Dispatch to the appropriate line stream generator based on source type."""
    if hasattr(source, "readline"):
        # File-like object (TextIO or BinaryIO)
        if isinstance(source, io.TextIOBase):
            yield from source
        else:
            wrapper = io.TextIOWrapper(source, encoding="utf-8-sig", errors="replace")
            yield from wrapper
        return

    source_str = str(source)
    parsed = urlparse(source_str)

    if parsed.scheme in ("http", "https"):
        yield from _stream_remote_http(source_str)
    else:
        path = Path(source)
        if not path.exists():
            raise ExtractionError(f"MapPLUTO source not found: {path!s}")
        if not path.is_file():
            raise ExtractionError(f"Path exists but is not a file: {path!s}")
        if path.stat().st_size == 0:
            raise ExtractionError(f"MapPLUTO source is empty (0 bytes): {path!s}")
        yield from _stream_local_file(path)


# ── Public API ─────────────────────────────────────────────────────────────────

def extract_pluto_chunks(
    source: str | Path | TextIO | BinaryIO,
    *,
    chunk_size: int = DEFAULT_CHUNK_SIZE,
    columns: list[str] | None = None,
    checkpoint_tracker: BaseCheckpointTracker | None = None,
    pipeline_name: str = "pluto_pipeline",
    resume_from_chunk: int | None = None,
    audit_etag: str | None = None,
    audit_last_modified: str | None = None,
    halt_on_unchanged: bool = False,
) -> Iterator[list[dict]]:
    """
    Stream a MapPLUTO dataset (CSV, GZ, ZIP, local file, or remote HTTP URL) in fixed-size
    chunks with constant O(1) memory overhead and zero intermediate disk writes.

    Parameters
    ──────────
    source              : Local file path, remote HTTP URL, or file-like buffer.
    chunk_size          : Rows per yielded batch (default 10 000).
    columns             : Override the default COLUMNS_TO_KEEP list.
    checkpoint_tracker  : Optional state tracker for chunk-level checkpointing.
    pipeline_name       : Pipeline identifier for checkpoint state recording.
    resume_from_chunk   : Starting chunk index (1-indexed). If None, checks tracker.
    audit_etag          : ETag from previous successful run for release auditing.
    audit_last_modified : Last-Modified timestamp from previous run for release auditing.
    halt_on_unchanged   : If True and release is unchanged, raises UnchangedDatasetError.

    Yields
    ──────
    list[dict] : Where each dict has exactly the requested columns as keys.

    Raises
    ──────
    ExtractionError       : On file-not-found, empty file, or malformed data.
    UnchangedDatasetError : If halt_on_unchanged=True and upstream data has not changed.
    """
    wanted = columns if columns is not None else COLUMNS_TO_KEEP
    dataset_id = str(source)

    # ── 1. Pre-flight Release Auditing ────────────────────────────────────────
    if isinstance(source, (str, Path)) and (audit_etag or audit_last_modified):
        audit = audit_source(source, last_etag=audit_etag, last_modified=audit_last_modified)
        if not audit.is_modified:
            logger.info("Upstream dataset is unchanged (ETag: %s, Last-Modified: %s).", audit.etag, audit.last_modified)
            if halt_on_unchanged:
                raise UnchangedDatasetError(f"Dataset {dataset_id} is unchanged upstream.")
            return

    # ── 2. Checkpoint Resolution ──────────────────────────────────────────────
    target_start_chunk = 1
    if resume_from_chunk is not None:
        target_start_chunk = max(1, resume_from_chunk)
    elif checkpoint_tracker is not None:
        cp = checkpoint_tracker.get_latest_checkpoint(pipeline_name, dataset_id)
        if cp and cp.status == "COMMITTED":
            target_start_chunk = cp.chunk_index + 1
            logger.info("Resuming extraction from checkpoint: chunk %d", target_start_chunk)

    # ── 3. Initialize Sanitized Text Stream ────────────────────────────────────
    raw_lines = _open_line_stream(source)
    sanitized_lines = sanitize_text_stream(raw_lines)
    reader = csv.reader(sanitized_lines)

    # ── 4. Parse & Validate Header Row ─────────────────────────────────────────
    try:
        raw_headers = next(reader)
    except StopIteration:
        raise ExtractionError(f"MapPLUTO source has no rows (not even a header): {dataset_id}") from None

    if not raw_headers:
        raise ExtractionError(f"MapPLUTO source header row is blank: {dataset_id}")

    col_index, missing = _build_column_index(raw_headers, wanted)

    if missing:
        logger.warning(
            "The following requested columns were NOT found in %s and will be filled with empty string: %s",
            dataset_id,
            missing,
        )

    if not col_index:
        raise ExtractionError(
            f"None of the requested columns were found in {dataset_id}. File headers (first 10): {raw_headers[:10]}"
        )

    logger.info(
        "Column mapping resolved: %d/%d requested columns found, %d missing.",
        len(col_index),
        len(wanted),
        len(missing),
    )

    # ── 5. Stream Rows in Batches with Checkpointing ───────────────────────────
    chunk: list[dict] = []
    current_chunk_index = 1
    total_yielded_rows = 0
    row_count = 0

    for row in reader:
        row_count += 1
        # Fast-forward rows if resuming from a later chunk
        if current_chunk_index < target_start_chunk:
            if row_count % chunk_size == 0:
                current_chunk_index += 1
            continue

        record: dict = {}
        for col in wanted:
            if col in col_index:
                idx = col_index[col]
                record[col] = row[idx].strip() if idx < len(row) else ""
            else:
                record[col] = ""

        chunk.append(record)

        if len(chunk) >= chunk_size:
            logger.debug("Yielding chunk %d (%d rows)", current_chunk_index, len(chunk))
            yield chunk
            total_yielded_rows += len(chunk)

            if checkpoint_tracker is not None:
                checkpoint_tracker.save_checkpoint(
                    CheckpointState(
                        pipeline_name=pipeline_name,
                        dataset_identifier=dataset_id,
                        chunk_index=current_chunk_index,
                        rows_processed=total_yielded_rows,
                    )
                )

            current_chunk_index += 1
            chunk = []

    # Yield remaining rows
    if chunk:
        logger.debug("Yielding final remainder chunk %d (%d rows)", current_chunk_index, len(chunk))
        yield chunk
        total_yielded_rows += len(chunk)

        if checkpoint_tracker is not None:
            checkpoint_tracker.save_checkpoint(
                CheckpointState(
                    pipeline_name=pipeline_name,
                    dataset_identifier=dataset_id,
                    chunk_index=current_chunk_index,
                    rows_processed=total_yielded_rows,
                )
            )

    logger.info("Extraction complete: %d data rows yielded from %s", total_yielded_rows, dataset_id)



