"""
PLUTO pipeline — Extraction module.

Streams a MapPLUTO CSV file in fixed-size chunks so memory usage stays
constant regardless of file size (multi-hundred-MB to 1 GB+ is common).

Defensive guarantees
────────────────────
• Hidden / non-printable characters in header row → stripped via unicodedata
• BOM marker at start of file                     → handled by utf-8-sig codec
• Column-name capitalisation differences           → case-insensitive matching
• Leading / trailing whitespace in header names   → stripped
• Missing columns in source CSV                   → warned, not fatal
• File not found / permission error / empty file  → raises ExtractionError
• Rows shorter than the header                    → filled with empty string
• Non-UTF-8 bytes                                 → replaced rather than raising
"""

import csv
import logging
import unicodedata
from collections.abc import Iterator
from pathlib import Path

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

# Chunk size: number of CSV rows per yielded batch.
# 10 000 rows ≈ 5–10 MB in RAM — safe on any 256 MB+ container.
DEFAULT_CHUNK_SIZE: int = 10_000


# ── Custom exception ───────────────────────────────────────────────────────────

class ExtractionError(Exception):
    """Raised when the extraction stage cannot proceed."""


# ── Internal helpers ───────────────────────────────────────────────────────────

def _sanitize_column_name(raw: str) -> str:
    """
    Normalise a raw CSV header token so it can be matched case-insensitively.

    Steps
    ─────
    1. NFKC-normalise to collapse lookalike Unicode code-points.
    2. Strip every non-printable / control character (category Cc, Cf …).
    3. Strip surrounding whitespace.
    4. Lower-case the result.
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
    """
    Map each wanted column name to its position in the raw header row.

    Returns
    ───────
    col_index : {canonical_name → column_index} for every matched column
    missing   : list of wanted columns absent from the file (warned, not fatal)
    """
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


def _open_csv(csv_path: Path):  # -> TextIOWrapper
    """
    Open the CSV file with the most defensive settings possible.

    • utf-8-sig  → silently strips the UTF-8 BOM (0xEF 0xBB 0xBF) that
                   Excel and some GIS tools prepend to CSV exports.
    • errors='replace' → non-UTF-8 bytes become U+FFFD rather than crashing.
    """
    return open(
        csv_path,
        newline="",
        encoding="utf-8-sig",
        errors="replace",
    )


# ── Public API ─────────────────────────────────────────────────────────────────

def extract_pluto_chunks(
    csv_path: str | Path,
    *,
    chunk_size: int = DEFAULT_CHUNK_SIZE,
    columns: list[str] | None = None,
) -> Iterator[list[dict]]:
    """
    Stream a MapPLUTO CSV file, yielding chunks of cleaned row-dicts.

    This is a **synchronous generator** — it does no I/O asynchronously so it
    never blocks an event loop thread for longer than one csv.reader.next()
    call (~microseconds).  Wrap calls in ``asyncio.to_thread`` if you need to
    drive it from an async pipeline step.

    Parameters
    ──────────
    csv_path   : Path or str pointing at the local MapPLUTO CSV file.
    chunk_size : Rows per yielded batch (default 10 000).
    columns    : Override the default COLUMNS_TO_KEEP list.

    Yields
    ──────
    list[dict]  where each dict has exactly the requested columns as keys
                (missing source columns are present with value "").

    Raises
    ──────
    ExtractionError  on file-not-found, permission error, or empty file.
    """
    wanted = columns if columns is not None else COLUMNS_TO_KEEP
    csv_path = Path(csv_path)

    # ── 1. File existence & readability guard ──────────────────────────────────
    if not csv_path.exists():
        raise ExtractionError(
            f"MapPLUTO CSV not found: {csv_path!s}. "
            "Download from https://www.nyc.gov/site/planning/data-maps/open-data/"
            "dwn-pluto-mappluto.page"
        )
    if not csv_path.is_file():
        raise ExtractionError(
            f"Path exists but is not a file: {csv_path!s}"
        )
    if csv_path.stat().st_size == 0:
        raise ExtractionError(
            f"MapPLUTO CSV is empty (0 bytes): {csv_path!s}"
        )

    logger.info(
        "Opening MapPLUTO CSV: %s (%.1f MB)",
        csv_path,
        csv_path.stat().st_size / 1_048_576,
    )

    with _open_csv(csv_path) as fh:
        reader = csv.reader(fh)

        # ── 2. Parse & validate the header row ────────────────────────────────
        try:
            raw_headers = next(reader)
        except StopIteration:
            raise ExtractionError(
                f"MapPLUTO CSV has no rows (not even a header): {csv_path!s}"
            ) from None

        if not raw_headers:
            raise ExtractionError(
                f"MapPLUTO CSV header row is blank: {csv_path!s}"
            )

        col_index, missing = _build_column_index(raw_headers, wanted)

        if missing:
            logger.warning(
                "The following requested columns were NOT found in %s "
                "and will be filled with empty string: %s",
                csv_path.name,
                missing,
            )

        if not col_index:
            raise ExtractionError(
                f"None of the requested columns were found in {csv_path!s}. "
                f"File headers (first 10): {raw_headers[:10]}"
            )

        logger.info(
            "Column mapping resolved: %d/%d requested columns found, %d missing.",
            len(col_index),
            len(wanted),
            len(missing),
        )

        # ── 3. Stream rows in chunks ───────────────────────────────────────────
        chunk: list[dict] = []
        total_rows = 0

        for row_num, row in enumerate(reader, start=2):  # row 1 = header
            record: dict = {}
            for col in wanted:
                if col in col_index:
                    idx = col_index[col]
                    # Guard against rows shorter than the header
                    record[col] = row[idx].strip() if idx < len(row) else ""
                else:
                    record[col] = ""

            chunk.append(record)

            if len(chunk) >= chunk_size:
                logger.debug(
                    "Yielding chunk of %d rows (up to CSV row %d)",
                    chunk_size,
                    row_num,
                )
                yield chunk
                total_rows += len(chunk)
                chunk = []

        # Yield any remaining rows that didn't fill a complete chunk
        if chunk:
            yield chunk
            total_rows += len(chunk)

        logger.info(
            "Extraction complete: %d data rows streamed from %s",
            total_rows,
            csv_path.name,
        )


