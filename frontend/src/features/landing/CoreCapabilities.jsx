import { useEffect, useRef, useState } from "react";

export default function CoreCapabilities() {
  const sectionRef = useRef(null);

  // Hovered card state (null when none hovered)
  const [hoveredCard, setHoveredCard] = useState(null);

  // Card 2: Assemblage toggle state ('standalone' vs 'assembled')
  const [assemblageView, setAssemblageView] = useState("assembled");

  // Card 3: Active Zoning clearance tab
  const [zoningTab, setZoningTab] = useState("commercial");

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

  return (
    <section
      id="capabilities"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#060e22] py-24 text-white lg:py-32"
    >
      {/* ── Base Deep Blue Atmosphere matching Hero & Portal Contrast ── */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#060e22] via-[#091b3e] to-[#040816]"
        aria-hidden="true"
      />

      {/* ── Ambient Radial Glows ── */}
      <div
        className="pointer-events-none absolute -top-40 right-1/4 h-[32rem] w-[32rem] rounded-full bg-sky-500/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-1/2 -left-32 h-96 w-96 rounded-full bg-blue-600/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-32 right-10 h-80 w-80 rounded-full bg-indigo-600/15 blur-3xl"
        aria-hidden="true"
      />

      {/* ── Subtle Technical Blueprint Grid Accent ── */}
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#38bdf806_1px,transparent_1px),linear-gradient(to_bottom,#38bdf806_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]"
        aria-hidden="true"
      />

      {/* ── Container spanning 3/4 of screen width on large displays ── */}
      <div className="relative z-10 mx-auto w-full px-4 sm:px-6 lg:w-[86%] xl:w-[78%] 2xl:w-[75%] max-w-[1520px]">
        {/* ── Section Header ── */}
        <div className="mx-auto max-w-3xl text-center">
          <div
            data-fade
            data-delay="50"
            style={f()}
            className="inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-3.5 py-1 text-xs font-bold tracking-widest text-sky-300 uppercase shadow-sm shadow-sky-500/20 backdrop-blur-md"
          >
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-400" />
            Core Intelligence Capabilities
          </div>

          <h2
            data-fade
            data-delay="120"
            style={f()}
            className="font-display mt-5 text-3xl leading-[1.08] font-bold tracking-tight text-white uppercase sm:text-4xl md:text-5xl lg:text-[3.25rem]"
          >
            ALGORITHMIC PROPERTY INTELLIGENCE FOR{" "}
            <span className="bg-gradient-to-r from-sky-300 via-sky-400 to-blue-500 bg-clip-text text-transparent">
              INSTITUTIONAL NYC REAL ESTATE
            </span>
          </h2>

          <p
            data-fade
            data-delay="200"
            style={f()}
            className="mt-5 text-base leading-relaxed text-zinc-300 sm:text-lg"
          >
            Markit turns 857,000+ NYC tax parcels and fragmented municipal records into live,
            actionable development alpha. Hover over any capability to reveal real-time intelligence.
          </p>
        </div>

        {/* ── Horizontal Expanding Cards Track (3/4 Screen Width) ── */}
        <div
          data-fade
          data-delay="300"
          style={f()}
          className="mt-14 flex flex-col gap-4 lg:flex-row lg:h-[580px] xl:h-[600px]"
        >
          {/* ═════════════════════════════════════════════════════════════ */}
          {/* ── CARD 1: Air Rights & TDR ── */}
          {/* ═════════════════════════════════════════════════════════════ */}
          <article
            onMouseEnter={() => setHoveredCard(0)}
            onMouseLeave={() => setHoveredCard(null)}
            onClick={() => setHoveredCard(hoveredCard === 0 ? null : 0)}
            className={`group relative flex flex-col overflow-hidden rounded-3xl border bg-[#060e22]/85 shadow-2xl backdrop-blur-xl transition-all duration-500 ease-out cursor-pointer lg:flex-row ${
              hoveredCard === 0
                ? "border-sky-400/60 shadow-sky-500/20 lg:flex-[3.5]"
                : hoveredCard !== null
                ? "border-sky-400/20 opacity-80 lg:flex-[0.8] hover:opacity-100"
                : "border-sky-400/25 shadow-blue-950/40 lg:flex-1 hover:border-sky-400/50"
            }`}
          >
            {/* ── LEFT PORTION: The Rest of the Information (Revealed on hover) ── */}
            <div
              className={`flex flex-1 flex-col justify-between overflow-y-auto transition-all duration-500 ease-out ${
                hoveredCard === 0
                  ? "w-full p-5 opacity-100 sm:p-6 lg:w-[58%] xl:w-[60%] lg:p-7"
                  : "max-h-0 p-0 opacity-0 overflow-hidden lg:max-h-none lg:w-0 lg:p-0 pointer-events-none"
              }`}
            >
              <div>
                {/* Engine Subheader */}
                <div className="flex items-center justify-between border-b border-sky-400/20 pb-3">
                  <span className="text-xs font-bold tracking-wider text-sky-300 uppercase">
                    Air Rights Clearance Engine
                  </span>
                  <span className="font-mono text-xs font-semibold text-zinc-400">
                    BBL 1-00841-0012
                  </span>
                </div>

                {/* Interactive Micro-Preview: Live FAR Gauge */}
                <div className="mt-5 rounded-2xl border border-sky-400/30 bg-gradient-to-br from-sky-500/10 via-[#060e22]/90 to-[#091b3e]/60 p-4.5 shadow-lg shadow-sky-950/40 backdrop-blur-md">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-zinc-300">Zoning Designation</span>
                    <span className="flex items-center gap-1.5 font-semibold text-sky-300">
                      <span className="h-2 w-2 animate-pulse rounded-full bg-sky-400" />
                      Midtown Commercial (C6-4)
                    </span>
                  </div>

                  {/* Visual FAR Comparison Bar */}
                  <div className="mt-4">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-zinc-300">Built FAR: 2.4 (21.6K sq ft)</span>
                      <span className="text-sky-300">Max FAR: 10.0 (90.0K sq ft)</span>
                    </div>
                    <div className="mt-2 h-3.5 w-full overflow-hidden rounded-full bg-blue-950/80 p-0.5 ring-1 ring-white/10">
                      <div className="flex h-full w-full rounded-full">
                        <div className="h-full w-[24%] rounded-l-full bg-zinc-400" title="Built FAR 24%" />
                        <div
                          className="h-full w-[76%] rounded-r-full bg-gradient-to-r from-sky-400 via-sky-300 to-blue-400 shadow-[0_0_12px_rgba(56,189,248,0.6)]"
                          title="Unused Air Rights 76%"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Key Metric Highlight */}
                  <div className="mt-4 flex items-center justify-between border-t border-sky-400/20 pt-3 text-xs">
                    <div>
                      <span className="block text-[11px] text-zinc-400">Transferable Surplus</span>
                      <span className="font-mono text-base font-bold text-white sm:text-lg">
                        +68,400 <span className="text-xs text-sky-400 font-sans">sq ft</span>
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="block text-[11px] text-zinc-400">ZLM Eligible</span>
                      <span className="rounded border border-sky-400/30 bg-sky-400/15 px-2 py-0.5 font-semibold text-sky-200">
                        Contiguous Lot 14 Cleared
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Capabilities Tags */}
              <div className="mt-5 flex flex-wrap gap-2 border-t border-white/10 pt-4 text-xs">
                <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-zinc-300">
                  Zoning Lot Mergers
                </span>
                <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-zinc-300">
                  Landmark TDR Transfers
                </span>
                <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-zinc-300">
                  Receiving Site Screening
                </span>
              </div>
            </div>

            {/* ── RIGHT PORTION: Image + Heading & Sub-heading on Bottom End ── */}
            <div
              className={`relative overflow-hidden transition-all duration-500 ease-out ${
                hoveredCard === 0
                  ? "h-64 border-t border-white/10 sm:h-72 lg:h-full lg:w-[42%] xl:w-[40%] lg:border-t-0 lg:border-l lg:border-sky-400/25"
                  : "h-80 sm:h-96 lg:h-full lg:w-full"
              }`}
            >
              <img
                src="/capability-air-rights.jpg"
                alt="NYC Air Rights and Supertall Cantilever Architecture"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060e22] via-[#060e22]/65 to-black/35" />

              {/* Floating Top Badge & Icon */}
              <div className="absolute top-4 right-4 left-4 flex items-center justify-between">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/40 bg-sky-950/70 text-sky-300 shadow-md shadow-sky-500/20 backdrop-blur-md">
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M4 22h16" />
                    <path d="M7 22V9a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v13" />
                    <path d="M10 11h4" />
                    <path d="M10 15h4" />
                    <path d="M10 19h4" />
                    <path d="M12 2v5" stroke="#38bdf8" strokeWidth="2.5" />
                    <path d="m9 4 3-3 3 3" stroke="#38bdf8" strokeWidth="2.5" />
                  </svg>
                </div>
                <span className="truncate rounded-full border border-sky-400/40 bg-sky-950/80 px-2.5 py-1 text-[10px] font-bold tracking-wider text-sky-300 uppercase backdrop-blur-md shadow-sm">
                  Unused FAR Clearance
                </span>
              </div>

              {/* Bottom End: Heading + Sub-heading */}
              <div className="absolute right-0 bottom-0 left-0 p-5 sm:p-6">
                <h3 className="font-display text-xl font-bold tracking-tight text-white drop-shadow sm:text-2xl">
                  Air Rights &amp; TDR Clearance
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-200 sm:text-sm">
                  Detect unbuilt zoning envelopes and transferable development rights across adjacent
                  parcels without manual deed examinations or title attorney delays.
                </p>
              </div>
            </div>
          </article>

          {/* ═════════════════════════════════════════════════════════════ */}
          {/* ── CARD 2: Underbuilt Assemblage ── */}
          {/* ═════════════════════════════════════════════════════════════ */}
          <article
            onMouseEnter={() => setHoveredCard(1)}
            onMouseLeave={() => setHoveredCard(null)}
            onClick={() => setHoveredCard(hoveredCard === 1 ? null : 1)}
            className={`group relative flex flex-col overflow-hidden rounded-3xl border bg-[#060e22]/85 shadow-2xl backdrop-blur-xl transition-all duration-500 ease-out cursor-pointer lg:flex-row ${
              hoveredCard === 1
                ? "border-sky-400/60 shadow-sky-500/20 lg:flex-[3.5]"
                : hoveredCard !== null
                ? "border-sky-400/20 opacity-80 lg:flex-[0.8] hover:opacity-100"
                : "border-sky-400/25 shadow-blue-950/40 lg:flex-1 hover:border-sky-400/50"
            }`}
          >
            {/* ── LEFT PORTION: The Rest of the Information (Revealed on hover) ── */}
            <div
              className={`flex flex-1 flex-col justify-between overflow-y-auto transition-all duration-500 ease-out ${
                hoveredCard === 1
                  ? "w-full p-5 opacity-100 sm:p-6 lg:w-[58%] xl:w-[60%] lg:p-7"
                  : "max-h-0 p-0 opacity-0 overflow-hidden lg:max-h-none lg:w-0 lg:p-0 pointer-events-none"
              }`}
            >
              <div>
                {/* Engine Subheader & Toggle */}
                <div className="flex items-center justify-between border-b border-sky-400/20 pb-3">
                  <span className="text-xs font-bold tracking-wider text-sky-300 uppercase">
                    Blockface Assemblage Model
                  </span>
                  <div className="flex rounded-lg border border-sky-400/30 bg-[#060e22]/70 p-0.5 text-[11px]">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setAssemblageView("standalone");
                      }}
                      className={`rounded-md px-2 py-0.5 font-semibold transition ${
                        assemblageView === "standalone"
                          ? "bg-sky-400 text-[#060e22] shadow-sm"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      Standalone
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setAssemblageView("assembled");
                      }}
                      className={`rounded-md px-2 py-0.5 font-semibold transition ${
                        assemblageView === "assembled"
                          ? "bg-sky-400 text-[#060e22] shadow-sm"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      Assembled (3 Lots)
                    </button>
                  </div>
                </div>

                {/* Interactive Assemblage Content */}
                {assemblageView === "assembled" ? (
                  <div className="mt-4 space-y-3">
                    <div className="grid grid-cols-3 gap-2 text-center text-xs">
                      <div className="rounded-xl border border-sky-400/30 bg-sky-500/15 p-2">
                        <span className="block text-[10px] text-sky-200">Lot 18</span>
                        <span className="font-bold text-white">50 ft Front</span>
                        <span className="text-[10px] text-sky-300">1.8 FAR</span>
                      </div>
                      <div className="rounded-xl border border-sky-400/30 bg-sky-500/15 p-2">
                        <span className="block text-[10px] text-sky-200">Lot 20</span>
                        <span className="font-bold text-white">50 ft Front</span>
                        <span className="text-[10px] text-sky-300">2.1 FAR</span>
                      </div>
                      <div className="rounded-xl border border-sky-400/30 bg-sky-500/15 p-2">
                        <span className="block text-[10px] text-sky-200">Lot 22</span>
                        <span className="font-bold text-white">50 ft Front</span>
                        <span className="text-[10px] text-sky-300">1.6 FAR</span>
                      </div>
                    </div>

                    <div className="rounded-xl border border-sky-400/40 bg-sky-400/10 p-3 text-xs">
                      <div className="flex justify-between font-semibold">
                        <span className="text-zinc-300">Combined Frontage:</span>
                        <span className="text-white">150 ft (Full Blockface)</span>
                      </div>
                      <div className="mt-1 flex justify-between font-semibold">
                        <span className="text-zinc-300">Assembled Capacity:</span>
                        <span className="font-bold text-sky-300">187,500 sq ft (10.0 FAR)</span>
                      </div>
                      <div className="mt-1 flex justify-between font-semibold">
                        <span className="text-zinc-300">Yield Multiplier:</span>
                        <span className="font-bold text-emerald-400">+3.8x Development Scale</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="mt-4 space-y-2 rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-zinc-300">
                    <p className="leading-relaxed">
                      Standalone parcels restricted by individual lot width constraints and setback rules.
                      Limited to low-scale redevelopment without contiguous block consolidation.
                    </p>
                    <div className="flex justify-between pt-1 font-semibold text-zinc-400">
                      <span>Avg Standalone Area: 6,250 sq ft</span>
                      <span>Avg Built FAR: 1.83</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Bottom Capabilities Tags */}
              <div className="mt-5 flex flex-wrap gap-2 border-t border-white/10 pt-4 text-xs">
                <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-zinc-300">
                  Contiguous BBL Clustering
                </span>
                <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-zinc-300">
                  Blockface Aggregation
                </span>
                <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-zinc-300">
                  Corner Lot Premiums
                </span>
              </div>
            </div>

            {/* ── RIGHT PORTION: Image + Heading & Sub-heading on Bottom End ── */}
            <div
              className={`relative overflow-hidden transition-all duration-500 ease-out ${
                hoveredCard === 1
                  ? "h-64 border-t border-white/10 sm:h-72 lg:h-full lg:w-[42%] xl:w-[40%] lg:border-t-0 lg:border-l lg:border-sky-400/25"
                  : "h-80 sm:h-96 lg:h-full lg:w-full"
              }`}
            >
              <img
                src="/capability-assemblage.jpg"
                alt="New York City Avenue Corner Contiguous Buildings Aerial"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060e22] via-[#060e22]/65 to-black/35" />

              {/* Floating Top Badge & Icon */}
              <div className="absolute top-4 right-4 left-4 flex items-center justify-between">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/40 bg-sky-950/70 text-sky-300 shadow-md shadow-sky-500/20 backdrop-blur-md">
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <rect x="3" y="3" width="7" height="7" rx="1" />
                    <rect x="14" y="3" width="7" height="7" rx="1" />
                    <rect x="3" y="14" width="7" height="7" rx="1" />
                    <path d="M14 14h7v7h-7z" stroke="#38bdf8" strokeWidth="2.5" />
                    <path d="M10 6.5h4" stroke="#38bdf8" strokeWidth="2" />
                    <path d="M6.5 10v4" stroke="#38bdf8" strokeWidth="2" />
                    <path d="M17.5 10v4" stroke="#38bdf8" strokeWidth="2" />
                  </svg>
                </div>
                <span className="truncate rounded-full border border-sky-400/40 bg-sky-950/80 px-2.5 py-1 text-[10px] font-bold tracking-wider text-sky-300 uppercase backdrop-blur-md shadow-sm">
                  Multi-Parcel Clustering
                </span>
              </div>

              {/* Bottom End: Heading + Sub-heading */}
              <div className="absolute right-0 bottom-0 left-0 p-5 sm:p-6">
                <h3 className="font-display text-xl font-bold tracking-tight text-white drop-shadow sm:text-2xl">
                  Underbuilt Assemblage Analysis
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-200 sm:text-sm">
                  Scan contiguous tax lots operating significantly beneath zoning capacity to pinpoint
                  assemblage candidates and model consolidated blockface development yields.
                </p>
              </div>
            </div>
          </article>

          {/* ═════════════════════════════════════════════════════════════ */}
          {/* ── CARD 3: Zoning & FAR Clearance ── */}
          {/* ═════════════════════════════════════════════════════════════ */}
          <article
            onMouseEnter={() => setHoveredCard(2)}
            onMouseLeave={() => setHoveredCard(null)}
            onClick={() => setHoveredCard(hoveredCard === 2 ? null : 2)}
            className={`group relative flex flex-col overflow-hidden rounded-3xl border bg-[#060e22]/85 shadow-2xl backdrop-blur-xl transition-all duration-500 ease-out cursor-pointer lg:flex-row ${
              hoveredCard === 2
                ? "border-sky-400/60 shadow-sky-500/20 lg:flex-[3.5]"
                : hoveredCard !== null
                ? "border-sky-400/20 opacity-80 lg:flex-[0.8] hover:opacity-100"
                : "border-sky-400/25 shadow-blue-950/40 lg:flex-1 hover:border-sky-400/50"
            }`}
          >
            {/* ── LEFT PORTION: The Rest of the Information (Revealed on hover) ── */}
            <div
              className={`flex flex-1 flex-col justify-between overflow-y-auto transition-all duration-500 ease-out ${
                hoveredCard === 2
                  ? "w-full p-5 opacity-100 sm:p-6 lg:w-[58%] xl:w-[60%] lg:p-7"
                  : "max-h-0 p-0 opacity-0 overflow-hidden lg:max-h-none lg:w-0 lg:p-0 pointer-events-none"
              }`}
            >
              <div>
                {/* Engine Subheader & Tabs */}
                <div className="flex items-center justify-between border-b border-sky-400/20 pb-3">
                  <span className="text-xs font-bold tracking-wider text-sky-300 uppercase">
                    Zoning Matrix Inspector
                  </span>
                  <div className="flex gap-1 text-[11px]">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setZoningTab("commercial");
                      }}
                      className={`rounded-lg px-2 py-0.5 font-semibold transition ${
                        zoningTab === "commercial"
                          ? "border border-sky-400/40 bg-sky-500/20 text-sky-200"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      Commercial
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setZoningTab("residential");
                      }}
                      className={`rounded-lg px-2 py-0.5 font-semibold transition ${
                        zoningTab === "residential"
                          ? "border border-sky-400/40 bg-sky-500/20 text-sky-200"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      Residential
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setZoningTab("mih");
                      }}
                      className={`rounded-lg px-2 py-0.5 font-semibold transition ${
                        zoningTab === "mih"
                          ? "border border-sky-400/40 bg-sky-500/20 text-sky-200"
                          : "text-zinc-400 hover:text-white"
                      }`}
                    >
                      MIH
                    </button>
                  </div>
                </div>

                {/* Matrix Detail Display */}
                <div className="mt-4 space-y-2 text-xs">
                  {zoningTab === "commercial" && (
                    <>
                      <div className="flex justify-between text-zinc-300">
                        <span>Max Allowable Commercial FAR:</span>
                        <span className="font-mono font-bold text-white">10.0 FAR</span>
                      </div>
                      <div className="flex justify-between text-zinc-300">
                        <span>Special Midtown District Overlay:</span>
                        <span className="font-semibold text-sky-300">Passed (Subdistrict Tier 1)</span>
                      </div>
                      <div className="flex justify-between text-zinc-300">
                        <span>Sky Exposure Plane Compliance:</span>
                        <span className="font-semibold text-emerald-400">100% Cleared</span>
                      </div>
                    </>
                  )}

                  {zoningTab === "residential" && (
                    <>
                      <div className="flex justify-between text-zinc-300">
                        <span>Max Equivalent Residential FAR:</span>
                        <span className="font-mono font-bold text-white">10.0 FAR</span>
                      </div>
                      <div className="flex justify-between text-zinc-300">
                        <span>Street Wall Height Envelope:</span>
                        <span className="font-semibold text-sky-300">85 – 150 ft Contextual</span>
                      </div>
                      <div className="flex justify-between text-zinc-300">
                        <span>Required Rear Yard Equivalent:</span>
                        <span className="font-semibold text-emerald-400">30 ft Compliant</span>
                      </div>
                    </>
                  )}

                  {zoningTab === "mih" && (
                    <>
                      <div className="flex justify-between text-zinc-300">
                        <span>Mandatory Inclusionary Housing:</span>
                        <span className="font-semibold text-sky-300">Option 1 &amp; 2 Applicable</span>
                      </div>
                      <div className="flex justify-between text-zinc-300">
                        <span>Maximum Bonus FAR Ceiling:</span>
                        <span className="font-mono font-bold text-white">Up to 12.0 FAR (+20%)</span>
                      </div>
                      <div className="flex justify-between text-zinc-300">
                        <span>Affordable Floor Area Ratio:</span>
                        <span className="font-semibold text-emerald-400">25% at 60% AMI Modeled</span>
                      </div>
                    </>
                  )}
                </div>

                <div className="mt-3.5 flex items-center justify-between border-t border-sky-400/20 pt-2.5 text-[11px]">
                  <span className="text-zinc-400">Resolution Verification:</span>
                  <span className="flex items-center gap-1 font-semibold text-sky-300">
                    <svg className="h-3.5 w-3.5 text-sky-400" viewBox="0 0 20 20" fill="currentColor">
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
                        clipRule="evenodd"
                      />
                    </svg>
                    Audit-Grade Compliance
                  </span>
                </div>
              </div>

              {/* Bottom Capabilities Tags */}
              <div className="mt-5 flex flex-wrap gap-2 border-t border-white/10 pt-4 text-xs">
                <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-zinc-300">
                  Special District Overlays
                </span>
                <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-zinc-300">
                  Height Factor Compliance
                </span>
                <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-zinc-300">
                  MIH Density Bonus
                </span>
              </div>
            </div>

            {/* ── RIGHT PORTION: Image + Heading & Sub-heading on Bottom End ── */}
            <div
              className={`relative overflow-hidden transition-all duration-500 ease-out ${
                hoveredCard === 2
                  ? "h-64 border-t border-white/10 sm:h-72 lg:h-full lg:w-[42%] xl:w-[40%] lg:border-t-0 lg:border-l lg:border-sky-400/25"
                  : "h-80 sm:h-96 lg:h-full lg:w-full"
              }`}
            >
              <img
                src="/capability-zoning.jpg"
                alt="Midtown Manhattan Stepped Skyscraper Zoning Setbacks"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060e22] via-[#060e22]/65 to-black/35" />

              {/* Floating Top Badge & Icon */}
              <div className="absolute top-4 right-4 left-4 flex items-center justify-between">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/40 bg-sky-950/70 text-sky-300 shadow-md shadow-sky-500/20 backdrop-blur-md">
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 3v4" stroke="#38bdf8" strokeWidth="2.5" />
                    <path d="M12 17v4" stroke="#38bdf8" strokeWidth="2.5" />
                    <path d="M3 12h4" stroke="#38bdf8" strokeWidth="2.5" />
                    <path d="M17 12h4" stroke="#38bdf8" strokeWidth="2.5" />
                    <path d="m8.5 8.5 7 7" />
                    <circle cx="12" cy="12" r="2" fill="currentColor" />
                  </svg>
                </div>
                <span className="truncate rounded-full border border-sky-400/40 bg-sky-950/80 px-2.5 py-1 text-[10px] font-bold tracking-wider text-sky-300 uppercase backdrop-blur-md shadow-sm">
                  33-Attribute Rules Engine
                </span>
              </div>

              {/* Bottom End: Heading + Sub-heading */}
              <div className="absolute right-0 bottom-0 left-0 p-5 sm:p-6">
                <h3 className="font-display text-xl font-bold tracking-tight text-white drop-shadow sm:text-2xl">
                  Zoning &amp; FAR Clearance
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-200 sm:text-sm">
                  Instant programmatic clearance across NYC contextual zoning codes, special purpose
                  districts, and bulk regulations without manual PDF cross-referencing.
                </p>
              </div>
            </div>
          </article>

          {/* ═════════════════════════════════════════════════════════════ */}
          {/* ── CARD 4: Due Diligence ── */}
          {/* ═════════════════════════════════════════════════════════════ */}
          <article
            onMouseEnter={() => setHoveredCard(3)}
            onMouseLeave={() => setHoveredCard(null)}
            onClick={() => setHoveredCard(hoveredCard === 3 ? null : 3)}
            className={`group relative flex flex-col overflow-hidden rounded-3xl border bg-[#060e22]/85 shadow-2xl backdrop-blur-xl transition-all duration-500 ease-out cursor-pointer lg:flex-row ${
              hoveredCard === 3
                ? "border-sky-400/60 shadow-sky-500/20 lg:flex-[3.5]"
                : hoveredCard !== null
                ? "border-sky-400/20 opacity-80 lg:flex-[0.8] hover:opacity-100"
                : "border-sky-400/25 shadow-blue-950/40 lg:flex-1 hover:border-sky-400/50"
            }`}
          >
            {/* ── LEFT PORTION: The Rest of the Information (Revealed on hover) ── */}
            <div
              className={`flex flex-1 flex-col justify-between overflow-y-auto transition-all duration-500 ease-out ${
                hoveredCard === 3
                  ? "w-full p-5 opacity-100 sm:p-6 lg:w-[58%] xl:w-[60%] lg:p-7"
                  : "max-h-0 p-0 opacity-0 overflow-hidden lg:max-h-none lg:w-0 lg:p-0 pointer-events-none"
              }`}
            >
              <div>
                {/* Engine Subheader */}
                <div className="flex items-center justify-between border-b border-sky-400/20 pb-3">
                  <span className="text-xs font-bold tracking-wider text-sky-300 uppercase">
                    Audit-Grade Dossier Grid
                  </span>
                  <span className="font-mono text-xs font-semibold text-emerald-400">
                    Verified Clean
                  </span>
                </div>

                {/* 4-Source Verification Grid */}
                <div className="mt-4 space-y-2 text-xs">
                  <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#060e22]/60 px-3 py-2">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-emerald-400" />
                      <span className="font-semibold text-white">DOB BIS / NOW:</span>
                    </div>
                    <span className="font-mono text-zinc-300">0 Stop-Work Orders</span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#060e22]/60 px-3 py-2">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-emerald-400" />
                      <span className="font-semibold text-white">ACRIS Deeds:</span>
                    </div>
                    <span className="font-mono text-zinc-300">Fee Simple • Clear Chain</span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#060e22]/60 px-3 py-2">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-emerald-400" />
                      <span className="font-semibold text-white">LPC Historic:</span>
                    </div>
                    <span className="font-mono text-zinc-300">Non-Landmark Status</span>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#060e22]/60 px-3 py-2">
                    <div className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full bg-sky-400" />
                      <span className="font-semibold text-white">FEMA Layer:</span>
                    </div>
                    <span className="font-mono text-zinc-300">Zone X (Minimal Risk)</span>
                  </div>
                </div>

                <div className="mt-3.5 flex items-center justify-between border-t border-sky-400/20 pt-2.5 text-[11px]">
                  <span className="text-zinc-400">Cryptographic Proof:</span>
                  <span className="font-mono text-sky-300">SHA-256 Audit Stamped</span>
                </div>
              </div>

              {/* Bottom Capabilities Tags */}
              <div className="mt-5 flex flex-wrap gap-2 border-t border-white/10 pt-4 text-xs">
                <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-zinc-300">
                  DOB Violations Search
                </span>
                <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-zinc-300">
                  ACRIS Conveyance Audit
                </span>
                <span className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-zinc-300">
                  FEMA Flood Hazard Map
                </span>
              </div>
            </div>

            {/* ── RIGHT PORTION: Image + Heading & Sub-heading on Bottom End ── */}
            <div
              className={`relative overflow-hidden transition-all duration-500 ease-out ${
                hoveredCard === 3
                  ? "h-64 border-t border-white/10 sm:h-72 lg:h-full lg:w-[42%] xl:w-[40%] lg:border-t-0 lg:border-l lg:border-sky-400/25"
                  : "h-80 sm:h-96 lg:h-full lg:w-full"
              }`}
            >
              <img
                src="/capability-due-diligence.jpg"
                alt="Manhattan Municipal Building Institutional Civic Architecture"
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#060e22] via-[#060e22]/65 to-black/35" />

              {/* Floating Top Badge & Icon */}
              <div className="absolute top-4 right-4 left-4 flex items-center justify-between">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-sky-400/40 bg-sky-950/70 text-sky-300 shadow-md shadow-sky-500/20 backdrop-blur-md">
                  <svg
                    className="h-5 w-5"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <path d="m9 12 2 2 4-4" stroke="#38bdf8" strokeWidth="2.5" />
                  </svg>
                </div>
                <span className="truncate rounded-full border border-sky-400/40 bg-sky-950/80 px-2.5 py-1 text-[10px] font-bold tracking-wider text-sky-300 uppercase backdrop-blur-md shadow-sm">
                  Multi-Agency Cross-Index
                </span>
              </div>

              {/* Bottom End: Heading + Sub-heading */}
              <div className="absolute right-0 bottom-0 left-0 p-5 sm:p-6">
                <h3 className="font-display text-xl font-bold tracking-tight text-white drop-shadow sm:text-2xl">
                  Audit-Grade Due Diligence
                </h3>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-200 sm:text-sm">
                  Instant cross-referencing of DOB active violations, ACRIS deed encumbrances, LPC
                  landmark boundaries, and FEMA flood hazard layers in one audit-ready dossier.
                </p>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
