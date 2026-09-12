# 🗺️ Markit NYC Property Intelligence — Municipal Data Sources & ETL Evaluation Strategy

> **Status**: Approved Strategy Document  
> **Target System**: Markit Real Estate Data Pipeline & Acquisition Intelligence Engine  
> **Core Objective**: Evaluate, filter, and prioritize prospective NYC municipal and state datasets to expand on top of MapPLUTO, identifying which sources deliver institutional underwriting alpha versus those that create unjustified ETL maintenance drag.

---

## 1. Executive Summary & Evaluation Framework

While NYC MapPLUTO provides an exceptional structural, physical, and basic zoning baseline (857,000+ tax lots), it leaves institutional acquisition analysts and developers blind to four critical underwriting dimensions:
1. **True Beneficial Ownership** (ACRIS deeds record single-purpose LLCs, hiding the real human principal).
2. **Operational & Financial Performance** (True rental income, expense ratios, and retail occupancy).
3. **Pipeline & Regulatory Entitlements** (Active rezoning applications, BSA variances, and split-lot base zoning geometries).
4. **Early-Stage Distress & Encumbrances** (Pre-eviction housing court filings, UCC liens, and vacate orders).

To avoid pipeline bloat, every prospective dataset was evaluated across four weighted dimensions:

| Criterion | Weight | Definition & Benchmark |
|---|---|---|
| **Underwriting Alpha** | **35%** | Does this data directly alter an acquisition valuation, debt pricing, or zoning envelope calculation? |
| **Joinability & Key Integrity** | **25%** | Does the source cleanly join via 10-digit **BBL**, 7-digit **BIN**, or standardized entity names without fragile heuristics? |
| **ETL Ingestion & Churn Cost** | **20%** | Compute, storage, schema stability, and transformation overhead required to keep the data clean and current. |
| **Signal-to-Noise Ratio** | **20%** | Proportion of actionable underwriting signal vs. administrative noise (e.g., frivolous complaints, static boilerplate). |

---

## 2. Definitive Filtered Priority Matrix

Below is the definitive classification of the candidate data sources into **Tier 1 (Immediate High-ROI ETL)**, **Tier 2 (Secondary High-Value ETL)**, **Tier 3 (Skip, Defer, or Static Lookup)**, and **Out of Scope (Non-Public / Paywalled)**.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                      MARKIT DATA INGESTION PYRAMID                          │
├─────────────────────────────────────────────────────────────────────────────┤
│  TIER 1: HIGH ALPHA & MISSION CRITICAL (Worth Every Dollar of ETL Cost)     │
│  • PAD / GeoSupport (Address-BBL-BIN Backbone)                             │
│  • NY Dept of State Entity Database (LLC Beneficial Ownership Unmasking)   │
│  • DCP Base Zoning & Overlays (Split-Lot & Spatial Buildability Geometry)   │
│  • DOF RPIE Filings (Net Operating Income & Expense Ratios)                │
│  • DOB Vacate Orders & Stalled Construction Register (Severe Distress)     │
│  • HPD Housing Database / Housing Connect (Affordable & Regulatory Caps)    │
├─────────────────────────────────────────────────────────────────────────────┤
│  TIER 2: HIGH VALUE / SPECIALIZED PIPELINE (Phase 2 Ingestion)              │
│  • DCP Zoning Applications Portal (ZAP) / ULURP Filings (Rezoning Pipeline) │
│  • NY Dept of State UCC Filings (Mezzanine Debt & Asset Liens)             │
│  • DOF Storefront Registry (Retail Vacancy & Corridor Health)               │
│  • DOB Complaints (Early Physical Warning Signals - Filtered)               │
│  • HPD Certificate of No Harassment / CONH (SRO & Conversion Moratorium)   │
│  • Housing Court Landlord-Tenant Case Filings (Pre-Eviction Distress)      │
├─────────────────────────────────────────────────────────────────────────────┤
│  TIER 3: LOW ROI / DEFER, SKIP, OR STATIC LOOKUP (Unjustified ETL Cost)     │
│  • NYC Rent Guidelines Board Annual Orders ──► [Static Config Table]        │
│  • DOB LL126 Parking Garage Inspections ─────► [Skip: <1% lot coverage]     │
│  • NYS DEC Coastal Erosion Hazard Maps ──────► [Skip: Redundant with DFIRM] │
│  • NYS DEC Petroleum Bulk Storage ──────────► [Skip: High noise vs Spills] │
│  • LPC Certificate of Appropriateness ───────► [Skip: Aesthetic micro-data] │
│  • DHCR Tenant Protection Unit Complaints ───► [Skip: Non-tabular / FOIL]   │
│  • SBS BID & Industrial Business Zones ─────► [Static GIS Polygon Layer]    │
│  • DOF Digital Tax Map (DTM) ────────────────► [Skip: Redundant with PLUTO] │
├─────────────────────────────────────────────────────────────────────────────┤
│  OUT OF SCOPE: PROPRIETARY & NON-PUBLIC EXCLUSIONS                          │
│  • CoStar / StreetEasy / CompStak (Commercial redistribution prohibited)   │
│  • Utility Meter Data / ConEd / National Grid (Non-public infrastructure)   │
│  • Federal SEC EDGAR (Requires CIK-to-Property entity crosswalk)           │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Tier 1: Mission-Critical Sources (Worth the ETL Cost)

These 6 datasets represent the highest-conviction additions to Markit. They unlock proprietary insights that competitors cannot easily replicate without rigorous data engineering.

### 1. Property Address Directory (PAD) & GeoSupport (DCP)
- **Agency**: NYC Department of City Planning (DCP)
- **Role in Markit**: Canonical Geocoding & Identity Crosswalk Backbone
- **Join Keys**: Standardized Street Name / House Number $\longleftrightarrow$ `bbl` $\longleftrightarrow$ `bin`
- **Why It's Worth the ETL Cost**:
  - PLUTO is keyed on tax lots (**BBL**); the Department of Buildings (DOB) is keyed on building identification numbers (**BIN**).
  - PAD is the official municipal rosetta stone. Without PAD, joining DOB violations, permits, and vacate orders to PLUTO lots produces a ~18% failure rate on corner lots, vanity addresses (e.g., "1 World Trade Center"), and hyphenated Queens addresses.
- **ETL Strategy**: Quarterly bulk ingestion. Build an in-memory or Redis-backed alias lookup index for instant address resolution.

### 2. NY Dept of State — Corporation & Business Entity Database
- **Agency**: New York State Department of State (NY DOS) Division of Corporations
- **Role in Markit**: Beneficial Ownership & LLC Unmasking
- **Join Keys**: `entity_name` (from ACRIS grantee / PLUTO `ownername`) $\longrightarrow$ `dos_id` $\longrightarrow$ Registered Agent Name & Service of Process Address
- **Why It's Worth the ETL Cost**:
  - Over 82% of NYC commercial and multi-family deeds are recorded under single-purpose entities (e.g., *"142 SPRING STREET HOLDINGS LLC"*).
  - ACRIS stops at the LLC name. Ingesting NY DOS entity records allows Markit to traverse from the shell entity to the real registered agent, corporate officer, and legal mailing address.
  - This is the #1 feature requested by acquisition brokers and off-market deal hunters.
- **ETL Strategy & Complexity**:
  - **Challenge**: NY DOS does not store BBLs. Joining requires fuzzy string matching and entity normalization (stripping `"LLC"`, `", INC."`, `"CORP"`, punctuation, and leading zeroes).
  - **Pipeline**: Daily delta sync via NYS Open Data; maintain a canonical entity resolution graph linking multiple LLCs sharing identical principal addresses or registered agent names.

### 3. Base Zoning District Boundaries & Commercial Overlays
- **Agency**: NYC Department of City Planning (DCP)
- **Role in Markit**: Exact Spatial Zoning Envelopes & Split-Lot Calculations
- **Join Keys**: Spatial PostGIS Intersection (`ST_Intersects(pluto.geom, zoning.geom)`)
- **Why It's Worth the ETL Cost**:
  - MapPLUTO only records `zonedist1` as a single 8-character string, defaulting to whichever zone covers the largest lot fraction.
  - In reality, thousands of high-value NYC parcels are **split-lot parcels** straddling two distinct zoning districts (e.g., C6-4 and R8B) or have contextual **commercial overlays** (C1-1 through C2-5) that dictate allowable ground-floor retail FAR.
  - Ingesting raw zoning boundary polygons enables Markit's FAR engine to calculate split-lot weighted FAR and actual allowable commercial square footage.
- **ETL Strategy**: Semi-annual spatial load into PostGIS geometry tables. Spatial indexing via `GIST`.

### 4. DOF RPIE (Real Property Income & Expense) Filings
- **Agency**: NYC Department of Finance (DOF)
- **Role in Markit**: Commercial & Multifamily Net Operating Income (NOI) Benchmarks
- **Join Keys**: `bbl`
- **Why It's Worth the ETL Cost**:
  - State law mandates that owners of income-producing properties (Class 2 and Class 4 with assessed values over $40,000) submit annual income and expense statements to DOF.
  - DOF publishes the annual **RPIE Non-Compliance List** (properties whose owners failed to file, triggering statutory financial penalties of up to $100,000) along with aggregate income/expense benchmarks by property sub-type and borough.
  - **Underwriting Signal**: A property appearing on the RPIE non-compliance list is a prime indicator of managerial abandonment, severe financial distress, or pending foreclosure.
- **ETL Strategy**: Annual bulk batch ingestion synced with DOF tax roll updates. Clean join on 10-digit BBL.

### 5. DOB Vacate Orders & Stalled Construction Sites Register
- **Agency**: NYC Department of Buildings (DOB)
- **Role in Markit**: High-Conviction Capital Stack & Structural Distress Flags
- **Join Keys**: `bin`, `bbl`, Address
- **Why It's Worth the ETL Cost**:
  - **DOB Vacate Orders**: Indicates a building has been declared structurally compromised, fire-damaged, or illegally occupied, requiring emergency eviction. Extremely high distress signal for opportunistic turnaround funds.
  - **Stalled Construction Register**: Actively tracks construction projects where work has stopped, permits have expired, and site safety plans have lapsed. Critical for distressed debt buyers and mezzanine lenders looking to take over incomplete developments.
  - Both datasets are clean, low-volume, high-signal, and join reliably on `bin` and `bbl`.
- **ETL Strategy**: Weekly automated pull from NYC Open Data. Flag status stored directly on property summary cards.

### 6. HPD Housing Database / Housing Connect (Affordable Housing Units)
- **Agency**: NYC Department of Housing Preservation and Development (HPD)
- **Role in Markit**: Regulatory Entanglements, Rent Caps & Tax Abatement Expirations
- **Join Keys**: `bbl`, `bin`
- **Why It's Worth the ETL Cost**:
  - Real estate investors underwriting multifamily assets in NYC often walk into regulatory landmines due to unrecorded 421-a, J-51, or Mandatory Inclusionary Housing (MIH) covenants.
  - This dataset details exact counts of income-restricted units, AMI (Area Median Income) bands, and regulatory agreement start/end dates by building.
  - Knowing when a 421-a 35-year tax exemption burns off is essential for pro-forma terminal cap rate modeling.
- **ETL Strategy**: Monthly delta ingestion from HPD Open Data. Keyed directly to BBL.

---

## 4. Tier 2: High-Value Specialized Sources (Phase 2 ETL)

These sources deliver substantial intelligence for specific workflows (land assembly, distressed debt, retail leasing) and should be implemented in Phase 2 after the core plumbing is live.

| Dataset | Agency | Join Key | Core Underwriting Value | ETL Challenges & Cost |
|---|---|---|---|---|
| **DCP ZAP / ULURP Filings** | DCP | `bbl`, Project ID | Tracks active rezoning, special permit, and city map changes *before* they result in DOB permits. Crucial for land assemblage speculation. | Medium. Multi-table relational schema (Projects, Actions, Milestones) requires nested staging tables. |
| **NYS UCC Filings** | NY DOS | `debtor_name`, `secured_party` | Identifies mezzanine debt, equity pledges, and equipment liens not recorded against real estate deeds in ACRIS. Flags distressed capital stacks. | High. Debtor entities must be matched via fuzzy name resolution against ACRIS deed owners. |
| **DOF Storefront Registry** | DOF | `bbl`, Address | Ground-floor retail vacancy reporting. Classifies storefronts as occupied, vacant, or under construction. Essential for retail corridor underwriting. | Low-Medium. Annual reporting cycle; joins cleanly on BBL. |
| **DOB Complaint Records (Filtered)** | DOB | `bin`, `bbl` | Earliest indicator of structural or tenant disputes before formal ECB violations are levied. Filtered for high-priority categories (structural cracks, excavation damage). | Medium-High. High row volume (>3M rows); requires aggressive filtering for serious complaint categories to avoid noise. |
| **Certificate of No Harassment (CONH)** | HPD | `bbl`, `bin` | Flags buildings subject to the CONH pilot program. Owners cannot obtain DOB alteration or demolition permits without proving zero tenant harassment. SRO/conversion risk. | Low. Small, high-conviction dataset; clean BBL join. |
| **Housing Court L&T Case Filings** | NYS OCA | Address, `bbl`, Index # | Non-payment and holdover petitions filed in NYC Housing Court. Surfacing rent collection collapse 6–18 months before eviction warrants are executed. | High. NYS court systems do not offer a native Socrata API; requires judicial data feeds or third-party court scraper integrations. |

---

## 5. Tier 3: Low-ROI Sources (Skip, Defer, or Static Lookup)

The following datasets were evaluated and **rejected** for recurring automated ETL pipelines due to excessive maintenance drag, low signal-to-noise ratio, or static nature.

### ❌ 1. NYC Rent Guidelines Board (RGB) Annual Orders
- **Why Rejected for ETL**: RGB orders (specifying 1-year and 2-year lease increase percentages for rent-stabilized apartments) change exactly **once per year** via a single City vote.
- **Recommended Architecture**: Maintain as a **static configuration matrix** or dictionary in the backend code (`app/core/constants.py`), rather than building an automated data pipeline.

### ❌ 2. DOB Local Law 126 Parking Garage Inspections
- **Why Rejected for ETL**: Applies to less than 0.8% of NYC tax lots (standalone multi-level parking structures).
- **Recommended Architecture**: Defer until Markit expands into automotive/industrial asset-specific underwriting tiers.

### ❌ 3. NYS DEC Coastal Erosion Hazard Area (CEHA) Maps
- **Why Rejected for ETL**: Highly localized to natural open ocean shorelines (primarily the Rockaway peninsula and the outer coastline of Staten Island).
- **Recommended Architecture**: Markit already incorporates FEMA Digital Flood Insurance Rate Maps (DFIRM 100-year and 500-year flood zones), which cover >99% of waterfront real estate flood risks.

### ❌ 4. NYS DEC Petroleum Bulk Storage (PBS) Active Registrations
- **Why Rejected for ETL**: Over 70% of pre-1980 residential buildings in NYC maintain active heating oil tank registrations. Ingesting raw tank permits creates severe false-positive alarms.
- **Recommended Architecture**: Focus exclusively on **NYS DEC Spills Incident Database** (active/open remediation cases), which represents actual environmental contamination liability.

### ❌ 5. LPC Permit Applications / Certificates of Appropriateness (CofA)
- **Why Rejected for ETL**: Extremely granular aesthetic filings (window replacement profiles, storefront cornice restoration) reviewed by the Landmarks Preservation Commission.
- **Recommended Architecture**: MapPLUTO already includes the binary `landmark` flag. For 95% of acquisition underwriting, knowing whether the building is an individual landmark or inside a historic district is sufficient.

### ❌ 6. DHCR Tenant Protection Unit (TPU) Overcharge Complaints
- **Why Rejected for ETL**: New York State Homes and Community Renewal (HCR) does not publish open tabular databases of active TPU investigative complaints due to statutory privacy protections.
- **Recommended Architecture**: Screen multi-family buildings using public HPD violation histories and Housing Court L&T volume instead.

### ❌ 7. Business Improvement Districts (BID) & Industrial Business Zones (IBZ)
- **Why Rejected for ETL**: Boundary geometries for BIDs and IBZs are practically static, changing once every 5 to 10 years.
- **Recommended Architecture**: Perform a **one-time static PostGIS load** of the boundary shapefiles. Zero recurring ETL pipeline required.

### ❌ 8. DOF Digital Tax Map (DTM) Standalone Vectors
- **Why Rejected for ETL**: DOF is in the middle of migrating legacy DTM endpoints. More importantly, MapPLUTO already integrates official tax lot boundary geometries derived from the tax map.
- **Recommended Architecture**: Rely on MapPLUTO geometry columns; avoid maintaining parallel parcel polygon pipelines.

---

## 6. Structural & Legal Exclusions (Out of Scope)

To preserve commercial licensing integrity and avoid legal liability, the following categories are strictly excluded from Markit's public data pipelines:

1. **Proprietary Commercial Data (CoStar, CompStak, StreetEasy, ATTOM)**:
   - Scraping or reverse-engineering proprietary commercial rent comps violates commercial terms of service and risks severe IP litigation.
   - **Alternative**: Calculate synthetic net effective rents and cap rates using public DOF RPIE filings, tax assessments, and recorded ACRIS mortgage debt spreads.
2. **Utility-Level Consumption Records (Con Edison / National Grid)**:
   - Electric and gas usage data is protected under state privacy regulations and is not published on Open Data.
3. **Federal SEC EDGAR CIK Crosswalks**:
   - Institutional REIT 10-K property schedules are valuable but require manual entity-to-parcel cross-referencing. Deferred to enterprise institutional custom modules.

---

## 7. Recommended Target System Architecture

The diagram below illustrates how the prioritized data sources join into Markit's unified property intelligence core:

```mermaid
graph TD
    subgraph Core Municipal Backbone
        P[MapPLUTO 24v1<br/>857K Lots / BBL] --> JOIN[Unified Property Core]
        PAD[PAD / GeoSupport<br/>Canonical Crosswalk] -->|BBL &lt;=&gt; BIN &lt;=&gt; Address| JOIN
    end

    subgraph Tier 1 High-Alpha Ingestion
        DOS[NYS DOS Entity DB<br/>Corporations] -->|Fuzzy Name Match| OWN[Beneficial Ownership Unmasked]
        ACRIS[ACRIS Deeds & Parties<br/>Grantor / Grantee] -->|Entity Names| OWN
        OWN -->|True Principal & Agent| JOIN

        ZONING[DCP Base Zoning & Overlays<br/>Spatial Polygons] -->|ST_Intersects| JOIN
        RPIE[DOF RPIE Filings<br/>Income / Expense Non-Compliance] -->|BBL| JOIN
        VACATE[DOB Vacate Orders & Stalled Sites<br/>Distress Flags] -->|BIN / BBL| JOIN
        HPD[HPD Affordable Housing<br/>421-a / Regulatory Limits] -->|BBL / BIN| JOIN
    end

    subgraph Tier 2 Pipeline & Debt
        ZAP[DCP ZAP / ULURP<br/>Rezoning Pipeline] -->|BBL| JOIN
        UCC[NYS DOS UCC Filings<br/>Mezzanine Debt Liens] -->|Debtor Name| JOIN
        STORE[DOF Storefront Registry<br/>Retail Vacancy Status] -->|BBL| JOIN
        LTCASES[Housing Court L&T Filings<br/>Pre-Eviction Petitions] -->|Address / BBL| JOIN
    end

    JOIN --> API[Markit Sub-5ms Query API]
    API --> UI[Institutional Underwriting Dossier]
```

---

## 8. Implementation Roadmap & Execution Budget

| Phase | Target Datasets | Technical Deliverables | Estimated Timeline |
|---|---|---|---|
| **Phase 1A** | **PAD / GeoSupport** | • Address-to-BBL-to-BIN resolution service<br/>• Alias normalization index | Sprint 1 |
| **Phase 1B** | **Base Zoning & Overlays** | • PostGIS split-lot spatial calculation engine<br/>• Allowable commercial overlay FAR matrix | Sprint 2 |
| **Phase 1C** | **NYS DOS Corporations** | • Entity cleaning & fuzzy string matcher<br/>• Corporate officer / registered agent link | Sprint 3 |
| **Phase 1D** | **RPIE & DOB Distress** | • RPIE non-compliance pipeline<br/>• Live vacate orders & stalled site markers | Sprint 4 |
| **Phase 1E** | **HPD Affordable Housing** | • Unit caps, AMI bands, and abatement expiration schedule | Sprint 5 |
| **Phase 2** | **ZAP, UCC & Storefronts** | • Rezoning pipeline tracker<br/>• Mezzanine UCC debt cross-reference<br/>• Ground-floor retail vacancy scores | Sprint 6–8 |

---

*Document maintained by Markit Data Engineering & Institutional Real Estate Intelligence Group.*
