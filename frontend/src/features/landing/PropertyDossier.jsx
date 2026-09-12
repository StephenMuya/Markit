import { useEffect, useRef, useState } from "react";

const PARCELS = [
  {
    id: "383-madison",
    name: "Midtown Commercial Flagship",
    shortTitle: "383 Madison Ave",
    tagline: "Grand Central Sub-district TDR Clearance",
    bbl: "1-01282-0021",
    boroughCode: "1",
    boroughName: "Manhattan",
    block: "01282",
    lot: "0021",
    address: "383 Madison Avenue",
    zipCode: "10017",
    neighborhood: "Midtown East / Grand Central",
    ownerName: "383 MADISON OWNER LLC",
    zonedist1: "C6-4.5",
    landuse: "05 - Commercial / Office",
    spdist1: "Special Midtown District (MiD) / Grand Central Sub-district",
    overlay1: "C5/C6 High-Density Commercial",
    lotarea: 32450,
    bldgarea: 1200000,
    lotfront: 162.5,
    lotdepth: 200.0,
    bldgfront: 162.5,
    bldgdepth: 195.0,
    builtfar: 15.0,
    commfar: 21.6,
    residfar: 10.0,
    facilfar: 15.0,
    surplusSqFt: 68400,
    airRightsValuation: "$23.9M",
    airRightsRate: "$350 / sq ft",
    assesstot: 248500000,
    assessland: 84200000,
    marketValEst: 552220000,
    taxClass: "Class 4 (Commercial / Office)",
    taxAnnual: "$26.42M",
    numbldgs: 1,
    numfloors: 47,
    comarea: 1180000,
    resarea: 0,
    yearbuilt: 2001,
    yearalter1: 2019,
    dobViolations: "0 Active Violations",
    acrisStatus: "Clear Deed Title (Recorded Book 2019)",
    lpcStatus: "Non-Landmark (TDR Receiving Eligible)",
    femaZone: "Zone X (Minimal Flood Risk)",
  },
  {
    id: "56-leonard",
    name: "Tribeca Cantilever Tower",
    shortTitle: "56 Leonard St",
    tagline: "3-Lot Assemblage & Sky Exposure Clearance",
    bbl: "1-00176-0014",
    boroughCode: "1",
    boroughName: "Manhattan",
    block: "00176",
    lot: "0014",
    address: "56 Leonard Street",
    zipCode: "10013",
    neighborhood: "Tribeca Historic Adjacent",
    ownerName: "ALEXICO GROUP & HINES LLC",
    zonedist1: "C6-4",
    landuse: "02 - Multi-Family Elevator Resi",
    spdist1: "Special Tribeca Mixed-Use District (TMU)",
    overlay1: "Contextual Commercial Overlay",
    lotarea: 12540,
    bldgarea: 495000,
    lotfront: 100.0,
    lotdepth: 125.4,
    bldgfront: 100.0,
    bldgdepth: 125.0,
    builtfar: 10.0,
    commfar: 10.0,
    residfar: 12.0,
    facilfar: 10.0,
    surplusSqFt: 25080,
    airRightsValuation: "$11.2M",
    airRightsRate: "$450 / sq ft",
    assesstot: 182400000,
    assessland: 48600000,
    marketValEst: 405330000,
    taxClass: "Class 2 (Elevator Residential)",
    taxAnnual: "$19.15M",
    numbldgs: 1,
    numfloors: 60,
    comarea: 25000,
    resarea: 470000,
    yearbuilt: 2016,
    yearalter1: 2021,
    dobViolations: "0 Active Violations",
    acrisStatus: "Condominium Declaration Recorded",
    lpcStatus: "Adjacent to Historic District (LPC Cleared)",
    femaZone: "Zone X (Minimal Flood Risk)",
  },
  {
    id: "11-hoyt",
    name: "Downtown Brooklyn High-Density",
    shortTitle: "11 Hoyt St",
    tagline: "MIH Inclusionary Housing Envelope (+20% FAR)",
    bbl: "3-00155-0001",
    boroughCode: "3",
    boroughName: "Brooklyn",
    block: "00155",
    lot: "0001",
    address: "11 Hoyt Street",
    zipCode: "11201",
    neighborhood: "Downtown Brooklyn / Fulton Mall",
    ownerName: "TISHMAN SPEYER HOLDINGS LLC",
    zonedist1: "C6-4.5",
    landuse: "03 - Multi-Family Mixed Commercial",
    spdist1: "Special Downtown Brooklyn District (DB)",
    overlay1: "High-Density Residential Bonus Overlay",
    lotarea: 28900,
    bldgarea: 770000,
    lotfront: 144.5,
    lotdepth: 200.0,
    bldgfront: 144.5,
    bldgdepth: 190.0,
    builtfar: 10.5,
    commfar: 12.0,
    residfar: 12.0,
    facilfar: 12.0,
    surplusSqFt: 43350,
    airRightsValuation: "$13.8M",
    airRightsRate: "$320 / sq ft",
    assesstot: 116800000,
    assessland: 32100000,
    marketValEst: 259500000,
    taxClass: "Class 2 (Mixed Residential / Retail)",
    taxAnnual: "$12.26M",
    numbldgs: 1,
    numfloors: 57,
    comarea: 55000,
    resarea: 715000,
    yearbuilt: 2020,
    yearalter1: 2023,
    dobViolations: "0 Active Violations",
    acrisStatus: "Commercial Mortgage Satisfied",
    lpcStatus: "Outside Historic District",
    femaZone: "Zone X (Minimal Flood Risk)",
  },
];

export default function PropertyDossier() {
  const sectionRef = useRef(null);
  const [selectedParcelId, setSelectedParcelId] = useState("383-madison");
  const [activeTab, setActiveTab] = useState("zoning");
  const [copiedBBL, setCopiedBBL] = useState(false);
  const [exportState, setExportState] = useState("idle"); // idle | exporting | completed

  const parcel = PARCELS.find((p) => p.id === selectedParcelId) || PARCELS[0];

  // Scroll reveal observer
  useEffect(() => {
    const els = sectionRef.current?.querySelectorAll("[data-fade]");
    if (!els) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const delay = entry.target.dataset.delay || "0";
          if (entry.isIntersecting) {
            entry.target.style.transitionDelay = `${delay}ms`;
            entry.target.style.transitionDuration = "0.7s";
            entry.target.style.opacity = "1";
            entry.target.style.transform = "translateY(0)";
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05 }
    );

    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const f = () => ({
    opacity: 0,
    transform: "translateY(28px)",
    transition: "opacity 0.7s ease, transform 0.7s ease",
  });

  const handleCopyBBL = () => {
    navigator.clipboard?.writeText(parcel.bbl);
    setCopiedBBL(true);
    setTimeout(() => setCopiedBBL(false), 2200);
  };

  const handleExport = () => {
    setExportState("exporting");
    setTimeout(() => {
      setExportState("completed");
      setTimeout(() => setExportState("idle"), 2800);
    }, 1200);
  };

  // FAR percentage calculations
  const maxAllowableFar = Math.max(parcel.commfar, parcel.residfar, parcel.facilfar);
  const builtPercentage = Math.min(100, Math.round((parcel.builtfar / maxAllowableFar) * 100));
  const surplusPercentage = 100 - builtPercentage;

  // Format currency helpers
  const formatCurrency = (val) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(val);

  const formatSqFt = (val) => new Intl.NumberFormat("en-US").format(val);

  return (
    <section
      id="property-dossier"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#060e22] py-20 text-white lg:py-28"
    >
      {/* ── Base Deep Navy Background matching Landing Atmosphere ── */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#060e22] via-[#091b3e] to-[#040816]"
        aria-hidden="true"
      />

      {/* ── Ambient Radial Glows ── */}
      <div
        className="pointer-events-none absolute -top-44 left-1/3 h-[32rem] w-[32rem] rounded-full bg-sky-500/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-1/2 -right-32 h-80 w-80 rounded-full bg-blue-600/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-36 left-10 h-72 w-72 rounded-full bg-indigo-600/15 blur-3xl"
        aria-hidden="true"
      />

      {/* ── Technical Grid Lines Ambient Pattern ── */}
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#0ea5e908_1px,transparent_1px),linear-gradient(to_bottom,#0ea5e908_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]"
        aria-hidden="true"
      />

      {/* ── Main Container (Matching 75% width centered layout) ── */}
      <div className="relative z-10 mx-auto w-full px-4 sm:px-6 lg:w-[86%] xl:w-[78%] 2xl:w-[75%] max-w-[1440px]">
        {/* ── Section Header ── */}
        <header className="flex flex-col items-center text-center w-full">
          <div
            data-fade
            data-delay="50"
            style={f()}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-[#091e48]/80 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-sky-300 uppercase backdrop-blur-md shadow-sm"
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.9)]" />
            SECTION 04 // LIVE PAYLOAD AUDIT
          </div>

          <h2
            data-fade
            data-delay="120"
            style={f()}
            className="font-display w-full lg:w-[80%] max-w-5xl mx-auto text-center text-3xl font-bold tracking-tight text-white uppercase sm:text-4xl md:text-5xl lg:text-[3.25rem] leading-[1.08]"
          >
            NYC PLUTO{" "}
            <span className="bg-gradient-to-r from-sky-300 via-sky-400 to-blue-500 bg-clip-text text-transparent">
              PROPERTY DOSSIER.
            </span>
          </h2>

          <p
            data-fade
            data-delay="200"
            style={f()}
            className="mt-4 w-full max-w-2xl mx-auto text-center text-sm leading-relaxed text-zinc-300 sm:text-base lg:text-lg"
          >
            The final, transformed payload derived from the NYC MapPLUTO dataset. Surfacing the exact
            physical dimensions, base zoning envelopes, and untapped air rights surplus required to
            underwrite any parcel.
          </p>
        </header>

        {/* ── Interactive Parcel Quick-Switcher ── */}
        <div
          data-fade
          data-delay="280"
          style={f()}
          className="mt-10 flex flex-wrap items-center justify-center gap-2 sm:gap-3"
        >
          {PARCELS.map((p) => {
            const isActive = p.id === selectedParcelId;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedParcelId(p.id)}
                className={`group relative flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-all duration-300 ${
                  isActive
                    ? "border-sky-400/90 bg-gradient-to-r from-[#0b214d] to-[#0d285e] text-white shadow-xl shadow-sky-500/20 ring-1 ring-sky-400/50"
                    : "border-sky-400/20 bg-[#07132e]/60 text-zinc-300 hover:border-sky-400/50 hover:bg-[#091b3e]/80 hover:text-white"
                }`}
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold transition ${
                    isActive
                      ? "bg-sky-400 text-zinc-950 shadow-md"
                      : "border border-sky-400/30 bg-[#050e24] text-sky-300 group-hover:border-sky-400/60"
                  }`}
                >
                  {p.boroughName.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white tracking-tight">
                      {p.shortTitle}
                    </span>
                    <span
                      className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                        isActive
                          ? "bg-sky-400/20 text-sky-200 ring-1 ring-sky-400/40"
                          : "bg-[#050e24] text-zinc-400"
                      }`}
                    >
                      {p.zonedist1}
                    </span>
                  </div>
                  <div className="mt-0.5 text-[11px] font-medium text-zinc-300">
                    Surplus:{" "}
                    <span className="font-mono font-bold text-sky-300">
                      +{formatSqFt(p.surplusSqFt)} sq ft
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* ── Dossier Terminal Main Card ── */}
        <div
          data-fade
          data-delay="360"
          style={f()}
          className="relative mt-8 rounded-[2.25rem] border border-sky-400/40 bg-gradient-to-b from-[#0a183b] via-[#07132e] to-[#040a1c] p-5 sm:p-7 lg:p-9 shadow-2xl shadow-sky-950/60 backdrop-blur-xl"
        >
          {/* ════ Terminal Header Bar ════ */}
          <div className="flex flex-col gap-4 border-b border-sky-400/30 pb-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              {/* Top metadata tags */}
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-400/50 bg-emerald-500/20 px-2.5 py-1 font-mono text-xs font-bold text-emerald-300 shadow-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  LIVE MapPLUTO 24v1
                </span>
                <span className="rounded-md border border-sky-400/30 bg-[#061434] px-2.5 py-1 font-mono text-xs text-sky-200">
                  ETL Cleansed Parquet
                </span>
                <span className="rounded-md border border-sky-400/20 bg-[#061434] px-2.5 py-1 text-xs text-zinc-300">
                  {parcel.neighborhood}
                </span>
              </div>

              {/* Address and primary identity */}
              <div className="mt-3 flex flex-wrap items-baseline gap-3">
                <h3 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {parcel.address}
                </h3>
                <span className="text-sm font-semibold text-sky-300">
                  {parcel.boroughName}, NY {parcel.zipCode}
                </span>
              </div>

              {/* Owner entity chip */}
              <div className="mt-2 flex items-center gap-2 text-xs text-zinc-300">
                <svg
                  className="h-4 w-4 text-sky-400"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
                <span className="text-zinc-400">Deed Recorded Owner:</span>
                <span className="font-mono font-bold text-white tracking-wide">
                  {parcel.ownerName}
                </span>
              </div>
            </div>

            {/* BBL Identification Pill & Copy Action */}
            <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                Municipal Primary Key
              </div>
              <div className="flex items-center gap-2 rounded-xl border border-sky-400/50 bg-[#061434] px-3.5 py-2 shadow-inner">
                <span className="text-xs font-bold text-zinc-400">BBL:</span>
                <span className="font-mono text-base font-extrabold tracking-wider text-sky-300">
                  {parcel.bbl}
                </span>
                <button
                  type="button"
                  onClick={handleCopyBBL}
                  title="Copy BBL to clipboard"
                  className="ml-1 rounded-md border border-sky-400/30 bg-[#0b214d] p-1.5 text-zinc-300 hover:bg-sky-400 hover:text-zinc-950 transition"
                >
                  {copiedBBL ? (
                    <span className="font-sans text-[10px] font-bold text-emerald-300">Copied!</span>
                  ) : (
                    <svg
                      className="h-3.5 w-3.5"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                      <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                    </svg>
                  )}
                </button>
              </div>
              <div className="flex items-center gap-3 font-mono text-[11px] text-zinc-400">
                <span>Borough: {parcel.boroughCode}</span>
                <span>•</span>
                <span>Block: {parcel.block}</span>
                <span>•</span>
                <span>Lot: {parcel.lot}</span>
              </div>
            </div>
          </div>

          {/* ════ Two-Column Terminal Content ════ */}
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-8">
            {/* ────────────────────────────────────────────────────────── */}
            {/* LEFT COLUMN: FAR Visual Gauge & Physical Geometry (5 cols) */}
            {/* ────────────────────────────────────────────────────────── */}
            <div className="flex flex-col gap-6 lg:col-span-5">
              {/* Card 1: Dual-Fill Visual FAR Gauge */}
              <div className="rounded-2xl border border-sky-400/40 bg-[#08183d]/90 p-5 shadow-lg shadow-sky-950/40 backdrop-blur-md">
                <div className="flex items-center justify-between border-b border-sky-400/30 pb-3">
                  <span className="text-xs font-bold tracking-wider text-sky-300 uppercase">
                    Built vs. Allowable FAR Gauge
                  </span>
                  <span className="font-mono text-xs font-bold text-zinc-200">
                    Max FAR: {maxAllowableFar.toFixed(1)}
                  </span>
                </div>

                {/* Main Meter */}
                <div className="mt-4">
                  <div className="flex justify-between text-xs font-bold">
                    <span className="text-zinc-200">
                      Built: <span className="font-mono text-white">{parcel.builtfar.toFixed(1)} FAR</span>{" "}
                      ({formatSqFt(parcel.bldgarea)} sq ft)
                    </span>
                    <span className="text-sky-300">
                      Capacity: <span className="font-mono">{maxAllowableFar.toFixed(1)} FAR</span>
                    </span>
                  </div>

                  {/* Dual-tone Progress Bar */}
                  <div className="mt-2.5 h-4 w-full overflow-hidden rounded-full bg-[#050b1a] p-0.5 ring-1 ring-sky-400/40">
                    <div className="flex h-full w-full rounded-full overflow-hidden">
                      <div
                        style={{ width: `${builtPercentage}%` }}
                        className="h-full bg-zinc-300 transition-all duration-700"
                        title={`Built FAR: ${parcel.builtfar} (${builtPercentage}%)`}
                      />
                      <div
                        style={{ width: `${surplusPercentage}%` }}
                        className="h-full bg-gradient-to-r from-sky-400 to-blue-500 shadow-[0_0_12px_rgba(56,189,248,0.9)] transition-all duration-700 animate-pulse"
                        title={`Surplus Air Rights: ${parcel.surplusSqFt} sq ft (${surplusPercentage}%)`}
                      />
                    </div>
                  </div>

                  {/* Bar legend */}
                  <div className="mt-2 flex items-center justify-between text-[11px]">
                    <span className="flex items-center gap-1.5 text-zinc-300">
                      <span className="h-2 w-2 rounded-sm bg-zinc-300" />
                      Utilized Envelope ({builtPercentage}%)
                    </span>
                    <span className="flex items-center gap-1.5 font-semibold text-sky-300">
                      <span className="h-2 w-2 rounded-sm bg-sky-400 shadow-[0_0_6px_rgba(56,189,248,0.8)]" />
                      Air Rights Surplus ({surplusPercentage}%)
                    </span>
                  </div>
                </div>

                {/* Luminous Surplus Callout Box */}
                <div className="mt-5 rounded-xl border border-sky-400/50 bg-gradient-to-r from-[#0d2757] to-[#0b214d] p-3.5 shadow-md">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-sky-200">
                        Untapped Air Rights Surplus
                      </span>
                      <div className="mt-0.5 flex items-baseline gap-1.5">
                        <span className="font-mono text-2xl font-black text-white">
                          +{formatSqFt(parcel.surplusSqFt)}
                        </span>
                        <span className="font-sans text-xs font-bold text-sky-300">sq ft</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                        Conveyance Value
                      </span>
                      <div className="mt-0.5 font-mono text-lg font-extrabold text-emerald-300">
                        {parcel.airRightsValuation}
                      </div>
                      <span className="text-[10px] text-zinc-400 font-mono">
                        @{parcel.airRightsRate}
                      </span>
                    </div>
                  </div>
                </div>

                {/* FAR Matrix Grid */}
                <div className="mt-4 grid grid-cols-4 gap-2 text-center">
                  <div className="rounded-lg border border-sky-400/25 bg-[#061230] p-2">
                    <span className="block text-[10px] font-semibold text-zinc-400 uppercase">
                      Built FAR
                    </span>
                    <span className="font-mono text-sm font-extrabold text-white">
                      {parcel.builtfar.toFixed(1)}
                    </span>
                  </div>
                  <div className="rounded-lg border border-sky-400/25 bg-[#061230] p-2">
                    <span className="block text-[10px] font-semibold text-zinc-400 uppercase">
                      Comm FAR
                    </span>
                    <span className="font-mono text-sm font-extrabold text-sky-300">
                      {parcel.commfar.toFixed(1)}
                    </span>
                  </div>
                  <div className="rounded-lg border border-sky-400/25 bg-[#061230] p-2">
                    <span className="block text-[10px] font-semibold text-zinc-400 uppercase">
                      Resid FAR
                    </span>
                    <span className="font-mono text-sm font-extrabold text-sky-300">
                      {parcel.residfar.toFixed(1)}
                    </span>
                  </div>
                  <div className="rounded-lg border border-sky-400/25 bg-[#061230] p-2">
                    <span className="block text-[10px] font-semibold text-zinc-400 uppercase">
                      Facil FAR
                    </span>
                    <span className="font-mono text-sm font-extrabold text-sky-300">
                      {parcel.facilfar.toFixed(1)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Card 2: Physical Geometry & Structural Dimensions */}
              <div className="rounded-2xl border border-sky-400/40 bg-[#08183d]/90 p-5 shadow-lg shadow-sky-950/40 backdrop-blur-md">
                <div className="flex items-center justify-between border-b border-sky-400/30 pb-3">
                  <span className="text-xs font-bold tracking-wider text-sky-300 uppercase">
                    Physical Geometry & Dimensions
                  </span>
                  <span className="rounded bg-sky-950/80 px-2 py-0.5 font-mono text-[10px] font-bold text-sky-300 border border-sky-400/30">
                    MapPLUTO
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  {/* Lot vs Bldg Area */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-sky-400/25 bg-[#061230] p-3">
                      <span className="block text-[11px] font-medium text-zinc-300">
                        Lot Area (lotarea)
                      </span>
                      <span className="mt-0.5 block font-mono text-base font-extrabold text-white">
                        {formatSqFt(parcel.lotarea)}{" "}
                        <span className="text-xs font-sans font-normal text-zinc-400">sq ft</span>
                      </span>
                    </div>
                    <div className="rounded-xl border border-sky-400/25 bg-[#061230] p-3">
                      <span className="block text-[11px] font-medium text-zinc-300">
                        Building Area (bldgarea)
                      </span>
                      <span className="mt-0.5 block font-mono text-base font-extrabold text-sky-300">
                        {formatSqFt(parcel.bldgarea)}{" "}
                        <span className="text-xs font-sans font-normal text-zinc-400">sq ft</span>
                      </span>
                    </div>
                  </div>

                  {/* Structural Dimensions */}
                  <div className="rounded-xl border border-sky-400/25 bg-[#061230] p-3">
                    <div className="text-[11px] font-medium text-zinc-300">
                      Tax Lot Dimensions (lotfront × lotdepth)
                    </div>
                    <div className="mt-1 flex items-center justify-between">
                      <span className="font-mono text-sm font-bold text-white">
                        {parcel.lotfront.toFixed(1)} ft front × {parcel.lotdepth.toFixed(1)} ft depth
                      </span>
                      <span className="text-[11px] text-zinc-400">
                        Total {formatSqFt(parcel.lotarea)} sf
                      </span>
                    </div>
                  </div>

                  <div className="rounded-xl border border-sky-400/25 bg-[#061230] p-3">
                    <div className="text-[11px] font-medium text-zinc-300">
                      Building Footprint (bldgfront × bldgdepth)
                    </div>
                    <div className="mt-1 flex items-center justify-between">
                      <span className="font-mono text-sm font-bold text-sky-200">
                        {parcel.bldgfront.toFixed(1)} ft front × {parcel.bldgdepth.toFixed(1)} ft depth
                      </span>
                      <span className="rounded bg-sky-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-sky-300">
                        {Math.round(((parcel.bldgfront * parcel.bldgdepth) / parcel.lotarea) * 100)}% Coverage
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* ────────────────────────────────────────────────────────── */}
            {/* RIGHT COLUMN: Interactive 4-Tab Dossier Inspector (7 cols) */}
            {/* ────────────────────────────────────────────────────────── */}
            <div className="flex flex-col lg:col-span-7">
              {/* Tab Navigation Pill Bar */}
              <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-sky-400/30 bg-[#071536] p-1.5 shadow-inner">
                {[
                  { id: "zoning", label: "Zoning & Legal Capacity" },
                  { id: "valuation", label: "Valuation & Tax Roll" },
                  { id: "structural", label: "Structural History" },
                  { id: "audit", label: "Municipal Audit" },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex-1 min-w-[120px] rounded-xl px-3 py-2 text-center text-xs font-bold transition-all duration-200 ${
                      activeTab === tab.id
                        ? "bg-sky-400 text-zinc-950 shadow-md"
                        : "text-zinc-300 hover:bg-[#0b214d] hover:text-white"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab Display Panel */}
              <div className="mt-4 flex-1 rounded-2xl border border-sky-400/40 bg-[#08183d]/90 p-5 sm:p-6 shadow-xl shadow-sky-950/40 backdrop-blur-md">
                {/* TAB 1: ZONING & LEGAL CAPACITY */}
                {activeTab === "zoning" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-sky-400/30 pb-3">
                      <div>
                        <h4 className="text-sm font-bold text-white">
                          Zoning Resolution & Development Rights
                        </h4>
                        <p className="text-xs text-zinc-400">
                          Primary municipal codes governing allowable density and use groups.
                        </p>
                      </div>
                      <span className="rounded-lg border border-sky-400/40 bg-sky-950/80 px-2.5 py-1 font-mono text-xs font-extrabold text-sky-300">
                        {parcel.zonedist1}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="rounded-xl border border-sky-400/25 bg-[#061230] p-3.5">
                        <span className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                          Primary Zoning District (zonedist1)
                        </span>
                        <span className="mt-1 block font-mono text-base font-extrabold text-white">
                          {parcel.zonedist1}
                        </span>
                        <p className="mt-1 text-xs text-zinc-300">
                          High-density central business & commercial district with mixed residential envelope.
                        </p>
                      </div>

                      <div className="rounded-xl border border-sky-400/25 bg-[#061230] p-3.5">
                        <span className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                          DCP Land Use Code (landuse)
                        </span>
                        <span className="mt-1 block font-mono text-base font-extrabold text-sky-300">
                          {parcel.landuse}
                        </span>
                        <p className="mt-1 text-xs text-zinc-300">
                          Classified under NYC Department of City Planning 11-category land classification.
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl border border-sky-400/25 bg-[#061230] p-3.5">
                      <span className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                        Special District & Overlays (spdist1 & overlay1)
                      </span>
                      <div className="mt-1.5 flex flex-wrap gap-2">
                        <span className="rounded-md border border-sky-400/40 bg-sky-500/15 px-2.5 py-1 text-xs font-bold text-sky-200">
                          {parcel.spdist1}
                        </span>
                        <span className="rounded-md border border-sky-400/40 bg-sky-500/15 px-2.5 py-1 text-xs font-bold text-sky-200">
                          {parcel.overlay1}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between rounded-lg border border-sky-400/20 bg-[#071536] px-3 py-2">
                        <span className="text-zinc-300">Sky Exposure Plane & Setback Status:</span>
                        <span className="font-semibold text-emerald-300">Tower-on-Base Compliant</span>
                      </div>
                      <div className="flex items-center justify-between rounded-lg border border-sky-400/20 bg-[#071536] px-3 py-2">
                        <span className="text-zinc-300">Landmark TDR Transfer Capability:</span>
                        <span className="font-mono font-bold text-sky-300">1:1 Grand Central Sub-district</span>
                      </div>
                      <div className="flex items-center justify-between rounded-lg border border-sky-400/20 bg-[#071536] px-3 py-2">
                        <span className="text-zinc-300">Mandatory Inclusionary Housing (MIH):</span>
                        <span className="font-semibold text-sky-200">Option 1 / 25% @ 60% AMI Eligible</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 2: VALUATION & TAX ROLL */}
                {activeTab === "valuation" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-sky-400/30 pb-3">
                      <div>
                        <h4 className="text-sm font-bold text-white">
                          DOF Assessed Values & Tax Underwriting
                        </h4>
                        <p className="text-xs text-zinc-400">
                          Department of Finance certified roll values and municipal tax capitalization.
                        </p>
                      </div>
                      <span className="rounded-lg border border-emerald-400/40 bg-emerald-500/20 px-2.5 py-1 font-mono text-xs font-extrabold text-emerald-300">
                        {parcel.taxClass}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="rounded-xl border border-sky-400/25 bg-[#061230] p-3.5">
                        <span className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                          Total Assessed Value (assesstot)
                        </span>
                        <span className="mt-1 block font-mono text-xl font-extrabold text-white">
                          {formatCurrency(parcel.assesstot)}
                        </span>
                        <span className="mt-0.5 block text-xs text-zinc-400">
                          Certified taxable assessment (DOF Final Roll)
                        </span>
                      </div>

                      <div className="rounded-xl border border-sky-400/25 bg-[#061230] p-3.5">
                        <span className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                          Land Assessed Value (assessland)
                        </span>
                        <span className="mt-1 block font-mono text-xl font-extrabold text-sky-300">
                          {formatCurrency(parcel.assessland)}
                        </span>
                        <span className="mt-0.5 block text-xs text-zinc-400">
                          Underlying site land base valuation
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="rounded-xl border border-sky-400/25 bg-[#061230] p-3.5">
                        <span className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                          DOF Estimated Market Value
                        </span>
                        <span className="mt-1 block font-mono text-lg font-bold text-emerald-300">
                          {formatCurrency(parcel.marketValEst)}
                        </span>
                        <span className="mt-0.5 block text-xs text-zinc-400">
                          Capitalized income valuation formula
                        </span>
                      </div>

                      <div className="rounded-xl border border-sky-400/25 bg-[#061230] p-3.5">
                        <span className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                          Annual Property Tax Liability
                        </span>
                        <span className="mt-1 block font-mono text-lg font-bold text-white">
                          {parcel.taxAnnual}
                        </span>
                        <span className="mt-0.5 block text-xs text-zinc-400">
                          Effective tax rate: 10.646%
                        </span>
                      </div>
                    </div>

                    <div className="rounded-xl border border-sky-400/25 bg-[#061230] p-3.5 text-xs text-zinc-300">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-white">ICAP / 421-a Abatement Audit:</span>
                        <span className="rounded bg-emerald-400/20 px-2 py-0.5 font-mono text-emerald-300">
                          Standard Commercial ICAP In Effect
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 3: STRUCTURAL HISTORY */}
                {activeTab === "structural" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-sky-400/30 pb-3">
                      <div>
                        <h4 className="text-sm font-bold text-white">
                          Structural History & Building Specifications
                        </h4>
                        <p className="text-xs text-zinc-400">
                          Construction epochs, historic alterations, and floor area allocation.
                        </p>
                      </div>
                      <span className="font-mono text-xs font-bold text-sky-300">
                        {parcel.numfloors} Stories
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-center">
                      <div className="rounded-xl border border-sky-400/25 bg-[#061230] p-3">
                        <span className="block text-[10px] font-semibold text-zinc-400 uppercase">
                          Year Built
                        </span>
                        <span className="mt-1 block font-mono text-base font-extrabold text-white">
                          {parcel.yearbuilt}
                        </span>
                      </div>
                      <div className="rounded-xl border border-sky-400/25 bg-[#061230] p-3">
                        <span className="block text-[10px] font-semibold text-zinc-400 uppercase">
                          Last Alteration
                        </span>
                        <span className="mt-1 block font-mono text-base font-extrabold text-sky-300">
                          {parcel.yearalter1}
                        </span>
                      </div>
                      <div className="rounded-xl border border-sky-400/25 bg-[#061230] p-3">
                        <span className="block text-[10px] font-semibold text-zinc-400 uppercase">
                          Total Floors
                        </span>
                        <span className="mt-1 block font-mono text-base font-extrabold text-white">
                          {parcel.numfloors}
                        </span>
                      </div>
                      <div className="rounded-xl border border-sky-400/25 bg-[#061230] p-3">
                        <span className="block text-[10px] font-semibold text-zinc-400 uppercase">
                          Bldg Count
                        </span>
                        <span className="mt-1 block font-mono text-base font-extrabold text-sky-300">
                          {parcel.numbldgs}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="rounded-xl border border-sky-400/25 bg-[#061230] p-3.5">
                        <span className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                          Commercial Floor Area (comarea)
                        </span>
                        <span className="mt-1 block font-mono text-lg font-bold text-white">
                          {formatSqFt(parcel.comarea)}{" "}
                          <span className="text-xs font-sans font-normal text-zinc-400">sq ft</span>
                        </span>
                        <div className="mt-1 text-xs text-zinc-300">
                          Premium office, trading floor, and retail concourse.
                        </div>
                      </div>

                      <div className="rounded-xl border border-sky-400/25 bg-[#061230] p-3.5">
                        <span className="block text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                          Residential Floor Area (resarea)
                        </span>
                        <span className="mt-1 block font-mono text-lg font-bold text-sky-300">
                          {formatSqFt(parcel.resarea)}{" "}
                          <span className="text-xs font-sans font-normal text-zinc-400">sq ft</span>
                        </span>
                        <div className="mt-1 text-xs text-zinc-300">
                          {parcel.resarea > 0
                            ? "Luxury residential condominiums and residential amenities."
                            : "Zero residential component (Pure commercial zoning use)."}
                        </div>
                      </div>
                    </div>

                    <div className="rounded-xl border border-sky-400/25 bg-[#061230] p-3.5 text-xs text-zinc-300">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-white">Structural Framework:</span>
                        <span className="text-zinc-300 font-mono">Structural Steel / Cast Concrete Core</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB 4: MUNICIPAL & TITLE AUDIT */}
                {activeTab === "audit" && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between border-b border-sky-400/30 pb-3">
                      <div>
                        <h4 className="text-sm font-bold text-white">
                          DOB, ACRIS & Municipal Encumbrance Audit
                        </h4>
                        <p className="text-xs text-zinc-400">
                          Cross-agency cross-reference across DOB NOW, ACRIS, LPC, and FEMA.
                        </p>
                      </div>
                      <span className="rounded-lg border border-emerald-400/40 bg-emerald-500/20 px-2.5 py-1 text-xs font-bold text-emerald-300">
                        Audit Passed
                      </span>
                    </div>

                    <div className="space-y-2.5 text-xs">
                      <div className="flex items-center justify-between rounded-xl border border-sky-400/25 bg-[#061230] p-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300 font-bold">
                            ✓
                          </div>
                          <div>
                            <span className="block font-bold text-white">
                              DOB Safety & Stop Work Orders
                            </span>
                            <span className="text-[11px] text-zinc-400">
                              DOB BIS & DOB NOW real-time municipal query
                            </span>
                          </div>
                        </div>
                        <span className="rounded-md border border-emerald-400/40 bg-emerald-500/20 px-2 py-1 font-bold text-emerald-300">
                          {parcel.dobViolations}
                        </span>
                      </div>

                      <div className="flex items-center justify-between rounded-xl border border-sky-400/25 bg-[#061230] p-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/20 text-sky-300 font-bold">
                            ✓
                          </div>
                          <div>
                            <span className="block font-bold text-white">
                              ACRIS Deed & Title Encumbrances
                            </span>
                            <span className="text-[11px] text-zinc-400">
                              Automated City Register Information System
                            </span>
                          </div>
                        </div>
                        <span className="rounded-md border border-sky-400/40 bg-sky-500/20 px-2 py-1 font-bold text-sky-200">
                          {parcel.acrisStatus}
                        </span>
                      </div>

                      <div className="flex items-center justify-between rounded-xl border border-sky-400/25 bg-[#061230] p-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/20 text-sky-300 font-bold">
                            ✓
                          </div>
                          <div>
                            <span className="block font-bold text-white">
                              Landmarks Preservation Commission (LPC)
                            </span>
                            <span className="text-[11px] text-zinc-400">
                              Historic district and landmark status
                            </span>
                          </div>
                        </div>
                        <span className="rounded-md border border-sky-400/40 bg-sky-500/20 px-2 py-1 font-bold text-sky-200">
                          {parcel.lpcStatus}
                        </span>
                      </div>

                      <div className="flex items-center justify-between rounded-xl border border-sky-400/25 bg-[#061230] p-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/20 text-emerald-300 font-bold">
                            ✓
                          </div>
                          <div>
                            <span className="block font-bold text-white">
                              FEMA National Flood Hazard
                            </span>
                            <span className="text-[11px] text-zinc-400">
                              Preliminary Flood Insurance Rate Maps (FIRM)
                            </span>
                          </div>
                        </div>
                        <span className="rounded-md border border-emerald-400/40 bg-emerald-500/20 px-2 py-1 font-bold text-emerald-300">
                          {parcel.femaZone}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* ════ Bottom Action Bar ════ */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-400/30 bg-[#071536]/80 p-3.5">
                <div className="flex items-center gap-2 text-xs text-zinc-300">
                  <span className="h-2 w-2 rounded-full bg-emerald-400" />
                  <span>Ready for institutional acquisition underwriting</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleExport}
                    disabled={exportState === "exporting"}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-sky-400/40 bg-[#091e48] px-3.5 py-2 text-xs font-bold text-sky-200 transition hover:bg-sky-400 hover:text-zinc-950 disabled:opacity-50 shadow-sm"
                  >
                    {exportState === "exporting" ? (
                      <>
                        <svg className="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                        </svg>
                        <span>Generating Dossier...</span>
                      </>
                    ) : exportState === "completed" ? (
                      <>
                        <span className="text-emerald-300 font-bold">✓ Dossier Exported!</span>
                      </>
                    ) : (
                      <>
                        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                          <polyline points="7 10 12 15 17 10" />
                          <line x1="12" y1="15" x2="12" y2="3" />
                        </svg>
                        <span>Export Dossier (PDF / CSV)</span>
                      </>
                    )}
                  </button>

                  <a
                    href="#capabilities"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 px-4 py-2 text-xs font-extrabold text-zinc-950 transition hover:from-sky-300 hover:to-blue-400 shadow-md shadow-sky-500/25"
                  >
                    <span>Underwrite Full Blockface</span>
                    <span>→</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
