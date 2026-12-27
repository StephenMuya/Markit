import { useEffect, useRef, useState } from "react";

const BOROUGHS = [
  {
    id: "MN",
    code: "1",
    name: "Manhattan",
    countyName: "New York County",
    tagline: "High-Density Commercial Core, Supertall Cantilevers & TDR Sub-districts",
    lotsCount: 43842,
    assessedRoll: "$194.8 Billion",
    marketCap: "$482.5 Billion",
    avgBuiltFar: 7.85,
    maxFarCeiling: "21.6 FAR",
    airRightsSurplus: "+38.2M sq ft",
    corridors: [
      { name: "Midtown East TDR Sub-district", zone: "C6-4.5 / MiD", note: "1:1 Landmark Air Rights Transfer Core" },
      { name: "Hudson Yards Special District", zone: "C6-4 / HY", note: "Commercial Bonus & District Improvement Fund" },
      { name: "Tribeca Mixed-Use District", zone: "C6-4 / TMU", note: "3-Lot Zoning Merger & Contextual Clearances" },
    ],
    landUseMix: [
      { label: "Multi-Family Elevator (03)", pct: 38, color: "bg-sky-400" },
      { label: "Commercial & Office (05)", pct: 34, color: "bg-blue-500" },
      { label: "Mixed Resi/Commercial (04)", pct: 16, color: "bg-indigo-400" },
      { label: "Public & Institutional (08)", pct: 8, color: "bg-cyan-400" },
      { label: "Industrial & Vacant (06/11)", pct: 4, color: "bg-zinc-400" },
    ],
  },
  {
    id: "BK",
    code: "3",
    name: "Brooklyn",
    countyName: "Kings County",
    tagline: "High-Growth Mixed-Use Envelopes, Waterfront Rezonings & Industrial Assemblages",
    lotsCount: 278540,
    assessedRoll: "$108.4 Billion",
    marketCap: "$342.1 Billion",
    avgBuiltFar: 2.42,
    maxFarCeiling: "12.0 FAR",
    airRightsSurplus: "+64.7M sq ft",
    corridors: [
      { name: "Downtown Brooklyn DB District", zone: "C6-4.5 / DB", note: "High-Density Residential Bonus Overlay" },
      { name: "Gowanus Canal Rezoning", zone: "M1-4/R7-2 / GW", note: "Inclusionary Housing & Brownfield Density" },
      { name: "Greenpoint-Williamsburg Waterfront", zone: "R6/R8 / WFR", note: "Public Esplanade & Bulk Floor Area Bonus" },
    ],
    landUseMix: [
      { label: "One & Two Family (01)", pct: 42, color: "bg-blue-500" },
      { label: "Multi-Family Walk-Up/Elevator (02/03)", pct: 32, color: "bg-sky-400" },
      { label: "Mixed Resi/Commercial (04)", pct: 12, color: "bg-indigo-400" },
      { label: "Industrial & Logistics (06)", pct: 8, color: "bg-emerald-400" },
      { label: "Vacant & Underutilized (11)", pct: 6, color: "bg-zinc-400" },
    ],
  },
  {
    id: "QN",
    code: "4",
    name: "Queens",
    countyName: "Queens County",
    tagline: "Transit-Oriented Density, Industrial Logistics & Massive Contiguous Assemblages",
    lotsCount: 324180,
    assessedRoll: "$86.7 Billion",
    marketCap: "$284.6 Billion",
    avgBuiltFar: 1.85,
    maxFarCeiling: "12.0 FAR",
    airRightsSurplus: "+82.5M sq ft",
    corridors: [
      { name: "Special Long Island City (LIC)", zone: "M1-4/R7X / LIC", note: "Mixed-Use Commercial & Tech Innovation" },
      { name: "Flushing Waterfront District", zone: "C4-5X / FW", note: "Large-Scale Mixed-Use Assemblage" },
      { name: "Jamaica Transit Core", zone: "C6-3 / DJ", note: "Downtown Jamaica Inclusionary Housing Zone" },
    ],
    landUseMix: [
      { label: "One & Two Family (01)", pct: 56, color: "bg-blue-500" },
      { label: "Multi-Family Walk-Up (02)", pct: 18, color: "bg-sky-400" },
      { label: "Industrial & Utility (06/07)", pct: 14, color: "bg-emerald-400" },
      { label: "Commercial & Retail (05)", pct: 7, color: "bg-indigo-400" },
      { label: "Vacant & Open Space (09/11)", pct: 5, color: "bg-zinc-400" },
    ],
  },
  {
    id: "BX",
    code: "2",
    name: "The Bronx",
    countyName: "Bronx County",
    tagline: "Affordable Housing Assemblages, Last-Mile Logistics & Mott Haven Waterfront",
    lotsCount: 89420,
    assessedRoll: "$34.2 Billion",
    marketCap: "$112.8 Billion",
    avgBuiltFar: 2.15,
    maxFarCeiling: "8.5 FAR",
    airRightsSurplus: "+29.4M sq ft",
    corridors: [
      { name: "Mott Haven / Harlem River Waterfront", zone: "R7-2 / HRW", note: "Multi-Family High-Rise Waterfront Cluster" },
      { name: "Jerome Avenue Rezoning Corridor", zone: "C4-4D / MIH", note: "Transit-Oriented Mandatory Inclusionary Housing" },
      { name: "Hunts Point Logistics Center", zone: "M3-1 / HP", note: "Heavy Industrial Food & Freight Distribution" },
    ],
    landUseMix: [
      { label: "One & Two Family (01)", pct: 36, color: "bg-blue-500" },
      { label: "Multi-Family Walk-Up (02)", pct: 31, color: "bg-sky-400" },
      { label: "Industrial & Warehouse (06)", pct: 17, color: "bg-emerald-400" },
      { label: "Public & Institutional (08)", pct: 10, color: "bg-cyan-400" },
      { label: "Vacant Parcels (11)", pct: 6, color: "bg-zinc-400" },
    ],
  },
  {
    id: "SI",
    code: "5",
    name: "Staten Island",
    countyName: "Richmond County",
    tagline: "North Shore Transit Waterfront, Low-Density Residential & Commercial Hubs",
    lotsCount: 121080,
    assessedRoll: "$21.9 Billion",
    marketCap: "$78.4 Billion",
    avgBuiltFar: 0.78,
    maxFarCeiling: "4.0 FAR",
    airRightsSurplus: "+18.1M sq ft",
    corridors: [
      { name: "Special St. George District (SG)", zone: "C4-2 / SG", note: "Ferry Terminal Transit Mixed-Use Envelope" },
      { name: "Bay Street Corridor Rezoning", zone: "R6B / MIH", note: "North Shore Affordable Housing Corridor" },
      { name: "Teleport Commercial Park", zone: "M1-1 / TP", note: "Corporate Office & High-Tech Bio-Lab Campus" },
    ],
    landUseMix: [
      { label: "One & Two Family (01)", pct: 72, color: "bg-blue-500" },
      { label: "Commercial & Retail (05)", pct: 9, color: "bg-sky-400" },
      { label: "Open Space & Parks (09)", pct: 11, color: "bg-emerald-400" },
      { label: "Industrial & Vacant (06/11)", pct: 8, color: "bg-zinc-400" },
    ],
  },
];

export default function MunicipalCoverage() {
  const sectionRef = useRef(null);
  const [selectedBoroughId, setSelectedBoroughId] = useState("MN");

  const borough = BOROUGHS.find((b) => b.id === selectedBoroughId) || BOROUGHS[0];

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

  const formatNumber = (num) => new Intl.NumberFormat("en-US").format(num);

  return (
    <section
      id="municipal-coverage"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#060e22] py-20 text-white lg:py-28"
    >
      {/* ── Deep Atmosphere Gradient ── */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#060e22] via-[#091b3e] to-[#040816]"
        aria-hidden="true"
      />

      {/* ── Ambient Radial Glows ── */}
      <div
        className="pointer-events-none absolute -top-40 left-1/4 h-[32rem] w-[32rem] rounded-full bg-sky-500/15 blur-3xl"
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

      {/* ── Technical Grid Lines ── */}
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#0ea5e908_1px,transparent_1px),linear-gradient(to_bottom,#0ea5e908_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]"
        aria-hidden="true"
      />

      {/* ── Main Container (75% width centered layout) ── */}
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
            SECTION 06 // CITYWIDE MUNICIPAL SCALE
          </div>

          <h2
            data-fade
            data-delay="120"
            style={f()}
            className="font-display w-full lg:w-[82%] max-w-5xl mx-auto text-center text-3xl font-bold tracking-tight text-white uppercase sm:text-4xl md:text-5xl lg:text-[3.25rem] leading-[1.08]"
          >
            857,000+ TAX LOTS.{" "}
            <span className="bg-gradient-to-r from-sky-300 via-sky-400 to-blue-500 bg-clip-text text-transparent">
              5 BOROUGHS. ZERO GAPS.
            </span>
          </h2>

          <p
            data-fade
            data-delay="200"
            style={f()}
            className="mt-4 w-full max-w-2xl mx-auto text-center text-sm leading-relaxed text-zinc-300 sm:text-base lg:text-lg"
          >
            From Midtown Manhattan supertall air rights transfers to outer-borough industrial
            assemblages, Markit unifies the entire municipal footprint into sub-5ms queryable intelligence.
          </p>
        </header>

        {/* ── Interactive 5-Borough Selector Bar ── */}
        <div
          data-fade
          data-delay="280"
          style={f()}
          className="mt-10 flex flex-wrap items-center justify-center gap-2 sm:gap-3"
        >
          {BOROUGHS.map((b) => {
            const isActive = b.id === selectedBoroughId;
            return (
              <button
                key={b.id}
                type="button"
                onClick={() => setSelectedBoroughId(b.id)}
                className={`group relative flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-all duration-300 ${
                  isActive
                    ? "border-sky-400/90 bg-gradient-to-r from-[#0b214d] to-[#0d285e] text-white shadow-xl shadow-sky-500/20 ring-1 ring-sky-400/50"
                    : "border-sky-400/20 bg-[#07132e]/60 text-zinc-300 hover:border-sky-400/50 hover:bg-[#091b3e]/80 hover:text-white"
                }`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold transition ${
                    isActive
                      ? "bg-sky-400 text-zinc-950 shadow-md"
                      : "border border-sky-400/30 bg-[#050e24] text-sky-300 group-hover:border-sky-400/60"
                  }`}
                >
                  {b.id}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-bold text-white tracking-tight">{b.name}</span>
                    <span className="font-mono text-[10px] text-zinc-400">Boro {b.code}</span>
                  </div>
                  <div className="text-[11px] text-zinc-400">
                    <span className="font-mono font-bold text-sky-300">{formatNumber(b.lotsCount)}</span> lots
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* ── Main Dynamic Borough Terminal ── */}
        <div
          data-fade
          data-delay="360"
          style={f()}
          className="relative mt-8 rounded-[2.25rem] border border-sky-400/40 bg-gradient-to-b from-[#0a183b] via-[#07132e] to-[#040a1c] p-6 sm:p-8 lg:p-10 shadow-2xl shadow-sky-950/60 backdrop-blur-xl"
        >
          {/* Borough Header Bar */}
          <div className="flex flex-col gap-3 border-b border-sky-400/30 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span className="rounded-md border border-emerald-400/50 bg-emerald-500/20 px-2.5 py-1 font-mono text-xs font-bold text-emerald-300">
                  Borough {borough.code} • {borough.id}
                </span>
                <span className="font-mono text-xs text-zinc-400">
                  {borough.countyName}
                </span>
              </div>
              <h3 className="font-display mt-2 text-2xl font-bold text-white sm:text-3xl">
                {borough.name} Property Universe
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-zinc-300 max-w-2xl">
                {borough.tagline}
              </p>
            </div>

            <div className="shrink-0 text-left sm:text-right">
              <span className="block text-[11px] uppercase tracking-wider text-zinc-400">
                Indexed Coverage Status
              </span>
              <div className="mt-1 inline-flex items-center gap-2 rounded-xl border border-sky-400/40 bg-[#061434] px-3.5 py-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="font-mono text-sm font-extrabold text-sky-300">
                  100% Tax Lots Active
                </span>
              </div>
            </div>
          </div>

          {/* Two-Column Borough Intelligence */}
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
            {/* ────────────────────────────────────────────────────────── */}
            {/* LEFT COLUMN: Macro Metrics & Density Envelope (6 cols)     */}
            {/* ────────────────────────────────────────────────────────── */}
            <div className="flex flex-col justify-between space-y-6 lg:col-span-6">
              {/* 4 Core Financial & Density Cards */}
              <div className="grid grid-cols-2 gap-3.5">
                <div className="rounded-2xl border border-sky-400/25 bg-[#061230] p-4">
                  <span className="block text-[11px] font-medium text-zinc-400 uppercase">
                    Tax Lots Indexed
                  </span>
                  <span className="mt-1 block font-mono text-2xl font-black text-white">
                    {formatNumber(borough.lotsCount)}
                  </span>
                  <span className="mt-0.5 block text-[10px] text-sky-300">
                    {((borough.lotsCount / 857062) * 100).toFixed(1)}% of citywide parcels
                  </span>
                </div>

                <div className="rounded-2xl border border-sky-400/25 bg-[#061230] p-4">
                  <span className="block text-[11px] font-medium text-zinc-400 uppercase">
                    DOF Assessed Roll
                  </span>
                  <span className="mt-1 block font-mono text-2xl font-black text-white">
                    {borough.assessedRoll}
                  </span>
                  <span className="mt-0.5 block text-[10px] text-emerald-300">
                    Market Cap: {borough.marketCap}
                  </span>
                </div>

                <div className="rounded-2xl border border-sky-400/25 bg-[#061230] p-4">
                  <span className="block text-[11px] font-medium text-zinc-400 uppercase">
                    Average Built FAR
                  </span>
                  <span className="mt-1 block font-mono text-2xl font-black text-white">
                    {borough.avgBuiltFar.toFixed(2)}
                  </span>
                  <span className="mt-0.5 block text-[10px] text-zinc-400">
                    Ceiling: {borough.maxFarCeiling}
                  </span>
                </div>

                <div className="rounded-2xl border border-sky-400/25 bg-[#061230] p-4">
                  <span className="block text-[11px] font-medium text-zinc-400 uppercase">
                    Air Rights Reserve
                  </span>
                  <span className="mt-1 block font-mono text-2xl font-black text-sky-300">
                    {borough.airRightsSurplus}
                  </span>
                  <span className="mt-0.5 block text-[10px] text-emerald-300">
                    Transferable unbuilt envelope
                  </span>
                </div>
              </div>

              {/* High-Growth Rezoning Corridors */}
              <div className="rounded-2xl border border-sky-400/30 bg-[#07163a] p-5">
                <div className="flex items-center justify-between border-b border-sky-400/25 pb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-sky-300">
                    Flagship Rezoning & Assemblage Corridors
                  </span>
                  <span className="font-mono text-[10px] text-zinc-400">Special Districts</span>
                </div>

                <div className="mt-3.5 space-y-2.5">
                  {borough.corridors.map((c) => (
                    <div
                      key={c.name}
                      className="flex flex-col sm:flex-row sm:items-center justify-between rounded-xl border border-sky-400/20 bg-[#061230] px-3.5 py-2.5 text-xs gap-1 sm:gap-2"
                    >
                      <div>
                        <span className="font-bold text-white block">{c.name}</span>
                        <span className="text-[11px] text-zinc-400">{c.note}</span>
                      </div>
                      <span className="shrink-0 rounded border border-sky-400/40 bg-sky-950/80 px-2 py-0.5 font-mono text-[11px] font-bold text-sky-200 self-start sm:self-center">
                        {c.zone}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ────────────────────────────────────────────────────────── */}
            {/* RIGHT COLUMN: Interactive Land Use & Distribution (6 cols) */}
            {/* ────────────────────────────────────────────────────────── */}
            <div className="flex flex-col justify-between rounded-2xl border border-sky-400/40 bg-[#08183d]/90 p-5 sm:p-6 shadow-xl shadow-sky-950/40 backdrop-blur-md lg:col-span-6">
              <div>
                <div className="flex items-center justify-between border-b border-sky-400/30 pb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-sky-300">
                    DCP Land Use Distribution Mix
                  </span>
                  <span className="font-mono text-[11px] text-zinc-400">11 Categories</span>
                </div>

                {/* Segmented Distribution Bar */}
                <div className="mt-5">
                  <div className="flex h-4 w-full overflow-hidden rounded-full bg-[#050b1a] p-0.5 ring-1 ring-sky-400/40">
                    {borough.landUseMix.map((seg) => (
                      <div
                        key={seg.label}
                        style={{ width: `${seg.pct}%` }}
                        className={`${seg.color} h-full transition-all duration-700 first:rounded-l-full last:rounded-r-full`}
                        title={`${seg.label}: ${seg.pct}%`}
                      />
                    ))}
                  </div>

                  {/* Segment Legend */}
                  <div className="mt-4 space-y-2.5">
                    {borough.landUseMix.map((seg) => (
                      <div
                        key={seg.label}
                        className="flex items-center justify-between rounded-lg border border-sky-400/15 bg-[#061230] px-3 py-2 text-xs"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className={`h-2.5 w-2.5 rounded-sm ${seg.color}`} />
                          <span className="text-zinc-300 font-medium">{seg.label}</span>
                        </div>
                        <span className="font-mono font-bold text-white">
                          {seg.pct}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sub-5ms Query Guarantee Box */}
                <div className="mt-5 rounded-xl border border-sky-400/30 bg-[#07163a] p-4 text-xs text-zinc-300 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-white">PostGIS Spatial Query Engine:</span>
                    <span className="font-mono font-bold text-emerald-300">Sub-5ms Latency</span>
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-relaxed">
                    Every parcel in {borough.name} is indexed with native PostGIS bounding geometries and Redis keyset cursor pagination for instant full-borough sweeps.
                  </p>
                </div>
              </div>

              {/* Bottom Quick Search Launch */}
              <div className="mt-5 border-t border-sky-400/30 pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="text-zinc-400">
                  Ready to underwrite across {borough.name}?
                </div>
                <a
                  href="#property-dossier"
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 px-4 py-2 text-xs font-bold text-zinc-950 transition hover:from-sky-300 hover:to-blue-400 shadow-md shadow-sky-500/25"
                >
                  <span>Query {borough.name} Tax Lots</span>
                  <span>→</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* ── Citywide Summary Stat Ribbon ── */}
        <div
          data-fade
          data-delay="440"
          style={f()}
          className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:gap-4 text-center"
        >
          <div className="rounded-2xl border border-sky-400/25 bg-[#07132e]/80 p-4 shadow-lg backdrop-blur-md">
            <span className="block font-mono text-2xl font-black text-white sm:text-3xl">
              857,000+
            </span>
            <span className="mt-1 block text-xs font-medium text-zinc-400">
              Total NYC Tax Parcels
            </span>
          </div>

          <div className="rounded-2xl border border-sky-400/25 bg-[#07132e]/80 p-4 shadow-lg backdrop-blur-md">
            <span className="block font-mono text-2xl font-black text-sky-300 sm:text-3xl">
              $446.0B+
            </span>
            <span className="mt-1 block text-xs font-medium text-zinc-400">
              Total Assessed Property Roll
            </span>
          </div>

          <div className="rounded-2xl border border-sky-400/25 bg-[#07132e]/80 p-4 shadow-lg backdrop-blur-md">
            <span className="block font-mono text-2xl font-black text-emerald-300 sm:text-3xl">
              +232.9M
            </span>
            <span className="mt-1 block text-xs font-medium text-zinc-400">
              Sq Ft Air Rights Reserve
            </span>
          </div>

          <div className="rounded-2xl border border-sky-400/25 bg-[#07132e]/80 p-4 shadow-lg backdrop-blur-md">
            <span className="block font-mono text-2xl font-black text-white sm:text-3xl">
              5 of 5
            </span>
            <span className="mt-1 block text-xs font-medium text-zinc-400">
              Boroughs 100% Indexed
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
