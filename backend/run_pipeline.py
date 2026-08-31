"""
run_pipeline.py - Manual end-to-end pipeline runner.

Usage (from the backend/ directory):
    python run_pipeline.py                         # full E2E run
    python run_pipeline.py --dry-run               # Extract + Transform only, no DB writes
    python run_pipeline.py --limit 2 --dry-run     # smoke test first 2 chunks
    python run_pipeline.py --limit 2 --show-sample # see a cleaned record sample
    python run_pipeline.py --chunk-size 50000      # custom chunk size

Phases:
    1. EXTRACT    - streams pluto_26v2.csv in fixed-size chunks
    2. TRANSFORM  - validates and cleans each chunk
    3. LOAD       - bulk-upserts clean records into PostgreSQL (skipped on --dry-run)
"""

import argparse
import asyncio
import json
import logging
import sys
import time
from pathlib import Path

# Make backend/ importable regardless of call location
sys.path.insert(0, str(Path(__file__).resolve().parent))

from pipelines.pluto.extract import ExtractionError, extract_pluto_chunks
from pipelines.pluto.transform import transform_pluto_chunk
from pipelines.pluto.load import load_pluto_chunk, load_dlq_chunk, LoadResult

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s  %(levelname)-8s  %(message)s",
    datefmt="%H:%M:%S",
)
log = logging.getLogger("pipeline")

W = 62

def header(title: str) -> None:
    print(f"\n{'=' * W}")
    print(f"  {title}")
    print(f"{'=' * W}")

def section(title: str) -> None:
    print(f"\n{'-' * W}")
    print(f"  {title}")
    print(f"{'-' * W}")


async def run(
    csv_path: Path,
    chunk_size: int,
    limit: int | None,
    show_sample: bool,
    dry_run: bool,
) -> None:

    header("PLUTO Pipeline  --  Extract -> Transform -> Load")
    print(f"  File       : {csv_path}")
    print(f"  Chunk size : {chunk_size:,} rows")
    print(f"  Chunk limit: {limit if limit else 'ALL'}")
    print(f"  Mode       : {'DRY RUN (no DB writes)' if dry_run else 'LIVE (writing to PostgreSQL)'}")

    # Running totals
    total_raw      = 0
    total_clean    = 0
    total_skipped  = 0
    total_errors   = 0
    total_inserted = 0
    total_updated  = 0
    total_bypassed = 0
    total_dlq      = 0
    total_load_err = 0
    chunks_done    = 0
    first_record   = None

    pipeline_start = time.perf_counter()

    # Set up DB session only if not dry-run
    session = None
    if not dry_run:
        from app.database import AsyncSessionLocal
        session = AsyncSessionLocal()

    try:
        section("PHASE 1 + 2 -- EXTRACT + TRANSFORM")

        try:
            extractor = extract_pluto_chunks(csv_path, chunk_size=chunk_size)
        except ExtractionError as exc:
            log.error("Extraction failed: %s", exc)
            sys.exit(1)

        for chunk_index, raw_chunk in enumerate(extractor, start=1):
            chunk_start = time.perf_counter()

            # --- TRANSFORM ---
            t_result = transform_pluto_chunk(raw_chunk)

            total_raw     += len(raw_chunk)
            total_clean   += len(t_result.clean_records)
            total_skipped += t_result.skipped_count
            total_errors  += t_result.error_count

            if first_record is None and t_result.clean_records:
                first_record = t_result.clean_records[0]

            # --- LOAD ---
            l_result = LoadResult()
            if not dry_run and session:
                if t_result.clean_records:
                    l_result = await load_pluto_chunk(session, t_result.clean_records)
                    total_inserted += l_result.inserted
                    total_updated  += l_result.updated
                    total_bypassed += l_result.bypassed
                    total_load_err += l_result.error_count

                if t_result.dlq_records:
                    persisted_dlq = await load_dlq_chunk(session, t_result.dlq_records)
                    total_dlq += persisted_dlq

            chunk_time = time.perf_counter() - chunk_start
            chunks_done += 1

            log.info(
                "Chunk %3d | raw=%6d | clean=%6d | skip=%d"
                + (" | ins=%6d | upd=%6d | byp=%6d" if not dry_run else "")
                + " | %.2fs",
                chunk_index,
                len(raw_chunk),
                len(t_result.clean_records),
                t_result.skipped_count,
                *([l_result.inserted, l_result.updated, l_result.bypassed] if not dry_run else []),
                chunk_time,
            )

            if limit and chunk_index >= limit:
                log.info("Chunk limit (%d) reached -- stopping early.", limit)
                break

    finally:
        if session:
            await session.close()

    total_time = time.perf_counter() - pipeline_start

    header("RESULTS SUMMARY")
    print(f"  Chunks processed    : {chunks_done:>10,}")
    print(f"  Raw rows read       : {total_raw:>10,}")
    print(f"  Clean records       : {total_clean:>10,}  OK")
    print(f"  Skipped (no BBL)    : {total_skipped:>10,}")
    print(f"  Transform errors    : {total_errors:>10,}")
    if not dry_run:
        print(f"  DB rows inserted    : {total_inserted:>10,}")
        print(f"  DB rows updated     : {total_updated:>10,}")
        print(f"  DB rows bypassed    : {total_bypassed:>10,}  (Zero-write unchanged)")
        print(f"  DB DLQ quarantined  : {total_dlq:>10,}  (Saved to pipeline_dlq)")
        print(f"  DB write errors     : {total_load_err:>10,}")

    print(f"  Data quality        : {(total_clean / total_raw * 100) if total_raw else 0:>9.3f}%")
    print(f"  Total time          : {total_time:>9.2f}s")
    print(f"  Throughput          : {int(total_raw / total_time):>10,} rows/sec")

    if show_sample and first_record:
        section("SAMPLE -- First cleaned record")
        print(json.dumps(first_record, indent=2, default=str))

    print()


def main() -> None:
    parser = argparse.ArgumentParser(description="Run the PLUTO Extract -> Transform -> Load pipeline.")
    parser.add_argument("--csv", default="../pluto_26v2.csv", help="Path to the MapPLUTO CSV file")
    parser.add_argument("--chunk-size", type=int, default=25_000, help="Rows per chunk (default: 25000)")
    parser.add_argument("--limit", type=int, default=None, help="Stop after N chunks")
    parser.add_argument("--show-sample", action="store_true", help="Print the first cleaned record as JSON")
    parser.add_argument("--dry-run", action="store_true", help="Run Extract + Transform only — skip DB writes")
    args = parser.parse_args()

    csv_path = Path(args.csv).resolve()
    if not csv_path.exists():
        print(f"ERROR: CSV not found at: {csv_path}")
        sys.exit(1)

    asyncio.run(run(csv_path, args.chunk_size, args.limit, args.show_sample, args.dry_run))


if __name__ == "__main__":
    main()
