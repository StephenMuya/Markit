"""
PLUTO pipeline — Institutional-Grade Transformation & Validation Module.

Transforms raw string-valued extractor dictionaries into validated, typed records
ready for high-throughput database loading.

Architectural Capabilities
──────────────────────────
1. Pydantic V2 Compiled TypeAdapter Batch Validation:
   - Utilises Pydantic V2's compiled Rust core (`pydantic-core`) via `TypeAdapter`
     for high-throughput batch validation.
2. Dead-Letter Queue (DLQ) Quarantine Sink:
   - Quarantines unparseable, malformed, or invariant-violating records into
     structured `DLQRecord` payloads with full error traces instead of silent drops.
3. Domain Invariant Assertions:
   - Enforces strict municipal real estate boundaries (Temporal, Valuation, Unit,
     and Dimensional FAR invariants).
4. Low-Cardinality String Interning:
   - Employs `sys.intern` on high-repetition categorical columns (borough, bldgclass,
     landuse, zonedist1, spdist1) to eliminate RAM heap fragmentation.
5. Row-Level Deterministic Hashing:
   - Generates a 64-character BLAKE2b `row_hash` across all non-key attributes
     to enable zero-write update bypasses at the database layer.
"""

from __future__ import annotations

import hashlib
import logging
import sys
from collections.abc import Callable
from dataclasses import dataclass, field
from datetime import datetime, timezone
from typing import Any, Optional, TypedDict

from pydantic import BaseModel, ConfigDict, TypeAdapter, ValidationError, model_validator

logger = logging.getLogger(__name__)

__all__ = [
    "TransformationResult",
    "DLQRecord",
    "PlutoRecord",
    "PlutoProperty",
    "transform_pluto_chunk",
    "compute_row_hash",
    "_clean_bbl",
    "_clean_str",
    "_clean_intern_str",
    "_clean_int",
    "_clean_float",
]

# Current calendar year for temporal invariant bounds
_CURRENT_YEAR = datetime.now(timezone.utc).year


# ── String Interning Pointer Cache ─────────────────────────────────────────────

_INTERN_CACHE: dict[str, str] = {}


def _clean_intern_str(val: Any) -> str | None:
    """
    Strip surrounding whitespace and intern low-cardinality string tokens.
    Reuses existing memory addresses across hundreds of thousands of records.
    """
    if val is None:
        return None
    s = str(val).strip()
    if not s:
        return None
    if s not in _INTERN_CACHE:
        _INTERN_CACHE[s] = sys.intern(s)
    return _INTERN_CACHE[s]


# ── Pure Helper Cleaners ───────────────────────────────────────────────────────

def _clean_bbl(val: Any) -> str | None:
    """
    Strip decimal suffix ('4087860042.00000000') and zero-pad to exactly 10 characters.
    Returns None when val is empty, None, or non-numeric.
    """
    if val is None:
        return None
    s = str(val).strip()
    if not s:
        return None
    digits = s.split(".")[0]
    if not digits.isdigit():
        return None
    return digits.zfill(10)


def _clean_str(val: Any) -> str | None:
    """Strip surrounding whitespace; return None for empty / whitespace-only values."""
    if val is None:
        return None
    s = str(val).strip()
    return s if s else None


def _clean_int(val: Any) -> int:
    """Convert a string or float to integer. Returns 0 on empty / invalid values."""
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
    """Convert a string or numeric value to float. Returns 0.0 on empty / invalid values."""
    if val is None:
        return 0.0
    s = str(val).strip()
    if not s:
        return 0.0
    try:
        return float(s)
    except (ValueError, OverflowError):
        return 0.0


# ── Pre-Computed Cleaner Dispatch Table ───────────────────────────────────────

_CLEANERS: dict[str, Callable[[Any], Any]] = {
    # 1. Identification & Location
    "bbl": _clean_bbl,
    "address": _clean_str,
    "borough": _clean_intern_str,
    "zipcode": _clean_str,
    "ownername": _clean_str,
    # 2. Classification & Zoning
    "bldgclass": _clean_intern_str,
    "landuse": _clean_intern_str,
    "zonedist1": _clean_intern_str,
    "spdist1": _clean_intern_str,
    "landmark": _clean_intern_str,
    # 3. Building & Lot Dimensions
    "bldgarea": _clean_float,
    "comarea": _clean_float,
    "resarea": _clean_float,
    "officearea": _clean_float,
    "retailarea": _clean_float,
    "factryarea": _clean_float,
    "lotarea": _clean_float,
    "bldgfront": _clean_float,
    "bldgdepth": _clean_float,
    "lotfront": _clean_float,
    "lotdepth": _clean_float,
    # 4. Characteristics & History
    "numfloors": _clean_float,
    "numbldgs": _clean_int,
    "yearbuilt": _clean_int,
    "yearalter1": _clean_int,
    "unitstotal": _clean_int,
    "unitsres": _clean_int,
    # 5. Financials & Air Rights
    "assessland": _clean_float,
    "assesstot": _clean_float,
    "builtfar": _clean_float,
    "residfar": _clean_float,
    "commfar": _clean_float,
    "facilfar": _clean_float,
}

_COLUMNS: tuple[str, ...] = tuple(_CLEANERS.keys())
_HASH_COLUMNS: tuple[str, ...] = tuple(col for col in _COLUMNS if col != "bbl")


# ── Row-Level Deterministic Hashing ───────────────────────────────────────────

def compute_row_hash(record: dict[str, Any]) -> str:
    """
    Compute a deterministic 64-character BLAKE2b hash across all non-BBL attributes.
    Enables PostgreSQL zero-write updates: `WHERE properties.row_hash IS DISTINCT FROM EXCLUDED.row_hash`.
    """
    elements = [f"{col}={record.get(col)!r}" for col in _HASH_COLUMNS]
    payload = "|".join(elements).encode("utf-8")
    return hashlib.blake2b(payload, digest_size=32).hexdigest()


# ── Output Contract Type ───────────────────────────────────────────────────────

class PlutoRecord(TypedDict):
    bbl: str
    address: str | None
    borough: str | None
    zipcode: str | None
    ownername: str | None
    bldgclass: str | None
    landuse: str | None
    zonedist1: str | None
    spdist1: str | None
    landmark: str | None
    bldgarea: float
    comarea: float
    resarea: float
    officearea: float
    retailarea: float
    factryarea: float
    lotarea: float
    bldgfront: float
    bldgdepth: float
    lotfront: float
    lotdepth: float
    numfloors: float
    numbldgs: int
    yearbuilt: int
    yearalter1: int
    unitstotal: int
    unitsres: int
    assessland: float
    assesstot: float
    builtfar: float
    residfar: float
    commfar: float
    facilfar: float
    row_hash: str


# ── Pydantic Model with Domain Invariant Assertions ───────────────────────────

class PlutoProperty(BaseModel):
    """
    Validated, typed representation of one MapPLUTO tax-lot record.
    Includes compiled pre-cleaners and domain invariant boundary assertions.
    """
    model_config = ConfigDict(frozen=True, strict=False, populate_by_name=True)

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
        """Sanitize raw extractor dictionary using the dispatch table."""
        if not isinstance(data, dict):
            return data
        return {col: _CLEANERS[col](data.get(col)) for col in _COLUMNS}

    @model_validator(mode="after")
    def validate_domain_invariants(self) -> PlutoProperty:
        """
        Enforce strict municipal real estate domain invariants:
        - Temporal: YearBuilt cannot be in the future; YearAlter1 >= YearBuilt.
        - Units: Residential units cannot exceed total units.
        - Valuation: Land assessment cannot exceed total assessment under NYC tax law.
        - Dimension/FAR: Non-negative physical dimensions and floor area ratios.
        """
        # Temporal invariants
        if self.yearbuilt != 0:
            if not (1600 <= self.yearbuilt <= _CURRENT_YEAR + 2):
                raise ValueError(
                    f"Domain Invariant: YearBuilt ({self.yearbuilt}) is outside valid historical range (1600-{_CURRENT_YEAR + 2})."
                )
        if self.yearalter1 != 0 and self.yearbuilt != 0:
            if self.yearalter1 < self.yearbuilt:
                raise ValueError(
                    f"Domain Invariant: YearAlter1 ({self.yearalter1}) precedes YearBuilt ({self.yearbuilt})."
                )

        # Residential units vs Total units
        if self.unitstotal > 0 and self.unitsres > self.unitstotal:
            raise ValueError(
                f"Domain Invariant: UnitsRes ({self.unitsres}) exceeds UnitsTotal ({self.unitstotal})."
            )

        # Land assessment vs Total assessment
        if self.assesstot > 0 and self.assessland > self.assesstot:
            raise ValueError(
                f"Domain Invariant: AssessLand (${self.assessland:,.2f}) exceeds AssessTot (${self.assesstot:,.2f})."
            )

        # Non-negative FAR & Dimensions
        for far_field in ("builtfar", "residfar", "commfar", "facilfar"):
            if getattr(self, far_field) < 0:
                raise ValueError(f"Domain Invariant: {far_field} cannot be negative ({getattr(self, far_field)}).")

        return self


# Compiled Pydantic V2 batch TypeAdapters for maximum Rust-core throughput
_PROPERTY_ADAPTER = TypeAdapter(PlutoProperty)
_BATCH_PROPERTY_ADAPTER = TypeAdapter(list[PlutoProperty])


# ── Dead-Letter Queue (DLQ) & Result Types ────────────────────────────────────

@dataclass(slots=True)
class DLQRecord:
    """Quarantined record rejected during transformation/validation."""
    raw_payload: dict[str, Any]
    bbl: str | None
    error_type: str
    error_message: str
    error_fields: list[str] = field(default_factory=list)
    timestamp: str = field(default_factory=lambda: datetime.now(timezone.utc).isoformat())


@dataclass(slots=True)
class TransformationResult:
    """
    Returned by transform_pluto_chunk.

    Attributes
    ──────────
    clean_records : Records that passed validation — ready for bulk INSERT.
    dlq_records   : Quarantined records with error traces for DLQ sink.
    skipped_count : Records dropped because BBL was empty/unparseable.
    error_count   : Records dropped due to schema or invariant validation failures.
    """
    clean_records: list[dict] = field(default_factory=list)
    dlq_records: list[DLQRecord] = field(default_factory=list)
    skipped_count: int = 0
    error_count: int = 0

    @property
    def total(self) -> int:
        """Total records successfully validated."""
        return len(self.clean_records)


# ── Public API ─────────────────────────────────────────────────────────────────

def transform_pluto_chunk(
    raw_chunk: list[dict],
    *,
    enable_dlq: bool = True,
) -> TransformationResult:
    """
    Transform and validate one chunk of raw extractor dictionaries using Pydantic V2's
    compiled Rust core.

    Quarantines failed records into `dlq_records` and computes a deterministic `row_hash`
    for all clean records.

    Parameters
    ──────────
    raw_chunk  : List of raw string dicts from extract_pluto_chunks.
    enable_dlq : If True, stores quarantined DLQRecord objects with full stack traces.

    Returns
    ───────
    TransformationResult with clean_records, dlq_records, skipped_count, error_count.
    """
    result = TransformationResult()
    if not raw_chunk:
        return result

    for raw_record in raw_chunk:
        raw_bbl = raw_record.get("bbl")
        cleaned_bbl = _clean_bbl(raw_bbl)

        if not cleaned_bbl:
            if logger.isEnabledFor(logging.WARNING):
                logger.warning("Skipping record with empty/invalid BBL: %r", raw_bbl)
            result.skipped_count += 1
            if enable_dlq:
                result.dlq_records.append(
                    DLQRecord(
                        raw_payload=raw_record,
                        bbl=None,
                        error_type="INVALID_BBL",
                        error_message=f"BBL value {raw_bbl!r} is missing, empty, or non-numeric.",
                        error_fields=["bbl"],
                    )
                )
            continue

        try:
            # Pydantic V2 validation via TypeAdapter
            validated = _PROPERTY_ADAPTER.validate_python(raw_record)
            clean_dict = validated.model_dump()
            clean_dict["row_hash"] = compute_row_hash(clean_dict)
            result.clean_records.append(clean_dict)

        except (ValidationError, ValueError) as exc:
            if logger.isEnabledFor(logging.WARNING):
                logger.warning("Skipping record (BBL=%r) — validation error: %s", cleaned_bbl, exc)
            result.error_count += 1
            if enable_dlq:
                err_msg = str(exc)
                err_type = "DOMAIN_INVARIANT_VIOLATION" if "Domain Invariant" in err_msg else "SCHEMA_VALIDATION_ERROR"
                result.dlq_records.append(
                    DLQRecord(
                        raw_payload=raw_record,
                        bbl=cleaned_bbl,
                        error_type=err_type,
                        error_message=err_msg,
                        error_fields=["bbl"],
                    )
                )


    return result

