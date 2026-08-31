"""
PLUTO pipeline — Transformation module.

Receives raw string-valued dictionaries from the extractor, validates them
through the PlutoProperty Pydantic model, and returns clean, typed records
ready for bulk database insertion.

Public API
──────────
    transform_pluto_chunk(raw_chunk)  →  TransformationResult

Helper functions (pure, independently testable)
────────────────────────────────────────────────
    _clean_bbl(val)    →  str (10-digit zero-padded) | None
    _clean_str(val)    →  str | None
    _clean_int(val)    →  int  (0 on empty / invalid)
    _clean_float(val)  →  float (0.0 on empty / invalid)
"""

import logging
from dataclasses import dataclass, field
from typing import Any, Optional

from pydantic import BaseModel, model_validator

logger = logging.getLogger(__name__)

# ── Column classification ─────────────────────────────────────────────────────
# Used by the model validator to apply the correct cleaner to every field.

STRING_COLUMNS: frozenset[str] = frozenset({
    "bbl", "address", "borough", "zipcode", "ownername",
    "bldgclass", "landuse", "zonedist1", "spdist1", "landmark",
})

INT_COLUMNS: frozenset[str] = frozenset({
    "numbldgs", "yearbuilt", "yearalter1", "unitstotal", "unitsres",
})

FLOAT_COLUMNS: frozenset[str] = frozenset({
    "bldgarea", "comarea", "resarea", "officearea", "retailarea", "factryarea",
    "lotarea", "bldgfront", "bldgdepth", "lotfront", "lotdepth",
    "numfloors", "assessland", "assesstot",
    "builtfar", "residfar", "commfar", "facilfar",
})


# ── Pure helper functions ─────────────────────────────────────────────────────

def _clean_bbl(val: Any) -> str | None:
    """
    Strip the decimal suffix that MapPLUTO writes ('4087860042.00000000')
    and zero-pad to exactly 10 characters.

    Returns None when val is empty / None — the caller must skip the record.
    """
    if val is None:
        return None
    s = str(val).strip()
    if not s:
        return None
    # Drop anything after a decimal point, keep only digit characters.
    digits = s.split(".")[0]
    if not digits.isdigit():
        return None
    return digits.zfill(10)


def _clean_str(val: Any) -> str | None:
    """
    Strip surrounding whitespace; return None for empty / whitespace-only values.
    """
    if val is None:
        return None
    s = str(val).strip()
    return s if s else None


def _clean_int(val: Any) -> int:
    """
    Convert a string like '1945' or '1945.00' to an integer.
    Returns 0 for None, empty strings, or any unparseable value.
    """
    if val is None:
        return 0
    s = str(val).strip()
    if not s:
        return 0
    try:
        return int(float(s))
    except (ValueError, OverflowError):
        return 0


def _clean_float(val: Any) -> float:
    """
    Convert a string like '24.6700000' to a float.
    Returns 0.0 for None, empty strings, or any unparseable value.
    """
    if val is None:
        return 0.0
    s = str(val).strip()
    if not s:
        return 0.0
    try:
        return float(s)
    except (ValueError, OverflowError):
        return 0.0


# ── Pydantic model ────────────────────────────────────────────────────────────

class PlutoProperty(BaseModel):
    """
    Validated, typed representation of one MapPLUTO tax-lot record.

    The model_validator intercepts the raw dictionary before field assignment
    and applies the appropriate cleaner to each column.
    """

    # 1. Identification & Location
    bbl: str
    address: Optional[str] = None
    borough: Optional[str] = None
    zipcode: Optional[str] = None
    ownername: Optional[str] = None

    # 2. Classification & Zoning
    bldgclass: Optional[str] = None
    landuse: Optional[str] = None
    zonedist1: Optional[str] = None
    spdist1: Optional[str] = None
    landmark: Optional[str] = None

    # 3. Building & Lot Dimensions
    bldgarea: float = 0.0
    comarea: float = 0.0
    resarea: float = 0.0
    officearea: float = 0.0
    retailarea: float = 0.0
    factryarea: float = 0.0
    lotarea: float = 0.0
    bldgfront: float = 0.0
    bldgdepth: float = 0.0
    lotfront: float = 0.0
    lotdepth: float = 0.0

    # 4. Characteristics & History
    numfloors: float = 0.0
    numbldgs: int = 0
    yearbuilt: int = 0
    yearalter1: int = 0
    unitstotal: int = 0
    unitsres: int = 0

    # 5. Financials & Air Rights
    assessland: float = 0.0
    assesstot: float = 0.0
    builtfar: float = 0.0
    residfar: float = 0.0
    commfar: float = 0.0
    facilfar: float = 0.0

    @model_validator(mode="before")
    @classmethod
    def clean_raw_dict(cls, data: Any) -> Any:
        """
        Sanitize the raw extractor dictionary before Pydantic enforces types.

        Processing order
        ────────────────
        1. BBL: strip decimal suffix, zero-pad to 10 digits.
        2. String fields: strip whitespace, None for empty values.
        3. Integer fields: parse via int(float()), default 0.
        4. Float fields: parse via float(), default 0.0.
        """
        if not isinstance(data, dict):
            return data

        cleaned: dict[str, Any] = {}

        # String fields (includes BBL)
        for col in STRING_COLUMNS:
            raw = data.get(col)
            if col == "bbl":
                cleaned["bbl"] = _clean_bbl(raw)
            else:
                cleaned[col] = _clean_str(raw)

        # Integer fields
        for col in INT_COLUMNS:
            cleaned[col] = _clean_int(data.get(col))

        # Float fields
        for col in FLOAT_COLUMNS:
            cleaned[col] = _clean_float(data.get(col))

        return cleaned


# ── Result type ───────────────────────────────────────────────────────────────

@dataclass
class TransformationResult:
    """
    Returned by transform_pluto_chunk.

    Attributes
    ──────────
    clean_records  : Records that passed validation — ready for bulk INSERT.
    skipped_count  : Records dropped because BBL was empty/unparseable.
    error_count    : Records dropped due to other Pydantic validation errors.
    """
    clean_records: list[dict] = field(default_factory=list)
    skipped_count: int = 0
    error_count: int = 0


# ── Public function ───────────────────────────────────────────────────────────

def transform_pluto_chunk(raw_chunk: list[dict]) -> TransformationResult:
    """
    Transform and validate one chunk of raw extractor dictionaries.

    Records with an empty or unparseable BBL are counted as skipped.
    Records that fail any other Pydantic validation are counted as errors.
    Both categories are excluded from clean_records.

    Args:
        raw_chunk: List of raw string dicts from extract_pluto_chunks.

    Returns:
        TransformationResult with clean_records, skipped_count, error_count.
    """
    result = TransformationResult()

    for raw_record in raw_chunk:
        # Pre-flight: check BBL before handing to Pydantic
        raw_bbl = raw_record.get("bbl", "")
        if not _clean_bbl(raw_bbl):
            logger.warning(
                "Skipping record with empty/invalid BBL: %r",
                raw_bbl,
            )
            result.skipped_count += 1
            continue

        try:
            valid = PlutoProperty(**raw_record)
            result.clean_records.append(valid.model_dump())
        except ValueError as exc:
            logger.warning(
                "Skipping record (BBL=%r) — validation error: %s",
                raw_record.get("bbl"),
                exc,
            )
            result.error_count += 1

    return result
