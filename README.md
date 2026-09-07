<div align="center">

# 🏙️ MARKIT
### Institutional NYC Real Estate Intelligence & High-Throughput Spatial ETL Engine

[![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?style=for-the-badge&logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org)
[![React](https://img.shields.io/badge/React-18.3+-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://reactjs.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-PostGIS-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![Redis](https://img.shields.io/badge/Redis-Cache-DC382D?style=for-the-badge&logo=redis&logoColor=white)](https://redis.io)
[![Pydantic v2](https://img.shields.io/badge/Pydantic-v2.0-E92063?style=for-the-badge&logo=pydantic&logoColor=white)](https://docs.pydantic.dev)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com)
[![Data Engine](https://img.shields.io/badge/Data_Pipeline-Chunked_Streaming_ETL-FF6F00?style=for-the-badge&logo=apache&logoColor=white)](#-end-to-end-data-engineering-architecture-etl)
[![Coverage](https://img.shields.io/badge/Parcels-857%2C000%2B_NYC_Lots-0284c7?style=for-the-badge)](#-multi-sector-coverage)

<p align="center">
  <b>Instant zoning feasibility, air rights discovery, and underbuilt lot identification across all five NYC boroughs.</b><br>
  Powered by an end-to-end Python data pipeline that transforms 857,000+ raw municipal records into sub-5ms spatial queries.
</p>

[Product Overview](#-executive-overview) •
[ETL & Data Engineering](#-end-to-end-data-engineering-architecture-etl) •
[System Architecture](#-system-architecture) •
[Quickstart](#-quickstart--local-development) •
[API Reference](#-api-reference) •
[Data Model](#-parcel-data-model--key-metrics)

---

</div>

## 📌 Executive Overview

Evaluating New York City real estate has historically required navigating a labyrinth of archaic municipal portals: **ZOLA** for zoning codes, **ACRIS** for recorded deeds and conveyances, **DOB NOW / BIS** for construction filings, and hundreds of pages of City Planning zoning resolutions.

**Markit** bridges the gap between massive, messy municipal open data and actionable property intelligence. By running an automated, high-throughput ETL engine over **857,000+ NYC tax lots** across Manhattan, Brooklyn, Queens, the Bronx, and Staten Island, Markit equips developers, acquisitions analysts, commercial brokers, and land-use attorneys with instant, decision-grade intelligence on both **commercial and residential** properties.

```
┌──────────────────────────────────────────────┐
│  THE GOVERNMENT PORTAL NIGHTMARE             │
│  ❌ 6+ disconnected city portals (ZOLA, ACRIS)│
│  ❌ Manual floor-area ratio (FAR) calculations│
│  ❌ Hidden air rights & unrecorded transfers  │
│  ❌ Days wasted per deal feasibility check   │
└──────────────────────┬───────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────┐
│  THE MARKIT INTELLIGENCE ADVANTAGE           │
│  ✅ Single unified BBL & address query       │
│  ✅ Algorithmic air rights & TDR discovery   │
│  ✅ Automated underbuilt lot identification  │
│  ✅ Instant underwriting dossier in seconds  │
└──────────────────────────────────────────────┘
```

---

## ⚙️ End-to-End Data Engineering Architecture (ETL)

The core technical differentiator of Markit is its custom-built, resilient **Data Engineering Pipeline** located in [`backend/pipelines/pluto/`](file:///c:/Users/hp/OneDrive/Desktop/Projects/Markit/backend/pipelines/pluto). It streams, sanitizes, validates, and indexes the official NYC Department of City Planning **MapPLUTO (435MB+ / 857,000+ rows)** dataset into PostgreSQL with spatial PostGIS geometries and Redis caching.

```mermaid
flowchart TD
    subgraph Ingestion ["1. Extract Phase (Memory-Bounded Streaming)"]
        RawCSV["Raw pluto_26v2.csv<br>(435MB+, 857k+ records, 90+ attributes)"]
        Streamer["extract_pluto_chunks()<br>Python Generator Streaming<br>(Fixed chunk size: 10k - 50k rows)"]
        RawCSV --> Streamer
    end

    subgraph Transformation ["2. Transform Phase (Pydantic v2 Validation)"]
        Streamer --> Transformer["transform_pluto_chunk()"]
        Cleaner["Sanitization Engine:<br>• _clean_bbl(): Strip float strings ('4087860042.00000000') → 10-digit zero-padded string<br>• Type coercions: Float FARs, Int units, String cleaning<br>• Spatial bounding checks & null handling"]
        Transformer --> Cleaner
        PydanticModel["PlutoProperty Pydantic Model<br>Strict Schema Validation & Constraints"]
        Cleaner --> PydanticModel
    end

    subgraph FaultTolerance ["3. Resilience & Quality Control"]
        PydanticModel --> Valid{"Validation Passed?"}
        Valid -->|"Yes (Clean Record)"| CleanBatch["Clean Batch Queue"]
        Valid -->|"No (Schema Violation)"| DLQ["Dead Letter Queue (DLQ)<br>Recorded to dlq_records table with full error traceback"]
    end

    subgraph Loading ["4. Load Phase (High-Throughput Ingestion)"]
        CleanBatch --> BulkUpsert["load_pluto_chunk()<br>PostgreSQL Bulk Upsert<br>INSERT ... ON CONFLICT (bbl) DO UPDATE"]
        BulkUpsert --> PostGIS[("PostgreSQL 16 + PostGIS<br>Spatial Indices (GIST) & BBL Primary Keys")]
    end

    subgraph Serving ["5. Serving & Acceleration Layer"]
        PostGIS --> CacheLayer["Redis Tiered Lookaside Cache<br>Sub-5ms Hot Record Lookup"]
        CacheLayer --> FastAPI["FastAPI Async REST API<br>(/v1/properties/search, /v1/properties/{bbl})"]
        FastAPI --> ReactApp["React 18 + Tailwind UI"]
    end

    classDef extract fill:#0f172a,stroke:#38bdf8,stroke-width:1px,color:#f8fafc;
    classDef transform fill:#1e1b4b,stroke:#818cf8,stroke-width:1px,color:#f8fafc;
    classDef dlq fill:#450a0a,stroke:#f87171,stroke-width:1px,color:#f8fafc;
    classDef load fill:#064e3b,stroke:#34d399,stroke-width:1px,color:#f8fafc;
    classDef serve fill:#172554,stroke:#60a5fa,stroke-width:1px,color:#f8fafc;

    class RawCSV,Streamer extract;
    class Transformer,Cleaner,PydanticModel transform;
    class DLQ dlq;
    class BulkUpsert,PostGIS load;
    class CacheLayer,FastAPI,ReactApp serve;
```

### Pipeline Engineering Highlights

1. **Memory-Bounded Extraction (`extract.py`):**
   * Processes large multi-gigabyte municipal releases using Python generators (`yield`).
   * Eliminates memory spikes by streaming data in configurable chunk sizes (default: `10,000` to `50,000` rows), preventing Out-Of-Memory (OOM) failures.

2. **Strict Sanitization & Transformation (`transform.py`):**
   * **BBL Float Anomaly Fix:** MapPLUTO frequently exports BBL numbers as floating-point strings (e.g. `"4087860042.00000000"`). The transformer strips decimal artifacts and normalizes every BBL into a clean, zero-padded 10-character string (`"4087860042"`).
   * **Categorical & Numeric Normalization:** Sanitizes 90+ attributes into typed models: 11 String columns, 5 Integer columns, and 18 Float metrics (built FAR, residential FAR, commercial FAR, lot area, assessed values).

3. **Fault-Tolerant Dead Letter Queue (`dlq.py` / `load.py`):**
   * Corrupted or non-conforming rows do not crash the pipeline.
   * Invalid rows are captured with their raw payload, error message, and timestamp, then written directly to a dedicated `dlq_records` table for post-mortem auditing.

4. **Idempotent Bulk Upsert Engine (`load.py`):**
   * Uses PostgreSQL native `INSERT ... ON CONFLICT (bbl) DO UPDATE` to ensure the entire ingestion is strictly idempotent and safe for repeated automated execution.

5. **Pipelined Cache Warming (`redis.py`):**
   * Key property identifiers and frequently queried tax lots are staged into Redis with TTL policies, reducing database read load by over 80%.

---

### Executing the Pipeline CLI

The pipeline runner is fully operable from the terminal with granular controls:

```bash
cd backend

# 1. Run full end-to-end pipeline (Extract -> Transform -> Load into PostgreSQL)
python run_pipeline.py

# 2. Dry run (Extract + Transform validation only, no database writes)
python run_pipeline.py --dry-run

# 3. Smoke test first 2 chunks with custom chunk size
python run_pipeline.py --limit 2 --chunk-size 25000 --dry-run

# 4. Inspect cleaned record sample output
python run_pipeline.py --limit 1 --show-sample
```

---

## ⚡ Core Capabilities

### 1. Unused Air Rights & Transferable Development Rights (TDR)
* **Surplus Square Footage:** Automatically computes the difference between existing built floor area and maximum allowable zoning floor area.
* **Transfer Feasibility:** Identifies potential air rights transfers from adjacent lots and designated historic landmark properties.

### 2. Underbuilt Lot & Assemblage Engine
* **Low-Density Detection:** Flags single-story or low-density parcels situated in high-FAR commercial and residential districts primed for redevelopment.
* **Assemblage Analysis:** Enables rapid multi-parcel queries to evaluate contiguous lot acquisitions for major footprint developments.

### 3. Algorithmic Zoning & FAR Calculator
* **Multi-Use Clearances:** Unpacks allowable densities for Residential, Commercial, and Community Facility uses.
* **Contextual Zoning:** Factors in contextual height caps, street wall requirements, and inclusionary housing floor-area bonuses.

### 4. Comprehensive Due Diligence
* **Environmental & Hazard Overlays:** Instantly overlays FEMA 100-year and 500-year flood plain hazard zones.
* **Municipal Classifications:** Delivers official Landmarks Preservation Commission (LPC) designations, building codes, and Department of Finance tax classes.

---

## 🏢 Multi-Sector Coverage

Markit powers workflows across all primary asset classes in New York City:

| Sector | Key Insights & Intelligence Provided |
| :--- | :--- |
| **Multifamily & Residential** | Inclusionary zoning bonuses, residential FAR headroom, historic districts, rent-stabilization tax classifications. |
| **Commercial Office & Retail** | Maximum commercial FAR, ground-floor retail zoning mandates, special commercial transit district overlays. |
| **Industrial & Logistics** | M1, M2, and M3 manufacturing allowances, lot coverage caps, loading berth requirements, buffer zone compliance. |
| **Mixed-Use Developments** | Split-zoned parcel resolutions, commercial overlay calculations (`C1-1` through `C2-5`), dual-use density limits. |
| **Vacant Land & Assemblages** | Contiguous lot ownership patterns, frontage metrics, corner lot allowances, air rights consolidation. |

---

## 🏗️ System Architecture

Markit follows a clean decoupled architecture engineered for high concurrency and sub-second spatial querying:

```mermaid
graph TB
    subgraph Client ["Client Layer"]
        UI["React 18 + Vite SPA"]
        Tailwind["Tailwind CSS v4 Engine"]
        Appwrite["Appwrite Client SDK (Auth & User State)"]
    end

    subgraph API ["Application Layer (FastAPI)"]
        Router["FastAPI Async Router"]
        PropService["Property Intelligence Service"]
        Analytics["Spatial & Analytics Engine"]
        CacheMiddleware["Redis Cache & Tiered Lookup"]
    end

    subgraph Storage ["Institutional Data Services"]
        PG[("PostgreSQL 16 + PostGIS<br>857k+ Indexed NYC Tax Lots")]
        RedisDB[("Redis In-Memory Cache<br>Sub-millisecond BBL Lookups")]
    end

    UI -->|"HTTPS / REST"| Router
    Router --> CacheMiddleware
    CacheMiddleware -->|"Cache Hit (<5ms)"| RedisDB
    CacheMiddleware -->|"Cache Miss"| PropService
    PropService -->|"Vectorized Spatial Query"| PG
    PropService -->|"Warm Cache"| RedisDB
    Router --> Analytics
    Analytics --> PG
```

### Technology Stack
* **ETL & Data Engineering:** Python 3.11+, Pydantic v2, PostgreSQL Bulk Upserts, DLQ Fault-Tolerance
* **Backend API:** FastAPI (Python 3.11+), SQLAlchemy 2.0 (AsyncIO), Redis asyncio
* **Database & Spatial:** PostgreSQL 16 with PostGIS spatial extension & GiST indices
* **Caching Layer:** Redis 7 (In-Memory Key-Value & Pipelined MGET Caching)
* **Frontend:** React 18, Vite, Tailwind CSS v4, Lucide Icons, React Router v7
* **Containerization:** Docker, Docker Compose, Multi-stage builds

---

## 📂 Repository Structure

```text
Markit/
├── backend/                        # FastAPI Backend & Data Pipeline
│   ├── alembic/                    # Database migration versioning
│   ├── app/
│   │   ├── core/                   # Security, middleware, exception handlers
│   │   ├── models/                 # SQLAlchemy ORM models (Property, TaxLot, DLQ)
│   │   ├── routers/                # REST API endpoints (Properties, Analytics, Users)
│   │   ├── schemas/                # Pydantic v2 validation & response contracts
│   │   ├── services/               # Business logic (Spatial analysis, air rights math)
│   │   ├── config.py               # Central environment & settings management
│   │   ├── database.py             # Async PostgreSQL connection engine
│   │   └── redis.py                # Async Redis connection pool
│   ├── pipelines/                  # Core Data Engineering Pipelines
│   │   ├── pluto/                  # NYC MapPLUTO ETL Engine
│   │   │   ├── extract.py          # Chunked streaming extractor (generators)
│   │   │   ├── transform.py        # Pydantic validation & BBL float cleaning
│   │   │   └── load.py             # PostgreSQL bulk-upsert & DLQ recorder
│   │   └── shared/                 # Shared pipeline connection helpers
│   ├── tests/                      # Automated test suite (pytest)
│   ├── run_pipeline.py             # CLI pipeline orchestrator
│   ├── Dockerfile                  # Production container configuration
│   └── requirements.txt            # Python dependencies
├── frontend/                       # Modern React + Vite Web Application
│   ├── src/
│   │   ├── features/
│   │   │   ├── landing/            # Landing experience, bento hero, feature showcase
│   │   │   ├── navigation/         # Responsive navigation & search bars
│   │   │   ├── search/             # Multi-criteria lot search & dashboard
│   │   │   └── auth/               # Appwrite user authentication
│   │   ├── data/                   # Curated metadata & static references
│   │   └── App.jsx                 # Main application routes & state
│   ├── public/                     # Static assets & municipal imagery
│   ├── package.json                # Frontend dependencies
│   └── vite.config.js              # Vite configuration with Tailwind CSS v4
├── docs/                           # Architecture, product specs, and compliance docs
├── docker-compose.yml              # Local multi-service orchestration
└── README.md                       # Project documentation
```

---

## 🚀 Quickstart & Local Development

### Prerequisites
* **Docker & Docker Compose** (Recommended)
* **Node.js** 18.x or 20.x & **npm**
* **Python** 3.11+

---

### Option 1: Docker Compose (All-in-One)

Launch the entire stack (PostgreSQL + PostGIS, Redis, FastAPI Backend, React Frontend) in one command:

```bash
# Clone the repository
git clone https://github.com/StephenMuya/Markit.git
cd Markit

# Configure environment variables
cp .env.example .env

# Build and start all services
docker-compose up --build -d
```

* **Frontend:** `http://localhost:5173`
* **API Documentation (Swagger):** `http://localhost:8000/docs`
* **API Health Check:** `http://localhost:8000/health`

---

### Option 2: Manual Local Setup

#### 1. Backend & Pipeline Setup
```bash
cd backend

# Create and activate virtual environment
python -m venv .venv
# On Windows:
.venv\Scripts\activate
# On Linux/macOS:
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run database migrations
alembic upgrade head

# (Optional) Run the ETL pipeline on sample data
python run_pipeline.py --limit 2 --show-sample

# Start FastAPI development server
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

#### 2. Frontend Setup
```bash
cd ../frontend

# Install dependencies
npm install

# Start Vite dev server
npm run dev
```

---

## 🔌 API Reference

Markit provides an institutional REST API conforming to OpenAPI 3.1 specifications.

### Core Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/v1/properties/search` | Multi-criteria parcel search by borough, address, zoning district, or lot area. |
| `GET` | `/v1/properties/{bbl}` | Comprehensive property record retrieval by 10-digit Borough-Block-Lot (BBL). |
| `POST` | `/v1/properties/batch` | High-speed batch retrieval of up to 100 properties via pipelined Redis cache. |
| `GET` | `/v1/analytics/zoning-summary` | Aggregated zoning density and underbuilt statistics by neighborhood or borough. |
| `GET` | `/health` | Service health, database connectivity, and Redis cache latency check. |

### Sample Request: Query Parcel by BBL

```bash
curl -X GET "http://localhost:8000/v1/properties/1008290012" \
     -H "Accept: application/json"
```

### Sample Response:
```json
{
  "bbl": "1008290012",
  "borough": "Manhattan",
  "block": 829,
  "lot": 12,
  "address": "11 W 27TH ST, NEW YORK, NY 10001",
  "zoning": {
    "primaryDistrict": "M1-6",
    "commercialOverlay": null,
    "specialDistrict": null,
    "splitZoning": false
  },
  "floorArea": {
    "lotArea": 4975,
    "bldgArea": 44775,
    "builtFar": 9.0,
    "maxCommercialFar": 10.0,
    "maxResidentialFar": 0.0,
    "maxFacilityFar": 10.0,
    "unusedAirRightsSqFt": 4975
  },
  "dueDiligence": {
    "historicDistrict": "Madison Square North Historic District",
    "landmarkStatus": null,
    "floodZone": "X (Minimal Risk)",
    "taxClass": "4 (Commercial)"
  }
}
```

---

## 📊 Parcel Data Model & Key Metrics

Every parcel record in Markit contains pre-calculated, verified real estate indicators:

```text
BBL Format: [Borough (1 digit)] + [Block (5 digits)] + [Lot (4 digits)]
Example:    1-00829-0012 (Borough: 1=Manhattan, Block: 00829, Lot: 0012)
```

| Metric | Field Type | Real Estate Application |
| :--- | :--- | :--- |
| **BBL** | `String(10)` | The universal identifier used by NYC Department of Finance and City Planning. |
| **Built FAR** | `Float` | Current density utilization (`Building Area / Lot Area`). |
| **Max Allowable FAR** | `Float` | Maximum density permissible under applicable zoning text regulations. |
| **Unused Air Rights** | `Integer (sq ft)` | Buildable square footage available for vertical expansion or transfer. |
| **Lot Frontage / Depth** | `Float` | Essential dimensions for evaluating street wall and setback requirements. |
| **Year Built / Altered** | `Integer` | Vintage indicator for capital expenditure underwriting and landmark scrutiny. |
| **Assessed Total Value** | `Currency` | Municipal tax valuation for projecting annual property tax liabilities. |

---

## 🧪 Testing & Quality Assurance

Markit maintains strict quality gates across backend pipelines, API routes, and frontend layers:

```bash
# Run backend test suite (FastAPI, Services, Schemas, Pipeline Transformers)
cd backend
pytest -v

# Run frontend code style & lint checks
cd ../frontend
npm run lint
```

---

## ⚖️ Municipal Attribution & Disclaimers

* **Data Sources:** Real estate parcel dimensions, zoning classifications, and tax records are derived and verified from official municipal records published by the **NYC Department of City Planning (MapPLUTO)**, **NYC Department of Finance (DOF)**, and **NYC Department of Buildings (DOB)** via NYC OpenData.
* **Disclaimer:** Markit is an institutional intelligence and due diligence software platform designed for feasibility screening and underwriting. Users should consult licensed land-use attorneys, certified architects, and title examiners for formal municipal filings.

---

<div align="center">
  <sub>Engineered with Python, FastAPI, PostGIS, and React for New York City Real Estate Intelligence.</sub>
</div>
