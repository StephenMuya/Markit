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


