import { useEffect, useRef, useState } from "react";

export default function CoreCapabilities() {
  const sectionRef = useRef(null);

  // Active / hovered card index (null when none active)
  const [activeCard, setActiveCard] = useState(null);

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

  const cards = [
    {
      id: 0,
      title: "Air Rights & TDR Clearance",
      subtitle:
        "Detect unbuilt zoning envelopes and transferable development rights across adjacent parcels without title attorney delays.",
      image: "/capability-air-rights.jpg",
      alt: "NYC Air Rights and Supertall Cantilever Architecture",
      backContent: (
        <div className="flex h-full flex-col justify-between text-xs">
          <div>
            <div className="flex items-center justify-between border-b border-sky-400/20 pb-2">
              <span className="text-[11px] font-bold tracking-wider text-sky-300 uppercase">
                Air Rights Engine
              </span>
              <span className="font-mono text-[10px] font-semibold text-zinc-400">
                BBL 1-00841-0012
              </span>
            </div>

            {/* Interactive Live FAR Gauge */}
            <div className="mt-3 rounded-xl border border-sky-400/30 bg-gradient-to-br from-sky-500/10 via-[#060e22]/90 to-[#091b3e]/60 p-3 shadow-md shadow-sky-950/40 backdrop-blur-md">
              <div className="flex items-center justify-between text-[10px]">
                <span className="text-zinc-300">Zoning Code</span>
                <span className="flex items-center gap-1 font-semibold text-sky-300">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-400" />
                  Midtown C6-4
                </span>
              </div>

              <div className="mt-2">
                <div className="flex justify-between text-[9px] font-semibold">
                  <span className="text-zinc-300">Built: 2.4 (21.6K)</span>
                  <span className="text-sky-300">Max: 10.0 (90K)</span>
                </div>
                <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-blue-950/80 p-0.5 ring-1 ring-white/10">
                  <div className="flex h-full w-full rounded-full">
                    <div className="h-full w-[24%] rounded-l-full bg-zinc-400" />
                    <div className="h-full w-[76%] rounded-r-full bg-gradient-to-r from-sky-400 to-blue-400 shadow-[0_0_8px_rgba(56,189,248,0.6)]" />
                  </div>
                </div>
              </div>

              <div className="mt-2.5 flex items-center justify-between border-t border-sky-400/20 pt-2 text-[10px]">
                <div>
                  <span className="block text-[9px] text-zinc-400">Transferable Surplus</span>
                  <span className="font-mono text-xs font-bold text-white">
                    +68,400 <span className="text-[9px] font-sans text-sky-400">sq ft</span>
                  </span>
                </div>
                <div className="text-right">
                  <span className="block text-[9px] text-zinc-400">ZLM Status</span>
                  <span className="rounded border border-sky-400/30 bg-sky-400/15 px-1.5 py-0.5 text-[9px] font-semibold text-sky-200">
                    Lot 14 Cleared
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-2.5 space-y-1 text-[10px]">
              <div className="flex items-center justify-between rounded-lg border border-white/10 bg-[#060e22]/60 px-2 py-1">
                <span className="text-zinc-300">Receiving Site Envelope:</span>
                <span className="font-semibold text-emerald-400">Within Height Limit</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-white/10 bg-[#060e22]/60 px-2 py-1">
                <span className="text-zinc-300">Landmark TDR Ratio:</span>
                <span className="font-mono text-sky-300">1:1 Standard DCP</span>
              </div>
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1 border-t border-white/10 pt-2 text-[9px]">
            <span className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-zinc-300">
              Zoning Lot Mergers
            </span>
            <span className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-zinc-300">
              Landmark TDR
            </span>
            <span className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-zinc-300">
              Receiving Sites
            </span>
          </div>
        </div>
      ),
    },
    {
      id: 1,
      title: "Underbuilt Assemblage Analysis",
      subtitle:
        "Scan contiguous tax lots operating significantly beneath zoning capacity to model consolidated blockface development yields.",
      image: "/capability-assemblage.jpg",
      alt: "New York City Avenue Corner Contiguous Buildings Aerial",
      backContent: (
        <div className="flex h-full flex-col justify-between text-xs">
          <div>
            <div className="flex items-center justify-between border-b border-sky-400/20 pb-2">
              <span className="text-[11px] font-bold tracking-wider text-sky-300 uppercase">
                Assemblage Model
              </span>
              <div className="flex rounded-md border border-sky-400/30 bg-[#060e22]/70 p-0.5 text-[9px]">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setAssemblageView("standalone");
                  }}
                  className={`rounded px-1.5 py-0.5 font-semibold transition ${
                    assemblageView === "standalone"
                      ? "bg-sky-400 text-[#060e22] shadow-sm"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Solo
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setAssemblageView("assembled");
                  }}
                  className={`rounded px-1.5 py-0.5 font-semibold transition ${
                    assemblageView === "assembled"
                      ? "bg-sky-400 text-[#060e22] shadow-sm"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Assembled (3)
                </button>
              </div>
            </div>

            {assemblageView === "assembled" ? (
              <div className="mt-3 space-y-2">
                <div className="grid grid-cols-3 gap-1 text-center text-[9px]">
                  <div className="rounded-lg border border-sky-400/30 bg-sky-500/15 p-1">
                    <span className="block text-sky-200">Lot 18</span>
                    <span className="font-bold text-white">50 ft</span>
                    <span className="text-sky-300">1.8 FAR</span>
                  </div>
                  <div className="rounded-lg border border-sky-400/30 bg-sky-500/15 p-1">
                    <span className="block text-sky-200">Lot 20</span>
                    <span className="font-bold text-white">50 ft</span>
                    <span className="text-sky-300">2.1 FAR</span>
                  </div>
                  <div className="rounded-lg border border-sky-400/30 bg-sky-500/15 p-1">
                    <span className="block text-sky-200">Lot 22</span>
                    <span className="font-bold text-white">50 ft</span>
                    <span className="text-sky-300">1.6 FAR</span>
                  </div>
                </div>

                <div className="rounded-xl border border-sky-400/40 bg-sky-400/10 p-2 text-[10px]">
                  <div className="flex justify-between font-semibold">
                    <span className="text-zinc-300">Combined Frontage:</span>
                    <span className="text-white">150 ft Blockface</span>
                  </div>
                  <div className="mt-0.5 flex justify-between font-semibold">
                    <span className="text-zinc-300">Assembled Capacity:</span>
                    <span className="font-bold text-sky-300">187.5K sq ft (10.0 FAR)</span>
                  </div>
                  <div className="mt-0.5 flex justify-between font-semibold">
                    <span className="text-zinc-300">Yield Multiplier:</span>
                    <span className="font-bold text-emerald-400">+3.8x Yield Multiple</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-3 space-y-1 rounded-xl border border-white/10 bg-white/5 p-2 text-[10px] text-zinc-300">
                <p className="leading-relaxed">
                  Standalone parcels restricted by individual lot width constraints and setback rules.
                </p>
                <div className="flex justify-between pt-0.5 font-semibold text-zinc-400 text-[9px]">
                  <span>Avg Area: 6,250 sq ft</span>
                  <span>Avg FAR: 1.83</span>
                </div>
              </div>
            )}
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1 border-t border-white/10 pt-2 text-[9px]">
            <span className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-zinc-300">
              BBL Clustering
            </span>
            <span className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-zinc-300">
              Blockface Assembly
            </span>
            <span className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-zinc-300">
              Corner Premiums
            </span>
          </div>
        </div>
      ),
    },
    {
      id: 2,
      title: "Zoning & FAR Clearance",
      subtitle:
        "Instant programmatic clearance across NYC contextual zoning codes, special districts, and bulk regulations without manual PDFs.",
      image: "/capability-zoning.jpg",
      alt: "Midtown Manhattan Stepped Skyscraper Zoning Setbacks",
      backContent: (
        <div className="flex h-full flex-col justify-between text-xs">
          <div>
            <div className="flex items-center justify-between border-b border-sky-400/20 pb-2">
              <span className="text-[11px] font-bold tracking-wider text-sky-300 uppercase">
                Zoning Inspector
              </span>
              <div className="flex gap-1 text-[9px]">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoningTab("commercial");
                  }}
                  className={`rounded px-1.5 py-0.5 font-semibold transition ${
                    zoningTab === "commercial"
                      ? "border border-sky-400/40 bg-sky-500/20 text-sky-200"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Comm
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoningTab("residential");
                  }}
                  className={`rounded px-1.5 py-0.5 font-semibold transition ${
                    zoningTab === "residential"
                      ? "border border-sky-400/40 bg-sky-500/20 text-sky-200"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Resi
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoningTab("mih");
                  }}
                  className={`rounded px-1.5 py-0.5 font-semibold transition ${
                    zoningTab === "mih"
                      ? "border border-sky-400/40 bg-sky-500/20 text-sky-200"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  MIH
                </button>
              </div>
            </div>

            <div className="mt-3 space-y-1.5 text-[10px]">
              {zoningTab === "commercial" && (
                <>
                  <div className="flex justify-between text-zinc-300">
                    <span>Max Allowable Comm FAR:</span>
                    <span className="font-mono font-bold text-white">10.0 FAR</span>
                  </div>
                  <div className="flex justify-between text-zinc-300">
                    <span>Midtown District Overlay:</span>
                    <span className="font-semibold text-sky-300">Tier 1 Cleared</span>
                  </div>
                  <div className="flex justify-between text-zinc-300">
                    <span>Sky Exposure Plane:</span>
                    <span className="font-semibold text-emerald-400">100% Passed</span>
                  </div>
                </>
              )}

              {zoningTab === "residential" && (
                <>
                  <div className="flex justify-between text-zinc-300">
                    <span>Max Equivalent Resi FAR:</span>
                    <span className="font-mono font-bold text-white">10.0 FAR</span>
                  </div>
                  <div className="flex justify-between text-zinc-300">
                    <span>Street Wall Envelope:</span>
                    <span className="font-semibold text-sky-300">85–150 ft Contextual</span>
                  </div>
                  <div className="flex justify-between text-zinc-300">
                    <span>Rear Yard Equivalent:</span>
                    <span className="font-semibold text-emerald-400">30 ft Compliant</span>
                  </div>
                </>
              )}

              {zoningTab === "mih" && (
                <>
                  <div className="flex justify-between text-zinc-300">
                    <span>Inclusionary Housing:</span>
                    <span className="font-semibold text-sky-300">Option 1 &amp; 2 Applicable</span>
                  </div>
                  <div className="flex justify-between text-zinc-300">
                    <span>Bonus FAR Ceiling:</span>
                    <span className="font-mono font-bold text-white">12.0 FAR (+20%)</span>
                  </div>
                  <div className="flex justify-between text-zinc-300">
                    <span>Affordable Ratio:</span>
                    <span className="font-semibold text-emerald-400">25% @ 60% AMI</span>
                  </div>
                </>
              )}
            </div>

            <div className="mt-2.5 flex items-center justify-between border-t border-sky-400/20 pt-1.5 text-[9px]">
              <span className="text-zinc-400">Resolution Status:</span>
              <span className="flex items-center gap-1 font-semibold text-sky-300">
                <svg className="h-2.5 w-2.5 text-sky-400" viewBox="0 0 20 20" fill="currentColor">
                  <path
                    fillRule="evenodd"
                    d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z"
                    clipRule="evenodd"
                  />
                </svg>
                Audit-Grade Compliant
              </span>
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1 border-t border-white/10 pt-2 text-[9px]">
            <span className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-zinc-300">
              Special Overlays
            </span>
            <span className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-zinc-300">
              Height Factor
            </span>
            <span className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-zinc-300">
              MIH Density Bonus
            </span>
          </div>
        </div>
      ),
    },
    {
      id: 3,
      title: "Audit-Grade Due Diligence",
      subtitle:
        "Instant cross-referencing of DOB active violations, ACRIS deed encumbrances, LPC landmarks, and FEMA flood zones.",
      image: "/capability-due-diligence.jpg",
      alt: "Manhattan Municipal Building Institutional Civic Architecture",
      backContent: (
        <div className="flex h-full flex-col justify-between text-xs">
          <div>
            <div className="flex items-center justify-between border-b border-sky-400/20 pb-2">
              <span className="text-[11px] font-bold tracking-wider text-sky-300 uppercase">
                Dossier Grid
              </span>
              <span className="font-mono text-[10px] font-semibold text-emerald-400">
                Verified Clean
              </span>
            </div>

            <div className="mt-3 space-y-1 text-[10px]">
              <div className="flex items-center justify-between rounded-lg border border-white/10 bg-[#060e22]/60 px-2 py-1">
                <div className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span className="font-semibold text-white">DOB NOW:</span>
                </div>
                <span className="font-mono text-zinc-300 text-[9px]">0 Stop-Work Orders</span>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-white/10 bg-[#060e22]/60 px-2 py-1">
                <div className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span className="font-semibold text-white">ACRIS Deeds:</span>
                </div>
                <span className="font-mono text-zinc-300 text-[9px]">Fee Simple • Clear</span>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-white/10 bg-[#060e22]/60 px-2 py-1">
                <div className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span className="font-semibold text-white">LPC Historic:</span>
                </div>
                <span className="font-mono text-zinc-300 text-[9px]">Non-Landmark</span>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-white/10 bg-[#060e22]/60 px-2 py-1">
                <div className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                  <span className="font-semibold text-white">FEMA Layer:</span>
                </div>
                <span className="font-mono text-zinc-300 text-[9px]">Zone X (Minimal)</span>
              </div>
            </div>

            <div className="mt-2.5 flex items-center justify-between border-t border-sky-400/20 pt-1.5 text-[9px]">
              <span className="text-zinc-400">Cryptographic Proof:</span>
              <span className="font-mono text-sky-300">SHA-256 Stamped</span>
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1 border-t border-white/10 pt-2 text-[9px]">
            <span className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-zinc-300">
              DOB Search
            </span>
            <span className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-zinc-300">
              ACRIS Chain
            </span>
            <span className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-zinc-300">
              FEMA Hazard Map
            </span>
          </div>
        </div>
      ),
    },
  ];

  // Progressive negative margin for tightly stacked cards
  const getCardOffsetClasses = (idx) => {
    switch (idx) {
      case 0:
        return "z-10";
      case 1:
        return "-ml-36 sm:-ml-40 lg:-ml-44 xl:-ml-48 z-20";
      case 2:
        return "-ml-36 sm:-ml-40 lg:-ml-44 xl:-ml-48 z-30";
      case 3:
        return "-ml-36 sm:-ml-40 lg:-ml-44 xl:-ml-48 z-40";
      default:
        return "z-10";
    }
  };

  return (
    <section
      id="capabilities"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#060e22] py-20 text-white lg:py-28"
    >
      {/* ── Base Deep Blue Atmosphere matching Hero & Portal Contrast ── */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#060e22] via-[#091b3e] to-[#040816]"
        aria-hidden="true"
      />

      {/* ── Ambient Radial Glows ── */}
      <div
        className="pointer-events-none absolute -top-40 right-1/4 h-[30rem] w-[30rem] rounded-full bg-sky-500/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-1/2 -left-32 h-80 w-80 rounded-full bg-blue-600/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-32 right-10 h-72 w-72 rounded-full bg-indigo-600/15 blur-3xl"
        aria-hidden="true"
      />

      {/* ── Tiny NYC PropTech & GIS Icons Scattered Across Background ── */}
      <div className="pointer-events-none absolute inset-0 select-none overflow-hidden" aria-hidden="true">
        {/* 1. Skyscraper Envelope (Top Left) */}
        <div className="absolute top-[6%] left-[4%] rotate-[-12deg] text-sky-400/20">
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M4 22h16M7 22V7a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v15M10 9h4M10 13h4M10 17h4" />
          </svg>
        </div>

        {/* 2. Tax Parcel Polygon (Top Right) */}
        <div className="absolute top-[10%] right-[7%] rotate-[18deg] text-sky-300/15">
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
            <line x1="9" y1="3" x2="9" y2="18" />
          </svg>
        </div>

        {/* 3. Air Rights Ascending Vector (Upper Mid-Left) */}
        <div className="absolute top-[22%] left-[12%] rotate-[8deg] text-blue-400/20">
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 19V5M5 12l7-7 7 7M5 21h14" />
          </svg>
        </div>

        {/* 4. Zoning Compass (Upper Mid-Right) */}
        <div className="absolute top-[26%] right-[16%] rotate-[-15deg] text-sky-400/20">
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 3v3M12 18v3M3 12h3M18 12h3M9 9l6 6" />
          </svg>
        </div>

        {/* 5. GIS Map Coordinate Pin (Center Left) */}
        <div className="absolute top-[42%] left-[5%] rotate-[-8deg] text-sky-400/15">
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7z" />
            <circle cx="12" cy="9" r="2.5" />
          </svg>
        </div>

        {/* 6. Multi-Parcel Assemblage (Center Right) */}
        <div className="absolute top-[46%] right-[5%] rotate-[12deg] text-blue-400/20">
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
            <rect x="14" y="14" width="7" height="7" rx="1" />
          </svg>
        </div>

        {/* 7. Audit Shield (Lower Mid-Left) */}
        <div className="absolute top-[60%] left-[8%] rotate-[14deg] text-sky-300/15">
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <path d="m9 12 2 2 4-4" />
          </svg>
        </div>

        {/* 8. Title Deed Document (Lower Mid-Right) */}
        <div className="absolute top-[68%] right-[10%] rotate-[-10deg] text-sky-400/20">
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
          </svg>
        </div>

        {/* 9. MapPLUTO Layers / Database (Bottom Left) */}
        <div className="absolute bottom-[16%] left-[6%] rotate-[-16deg] text-blue-400/15">
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <ellipse cx="12" cy="5" rx="9" ry="3" />
            <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3" />
          </svg>
        </div>

        {/* 10. Blueprint Elevation (Bottom Right) */}
        <div className="absolute bottom-[12%] right-[7%] rotate-[15deg] text-sky-400/20">
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M3 21h18M6 21V10l6-4 6 4v11M9 14h6" />
          </svg>
        </div>

        {/* 11. Subtle Ambient Floating Node (Top Center) */}
        <div className="absolute top-[14%] left-[48%] rotate-[-10deg] text-sky-400/10">
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <polygon points="12 2 15 8 22 9 17 14 18 21 12 17 6 21 7 14 2 9 9 8 12 2" />
          </svg>
        </div>

        {/* 12. Floating Coordinate Crosshair (Bottom Center) */}
        <div className="absolute bottom-[10%] left-[40%] rotate-[8deg] text-sky-400/10">
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="8" />
            <line x1="12" y1="2" x2="12" y2="22" />
            <line x1="2" y1="12" x2="22" y2="12" />
          </svg>
        </div>
      </div>

      {/* ── Main Container: Spanning 3/4 of Screen Width ── */}
      <div className="relative z-10 mx-auto w-full px-4 sm:px-6 lg:w-[86%] xl:w-[78%] 2xl:w-[75%] max-w-[1440px]">
        {/* ── Section Header (Reduced, Left-aligned, Aligned to card stack boundaries) ── */}
        <header className="w-full text-left">
          <div
            data-fade
            data-delay="50"
            style={f()}
            className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/30 bg-sky-500/10 px-3 py-1 text-xs font-bold tracking-widest text-sky-300 uppercase shadow-sm shadow-sky-500/20 backdrop-blur-md"
          >
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-400" />
            Core Intelligence Capabilities
          </div>

          <h2
            data-fade
            data-delay="120"
            style={f()}
            className="font-display mt-4 w-full max-w-none text-left text-2xl font-bold tracking-tight text-white uppercase sm:text-3xl md:text-4xl lg:text-[2.65rem] xl:text-[3.15rem] leading-[1.08]"
          >
            ALGORITHMIC PROPERTY INTELLIGENCE FOR{" "}
            <span className="bg-gradient-to-r from-sky-300 via-sky-400 to-blue-500 bg-clip-text text-transparent">
              INSTITUTIONAL NYC REAL ESTATE.
            </span>
          </h2>

          <p
            data-fade
            data-delay="200"
            style={f()}
            className="mt-3.5 w-full max-w-3xl text-left text-sm leading-relaxed text-zinc-300 sm:text-base lg:text-lg"
          >
            Markit turns 857,000+ NYC tax parcels and fragmented municipal records into live,
            actionable development alpha. Hover or tap any card in the deck to inspect its underlying
            algorithmic engine.
          </p>
        </header>

        {/* ═════════════════════════════════════════════════════════════ */}
        {/* ── DESKTOP: Closely Stacked Horizontal Card Deck ── */}
        {/* ═════════════════════════════════════════════════════════════ */}
        <div
          data-fade
          data-delay="300"
          style={f()}
          className="relative mt-10 hidden lg:flex items-center justify-center w-full h-[450px] xl:h-[470px]"
        >
          {cards.map((card, idx) => {
            const isFlipped = activeCard === card.id;
            const isAnyActive = activeCard !== null;
            const isDimmed = isAnyActive && !isFlipped;

            return (
              <div
                key={card.id}
                onMouseEnter={() => setActiveCard(card.id)}
                onMouseLeave={() => setActiveCard(null)}
                onClick={() => setActiveCard(isFlipped ? null : card.id)}
                className={`relative shrink-0 h-[390px] lg:h-[410px] xl:h-[430px] w-[310px] lg:w-[335px] xl:w-[355px] cursor-pointer transition-all duration-500 ease-out ${getCardOffsetClasses(
                  idx
                )} ${
                  isFlipped
                    ? "!z-50 -translate-y-6 scale-[1.03]"
                    : isDimmed
                    ? "opacity-50 blur-[0.5px] scale-[0.98]"
                    : "opacity-100 hover:-translate-y-2 hover:scale-[1.01]"
                }`}
              >
                {/* 3D Flipper Shell */}
                <div
                  className="relative h-full w-full rounded-3xl"
                  style={{ perspective: "1200px" }}
                >
                  <div
                    className="relative h-full w-full rounded-3xl transition-transform duration-700 ease-out"
                    style={{
                      transformStyle: "preserve-3d",
                      transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                    }}
                  >
                    {/* ── FRONT FACE: Only Image + Heading & Subheading ── */}
                    <div
                      className={`absolute inset-0 h-full w-full overflow-hidden rounded-3xl border bg-[#060e22] shadow-2xl transition-all duration-500 ${
                        isFlipped
                          ? "border-sky-400 shadow-sky-500/30"
                          : "border-sky-400/30 shadow-blue-950/60 hover:border-sky-400/50"
                      }`}
                      style={{
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                      }}
                    >
                      <img
                        src={card.image}
                        alt={card.alt}
                        className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#060e22] via-[#060e22]/60 to-black/25" />

                      {/* Bottom End: Only Heading & Subheading */}
                      <div className="absolute right-0 bottom-0 left-0 p-4.5 sm:p-5">
                        <h3 className="font-display text-base font-bold tracking-tight text-white drop-shadow sm:text-lg xl:text-xl">
                          {card.title}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-[11px] sm:text-xs leading-relaxed text-zinc-200 drop-shadow">
                          {card.subtitle}
                        </p>
                      </div>
                    </div>

                    {/* ── BACK FACE: Capability Data (Flipped) ── */}
                    <div
                      className="absolute inset-0 h-full w-full rounded-3xl border border-sky-400/60 bg-gradient-to-br from-[#060e22] via-[#091b3e]/95 to-[#060e22] p-4.5 shadow-2xl shadow-sky-500/25 backdrop-blur-2xl"
                      style={{
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                        transform: "rotateY(180deg)",
                      }}
                    >
                      {card.backContent}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* ═════════════════════════════════════════════════════════════ */}
        {/* ── MOBILE & TABLET: Responsive 3D Flippable Cards Grid ── */}
        {/* ═════════════════════════════════════════════════════════════ */}
        <div className="mt-8 grid grid-cols-1 gap-4.5 sm:grid-cols-2 lg:hidden">
          {cards.map((card) => {
            const isFlipped = activeCard === card.id;

            return (
              <div
                key={card.id}
                onClick={() => setActiveCard(isFlipped ? null : card.id)}
                className="h-[400px] w-full cursor-pointer"
              >
                <div
                  className="relative h-full w-full rounded-3xl"
                  style={{ perspective: "1200px" }}
                >
                  <div
                    className="relative h-full w-full rounded-3xl transition-transform duration-700 ease-out"
                    style={{
                      transformStyle: "preserve-3d",
                      transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                    }}
                  >
                    {/* Mobile Front Face: Only Image + Heading + Subheading */}
                    <div
                      className="absolute inset-0 h-full w-full overflow-hidden rounded-3xl border border-sky-400/30 bg-[#060e22] shadow-2xl"
                      style={{
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                      }}
                    >
                      <img
                        src={card.image}
                        alt={card.alt}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#060e22] via-[#060e22]/60 to-black/25" />

                      <div className="absolute right-0 bottom-0 left-0 p-4.5">
                        <h3 className="font-display text-base font-bold tracking-tight text-white sm:text-lg">
                          {card.title}
                        </h3>
                        <p className="mt-1 text-[11px] leading-relaxed text-zinc-200 line-clamp-2">
                          {card.subtitle}
                        </p>
                      </div>
                    </div>

                    {/* Mobile Back Face */}
                    <div
                      className="absolute inset-0 h-full w-full rounded-3xl border border-sky-400/60 bg-[#060e22] p-4 shadow-2xl shadow-sky-500/25"
                      style={{
                        backfaceVisibility: "hidden",
                        WebkitBackfaceVisibility: "hidden",
                        transform: "rotateY(180deg)",
                      }}
                    >
                      {card.backContent}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
