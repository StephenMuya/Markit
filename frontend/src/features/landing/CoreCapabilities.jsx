import { useEffect, useRef, useState } from "react";

export default function CoreCapabilities() {
  const sectionRef = useRef(null);

  // Hovered / lifted card index (lifts immediately so user can read heading & subheading)
  const [hoveredCard, setHoveredCard] = useState(null);

  // Flipped card index (flips after read delay or on click)
  const [flippedCard, setFlippedCard] = useState(null);

  const flipTimerRef = useRef(null);

  // Card 2: Assemblage toggle state ('standalone' vs 'assembled')
  const [assemblageView, setAssemblageView] = useState("assembled");

  // Card 3: Active Zoning clearance tab
  const [zoningTab, setZoningTab] = useState("commercial");

  // Clear timer on unmount
  useEffect(() => {
    return () => {
      if (flipTimerRef.current) clearTimeout(flipTimerRef.current);
    };
  }, []);

  const handleMouseEnter = (cardId) => {
    if (flipTimerRef.current) clearTimeout(flipTimerRef.current);
    setHoveredCard(cardId);
    // 1.8s read delay so the user can comfortably read heading & subheading on the lifted card before flipping
    flipTimerRef.current = setTimeout(() => {
      setFlippedCard(cardId);
    }, 1800);
  };

  const handleMouseLeave = () => {
    if (flipTimerRef.current) clearTimeout(flipTimerRef.current);
    setHoveredCard(null);
    setFlippedCard(null);
  };

  const handleCardClick = (cardId) => {
    if (flipTimerRef.current) clearTimeout(flipTimerRef.current);
    if (hoveredCard === cardId && flippedCard === cardId) {
      setFlippedCard(null);
    } else {
      setHoveredCard(cardId);
      setFlippedCard(cardId);
    }
  };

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
            <div className="flex items-center justify-between border-b border-sky-400/30 pb-2">
              <span className="text-xs font-bold tracking-wider text-sky-300 uppercase">
                Air Rights Engine
              </span>
              <span className="font-mono text-[11px] font-bold text-zinc-200">
                BBL 1-00841-0012
              </span>
            </div>

            {/* Interactive Live FAR Gauge */}
            <div className="mt-3 rounded-xl border border-sky-400/40 bg-[#0b1d42]/90 p-3 shadow-lg shadow-sky-950/50 backdrop-blur-md">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-zinc-200">Zoning Code</span>
                <span className="flex items-center gap-1.5 font-bold text-sky-300">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-sky-400 shadow-[0_0_6px_rgba(56,189,248,0.8)]" />
                  Midtown C6-4
                </span>
              </div>

              <div className="mt-2.5">
                <div className="flex justify-between text-[11px] font-bold">
                  <span className="text-zinc-200">Built: 2.4 (21.6K)</span>
                  <span className="text-sky-300">Max: 10.0 (90K)</span>
                </div>
                <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full bg-[#050b1a] p-0.5 ring-1 ring-sky-400/30">
                  <div className="flex h-full w-full rounded-full">
                    <div className="h-full w-[24%] rounded-l-full bg-zinc-300" />
                    <div className="h-full w-[76%] rounded-r-full bg-gradient-to-r from-sky-400 to-blue-400 shadow-[0_0_10px_rgba(56,189,248,0.8)]" />
                  </div>
                </div>
              </div>

              <div className="mt-2.5 flex items-center justify-between border-t border-sky-400/30 pt-2 text-xs">
                <div>
                  <span className="block text-[10px] font-semibold text-zinc-300 uppercase tracking-wide">Transferable Surplus</span>
                  <span className="font-mono text-sm font-extrabold text-white">
                    +68,400 <span className="text-[11px] font-sans font-bold text-sky-300">sq ft</span>
                  </span>
                </div>
                <div className="text-right">
                  <span className="block text-[10px] font-semibold text-zinc-300 uppercase tracking-wide">ZLM Status</span>
                  <span className="rounded-md border border-emerald-400/50 bg-emerald-500/20 px-2 py-0.5 text-[11px] font-bold text-emerald-300 shadow-sm">
                    Lot 14 Cleared
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-2.5 space-y-1.5 text-xs">
              <div className="flex items-center justify-between rounded-lg border border-sky-400/30 bg-[#091736]/90 px-2.5 py-1.5 shadow-sm">
                <span className="font-medium text-zinc-200">Receiving Site Envelope:</span>
                <span className="font-bold text-emerald-300">Within Height Limit</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-sky-400/30 bg-[#091736]/90 px-2.5 py-1.5 shadow-sm">
                <span className="font-medium text-zinc-200">Landmark TDR Ratio:</span>
                <span className="font-mono font-bold text-sky-300">1:1 Standard DCP</span>
              </div>
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-sky-400/30 pt-2 text-[10px] font-medium">
            <span className="rounded-md border border-sky-400/30 bg-sky-950/70 px-2 py-0.5 text-sky-200">
              Zoning Lot Mergers
            </span>
            <span className="rounded-md border border-sky-400/30 bg-sky-950/70 px-2 py-0.5 text-sky-200">
              Landmark TDR
            </span>
            <span className="rounded-md border border-sky-400/30 bg-sky-950/70 px-2 py-0.5 text-sky-200">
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
            <div className="flex items-center justify-between border-b border-sky-400/30 pb-2">
              <span className="text-xs font-bold tracking-wider text-sky-300 uppercase">
                Assemblage Model
              </span>
              <div className="flex rounded-md border border-sky-400/40 bg-[#07132e] p-0.5 text-[10px]">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setAssemblageView("standalone");
                  }}
                  className={`rounded px-2 py-0.5 font-bold transition ${
                    assemblageView === "standalone"
                      ? "bg-sky-400 text-zinc-950 shadow-sm"
                      : "text-zinc-300 hover:text-white"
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
                  className={`rounded px-2 py-0.5 font-bold transition ${
                    assemblageView === "assembled"
                      ? "bg-sky-400 text-zinc-950 shadow-sm"
                      : "text-zinc-300 hover:text-white"
                  }`}
                >
                  Assembled (3)
                </button>
              </div>
            </div>

            {assemblageView === "assembled" ? (
              <div className="mt-3 space-y-2">
                <div className="grid grid-cols-3 gap-1.5 text-center text-[10px]">
                  <div className="rounded-lg border border-sky-400/40 bg-[#0b1e42]/90 p-1.5 shadow-sm">
                    <span className="block font-semibold text-sky-200">Lot 18</span>
                    <span className="font-extrabold text-white text-xs">50 ft</span>
                    <span className="block font-mono font-bold text-sky-300 text-[11px]">1.8 FAR</span>
                  </div>
                  <div className="rounded-lg border border-sky-400/40 bg-[#0b1e42]/90 p-1.5 shadow-sm">
                    <span className="block font-semibold text-sky-200">Lot 20</span>
                    <span className="font-extrabold text-white text-xs">50 ft</span>
                    <span className="block font-mono font-bold text-sky-300 text-[11px]">2.1 FAR</span>
                  </div>
                  <div className="rounded-lg border border-sky-400/40 bg-[#0b1e42]/90 p-1.5 shadow-sm">
                    <span className="block font-semibold text-sky-200">Lot 22</span>
                    <span className="font-extrabold text-white text-xs">50 ft</span>
                    <span className="block font-mono font-bold text-sky-300 text-[11px]">1.6 FAR</span>
                  </div>
                </div>

                <div className="rounded-xl border border-sky-400/40 bg-[#0c2049]/90 p-2.5 text-xs shadow-lg">
                  <div className="flex justify-between font-semibold">
                    <span className="text-zinc-200">Combined Frontage:</span>
                    <span className="font-extrabold text-white">150 ft Blockface</span>
                  </div>
                  <div className="mt-1 flex justify-between font-semibold">
                    <span className="text-zinc-200">Assembled Capacity:</span>
                    <span className="font-extrabold font-mono text-sky-300">187.5K sq ft (10.0 FAR)</span>
                  </div>
                  <div className="mt-1 flex justify-between font-semibold">
                    <span className="text-zinc-200">Yield Multiplier:</span>
                    <span className="font-extrabold text-emerald-300">+3.8x Yield Multiple</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-3 space-y-1.5 rounded-xl border border-sky-400/30 bg-[#0c2049]/80 p-2.5 text-xs text-zinc-100 shadow-md">
                <p className="leading-relaxed">
                  Standalone parcels restricted by individual lot width constraints and setback rules.
                </p>
                <div className="flex justify-between pt-1 font-bold text-sky-200 text-[11px]">
                  <span>Avg Area: 6,250 sq ft</span>
                  <span>Avg FAR: 1.83</span>
                </div>
              </div>
            )}
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-sky-400/30 pt-2 text-[10px] font-medium">
            <span className="rounded-md border border-sky-400/30 bg-sky-950/70 px-2 py-0.5 text-sky-200">
              BBL Clustering
            </span>
            <span className="rounded-md border border-sky-400/30 bg-sky-950/70 px-2 py-0.5 text-sky-200">
              Blockface Assembly
            </span>
            <span className="rounded-md border border-sky-400/30 bg-sky-950/70 px-2 py-0.5 text-sky-200">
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
            <div className="flex items-center justify-between border-b border-sky-400/30 pb-2">
              <span className="text-xs font-bold tracking-wider text-sky-300 uppercase">
                Zoning Inspector
              </span>
              <div className="flex gap-1 text-[10px]">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoningTab("commercial");
                  }}
                  className={`rounded px-2 py-0.5 font-bold transition ${
                    zoningTab === "commercial"
                      ? "border border-sky-400 bg-sky-400 text-zinc-950 shadow-sm"
                      : "border border-sky-400/30 bg-[#07132e] text-zinc-200 hover:text-white"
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
                  className={`rounded px-2 py-0.5 font-bold transition ${
                    zoningTab === "residential"
                      ? "border border-sky-400 bg-sky-400 text-zinc-950 shadow-sm"
                      : "border border-sky-400/30 bg-[#07132e] text-zinc-200 hover:text-white"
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
                  className={`rounded px-2 py-0.5 font-bold transition ${
                    zoningTab === "mih"
                      ? "border border-sky-400 bg-sky-400 text-zinc-950 shadow-sm"
                      : "border border-sky-400/30 bg-[#07132e] text-zinc-200 hover:text-white"
                  }`}
                >
                  MIH
                </button>
              </div>
            </div>

            <div className="mt-3 space-y-2 rounded-xl border border-sky-400/40 bg-[#0c2049]/85 p-2.5 text-xs shadow-lg">
              {zoningTab === "commercial" && (
                <>
                  <div className="flex justify-between items-center">
                    <span className="text-zinc-200 font-medium">Max Comm FAR:</span>
                    <span className="font-mono font-extrabold text-white">10.0 FAR</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-zinc-200 font-medium">Midtown Overlay:</span>
                    <span className="font-bold text-sky-300">Tier 1 Cleared</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-zinc-200 font-medium">Sky Exposure Plane:</span>
                    <span className="font-bold text-emerald-300">100% Passed</span>
                  </div>
                </>
              )}

              {zoningTab === "residential" && (
                <>
                  <div className="flex justify-between items-center">
                    <span className="text-zinc-200 font-medium">Max Resi FAR:</span>
                    <span className="font-mono font-extrabold text-white">10.0 FAR</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-zinc-200 font-medium">Street Wall:</span>
                    <span className="font-bold text-sky-300">85–150 ft Contextual</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-zinc-200 font-medium">Rear Yard Equiv:</span>
                    <span className="font-bold text-emerald-300">30 ft Compliant</span>
                  </div>
                </>
              )}

              {zoningTab === "mih" && (
                <>
                  <div className="flex justify-between items-center">
                    <span className="text-zinc-200 font-medium">Inclusionary Housing:</span>
                    <span className="font-bold text-sky-300">Option 1 &amp; 2 Applicable</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-zinc-200 font-medium">Bonus FAR Ceiling:</span>
                    <span className="font-mono font-extrabold text-white">12.0 FAR (+20%)</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-zinc-200 font-medium">Affordable Ratio:</span>
                    <span className="font-bold text-emerald-300">25% @ 60% AMI</span>
                  </div>
                </>
              )}
            </div>

            <div className="mt-2.5 flex items-center justify-between border-t border-sky-400/30 pt-1.5 text-xs">
              <span className="text-zinc-200 font-medium">Resolution Status:</span>
              <span className="flex items-center gap-1 font-bold text-sky-300">
                <svg className="h-3 w-3 text-sky-400" viewBox="0 0 20 20" fill="currentColor">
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

          <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-sky-400/30 pt-2 text-[10px] font-medium">
            <span className="rounded-md border border-sky-400/30 bg-sky-950/70 px-2 py-0.5 text-sky-200">
              Special Overlays
            </span>
            <span className="rounded-md border border-sky-400/30 bg-sky-950/70 px-2 py-0.5 text-sky-200">
              Height Factor
            </span>
            <span className="rounded-md border border-sky-400/30 bg-sky-950/70 px-2 py-0.5 text-sky-200">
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
            <div className="flex items-center justify-between border-b border-sky-400/30 pb-2">
              <span className="text-xs font-bold tracking-wider text-sky-300 uppercase">
                Dossier Grid
              </span>
              <span className="font-mono text-xs font-extrabold text-emerald-300 bg-emerald-500/20 border border-emerald-400/50 px-2 py-0.5 rounded-md shadow-sm">
                Verified Clean
              </span>
            </div>

            <div className="mt-3 space-y-1.5 text-xs">
              <div className="flex items-center justify-between rounded-lg border border-sky-400/30 bg-[#091736]/90 px-2.5 py-1.5 shadow-sm">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
                  <span className="font-bold text-white">DOB NOW:</span>
                </div>
                <span className="font-mono font-bold text-emerald-300 text-[11px]">0 Stop-Work Orders</span>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-sky-400/30 bg-[#091736]/90 px-2.5 py-1.5 shadow-sm">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
                  <span className="font-bold text-white">ACRIS Deeds:</span>
                </div>
                <span className="font-mono font-bold text-sky-200 text-[11px]">Fee Simple • Clear</span>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-sky-400/30 bg-[#091736]/90 px-2.5 py-1.5 shadow-sm">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
                  <span className="font-bold text-white">LPC Historic:</span>
                </div>
                <span className="font-mono font-bold text-sky-200 text-[11px]">Non-Landmark</span>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-sky-400/30 bg-[#091736]/90 px-2.5 py-1.5 shadow-sm">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-sky-400 shadow-[0_0_6px_rgba(56,189,248,0.8)]" />
                  <span className="font-bold text-white">FEMA Layer:</span>
                </div>
                <span className="font-mono font-bold text-sky-200 text-[11px]">Zone X (Minimal)</span>
              </div>
            </div>

            <div className="mt-2.5 flex items-center justify-between border-t border-sky-400/30 pt-1.5 text-xs">
              <span className="text-zinc-200 font-medium">Cryptographic Proof:</span>
              <span className="font-mono font-bold text-sky-300">SHA-256 Stamped</span>
            </div>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1.5 border-t border-sky-400/30 pt-2 text-[10px] font-medium">
            <span className="rounded-md border border-sky-400/30 bg-sky-950/70 px-2 py-0.5 text-sky-200">
              DOB Search
            </span>
            <span className="rounded-md border border-sky-400/30 bg-sky-950/70 px-2 py-0.5 text-sky-200">
              ACRIS Chain
            </span>
            <span className="rounded-md border border-sky-400/30 bg-sky-950/70 px-2 py-0.5 text-sky-200">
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

      {/* ── 28 Unique NYC PropTech & GIS Icons Scattered Across Background ── */}
      <div className="pointer-events-none absolute inset-0 select-none overflow-hidden" aria-hidden="true">
        {/* 1. Skyscraper Envelope (Top Left) */}
        <div className="absolute top-[4%] left-[3%] rotate-[-12deg] text-sky-400/25">
          <svg className="h-10 w-10 sm:h-11 sm:w-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M4 22h16M7 22V7a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v15M10 9h4M10 13h4M10 17h4" />
          </svg>
        </div>

        {/* 2. Tax Parcel Polygon (Top Right) */}
        <div className="absolute top-[5%] right-[5%] rotate-[16deg] text-sky-300/25">
          <svg className="h-10 w-10 sm:h-11 sm:w-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
            <line x1="9" y1="3" x2="9" y2="18" />
          </svg>
        </div>

        {/* 3. Air Rights Ascending Vector (Upper Mid-Left) */}
        <div className="absolute top-[18%] left-[8%] rotate-[8deg] text-blue-400/25">
          <svg className="h-10 w-10 sm:h-11 sm:w-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 19V5M5 12l7-7 7 7M5 21h14" />
          </svg>
        </div>

        {/* 4. Zoning Compass (Upper Mid-Right) */}
        <div className="absolute top-[19%] right-[11%] rotate-[-15deg] text-sky-400/26">
          <svg className="h-10 w-10 sm:h-11 sm:w-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 3v3M12 18v3M3 12h3M18 12h3M9 9l6 6" />
          </svg>
        </div>

        {/* 5. GIS Map Coordinate Pin (Center Left) */}
        <div className="absolute top-[36%] left-[3%] rotate-[-8deg] text-sky-400/25">
          <svg className="h-10 w-10 sm:h-11 sm:w-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 2a7 7 0 0 0-7 7c0 5.25 7 13 7 13s7-7.75 7-13a7 7 0 0 0-7-7z" />
            <circle cx="12" cy="9" r="2.5" />
          </svg>
        </div>

        {/* 6. Multi-Parcel Assemblage (Center Right) */}
        <div className="absolute top-[38%] right-[4%] rotate-[12deg] text-blue-400/26">
          <svg className="h-10 w-10 sm:h-11 sm:w-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="3" width="7" height="7" rx="1" />
            <rect x="14" y="3" width="7" height="7" rx="1" />
            <rect x="3" y="14" width="7" height="7" rx="1" />
            <rect x="14" y="14" width="7" height="7" rx="1" />
          </svg>
        </div>

        {/* 7. Audit Shield (Lower Mid-Left) */}
        <div className="absolute top-[55%] left-[5%] rotate-[14deg] text-sky-300/25">
          <svg className="h-10 w-10 sm:h-11 sm:w-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            <path d="m9 12 2 2 4-4" />
          </svg>
        </div>

        {/* 8. Title Deed Document (Lower Mid-Right) */}
        <div className="absolute top-[56%] right-[7%] rotate-[-10deg] text-sky-400/26">
          <svg className="h-10 w-10 sm:h-11 sm:w-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <polyline points="14 2 14 8 20 8" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
            <line x1="10" y1="9" x2="8" y2="9" />
          </svg>
        </div>

        {/* 9. MapPLUTO Database Layers (Bottom Left) */}
        <div className="absolute bottom-[14%] left-[4%] rotate-[-16deg] text-blue-400/25">
          <svg className="h-10 w-10 sm:h-11 sm:w-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <ellipse cx="12" cy="5" rx="9" ry="3" />
            <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3" />
          </svg>
        </div>

        {/* 10. Blueprint Elevation (Bottom Right) */}
        <div className="absolute bottom-[13%] right-[5%] rotate-[15deg] text-sky-400/26">
          <svg className="h-10 w-10 sm:h-11 sm:w-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M3 21h18M6 21V10l6-4 6 4v11M9 14h6" />
          </svg>
        </div>

        {/* 11. Surveyor Crosshairs (Top Center) */}
        <div className="absolute top-[6%] left-[49%] rotate-[-6deg] text-sky-400/22">
          <svg className="h-9 w-9 sm:h-10 sm:w-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="8" />
            <line x1="12" y1="2" x2="12" y2="6" />
            <line x1="12" y1="18" x2="12" y2="22" />
            <line x1="2" y1="12" x2="6" y2="12" />
            <line x1="18" y1="12" x2="22" y2="12" />
            <circle cx="12" cy="12" r="2" />
          </svg>
        </div>

        {/* 12. 3D FAR Isometric Envelope (Bottom Center) */}
        <div className="absolute bottom-[7%] left-[48%] rotate-[8deg] text-sky-400/25">
          <svg className="h-10 w-10 sm:h-11 sm:w-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
          </svg>
        </div>

        {/* 13. Construction Tower Crane (Upper Left) */}
        <div className="absolute top-[13%] left-[22%] rotate-[10deg] text-sky-400/22">
          <svg className="h-10 w-10 sm:h-11 sm:w-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M4 22h4M6 22V5M6 5l14-2M6 5H2M18 3v9M16 12h4" />
          </svg>
        </div>

        {/* 14. Manhattan Street Grid (Upper Right) */}
        <div className="absolute top-[11%] right-[22%] rotate-[-12deg] text-blue-400/22">
          <svg className="h-10 w-10 sm:h-11 sm:w-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <line x1="9" y1="3" x2="9" y2="21" />
            <line x1="15" y1="3" x2="15" y2="21" />
            <line x1="3" y1="9" x2="21" y2="9" />
            <line x1="3" y1="15" x2="21" y2="15" />
          </svg>
        </div>

        {/* 15. NYC Subway / Transit M Line (Mid Left) */}
        <div className="absolute top-[28%] left-[16%] rotate-[6deg] text-sky-300/25">
          <svg className="h-10 w-10 sm:h-11 sm:w-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="4" y="3" width="16" height="16" rx="3" />
            <circle cx="8" cy="14" r="1.5" />
            <circle cx="16" cy="14" r="1.5" />
            <path d="M8 8h8M6 19l-2 3M18 19l2 3" />
          </svg>
        </div>

        {/* 16. Environmental / Park Buffer Tree (Mid Right) */}
        <div className="absolute top-[27%] right-[19%] rotate-[-8deg] text-emerald-400/24">
          <svg className="h-10 w-10 sm:h-11 sm:w-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 22v-6M12 16a6 6 0 1 0-5-3.5A5 5 0 0 0 12 16z" />
          </svg>
        </div>

        {/* 17. Legal Scales of Justice (Mid Left-Center) */}
        <div className="absolute top-[46%] left-[11%] rotate-[-10deg] text-sky-400/22">
          <svg className="h-10 w-10 sm:h-11 sm:w-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 3v18M6 7l6-2 6 2M6 7v4a3 3 0 0 0 6 0V7M18 7v4a3 3 0 0 0 6 0V7M4 21h16" />
          </svg>
        </div>

        {/* 18. Financial Underwriting Calculator (Mid Right-Center) */}
        <div className="absolute top-[47%] right-[13%] rotate-[14deg] text-blue-400/25">
          <svg className="h-10 w-10 sm:h-11 sm:w-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="4" y="2" width="16" height="20" rx="2" />
            <line x1="8" y1="6" x2="16" y2="6" />
            <path d="M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01" />
          </svg>
        </div>

        {/* 19. Architectural Caliper / Drafting Protractor (Lower Left) */}
        <div className="absolute top-[68%] left-[12%] rotate-[12deg] text-sky-400/25">
          <svg className="h-10 w-10 sm:h-11 sm:w-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 3v18M3 12h18M6 18l12-12" />
          </svg>
        </div>

        {/* 20. Historic Landmark LPC Classical Portico (Lower Right) */}
        <div className="absolute top-[69%] right-[14%] rotate-[-14deg] text-sky-300/25">
          <svg className="h-10 w-10 sm:h-11 sm:w-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M3 21h18M3 7h18M4 7l8-4 8 4M6 7v14M10 7v14M14 7v14M18 7v14" />
          </svg>
        </div>

        {/* 21. Spatial Parcel Search (Top Left Corner) */}
        <div className="absolute top-[2%] left-[14%] rotate-[15deg] text-sky-400/22">
          <svg className="h-10 w-10 sm:h-11 sm:w-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
            <path d="M8 11h6M11 8v6" />
          </svg>
        </div>

        {/* 22. Satellite / Aerial LIDAR Sensor (Top Right Corner) */}
        <div className="absolute top-[3%] right-[14%] rotate-[-12deg] text-blue-400/22">
          <svg className="h-10 w-10 sm:h-11 sm:w-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M13 2a9 9 0 0 1 9 9M13 6a5 5 0 0 1 5 5M4 11a7 7 0 0 0 9 9M3 21l3-3" />
          </svg>
        </div>

        {/* 23. Conveyance Key / Asset Access (Mid Far-Left) */}
        <div className="absolute top-[30%] left-[2%] rotate-[-18deg] text-sky-300/25">
          <svg className="h-10 w-10 sm:h-11 sm:w-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="7.5" cy="15.5" r="4.5" />
            <path d="M10.7 12.3L19 4M19 4h3v3M15 8l2 2" />
          </svg>
        </div>

        {/* 24. Development Yield Bar Chart (Mid Far-Right) */}
        <div className="absolute top-[32%] right-[2%] rotate-[10deg] text-sky-400/26">
          <svg className="h-10 w-10 sm:h-11 sm:w-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <line x1="18" y1="20" x2="18" y2="10" />
            <line x1="12" y1="20" x2="12" y2="4" />
            <line x1="6" y1="20" x2="6" y2="14" />
            <line x1="2" y1="20" x2="22" y2="20" />
          </svg>
        </div>

        {/* 25. Surveyor Ruler / Measuring Tape (Lower Far-Left) */}
        <div className="absolute top-[62%] left-[1.5%] rotate-[16deg] text-blue-400/25">
          <svg className="h-10 w-10 sm:h-11 sm:w-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <rect x="2" y="7" width="20" height="10" rx="1" />
            <line x1="6" y1="7" x2="6" y2="11" />
            <line x1="10" y1="7" x2="10" y2="13" />
            <line x1="14" y1="7" x2="14" y2="11" />
            <line x1="18" y1="7" x2="18" y2="13" />
          </svg>
        </div>

        {/* 26. Manhattan Skyline Silhouette (Lower Far-Right) */}
        <div className="absolute top-[63%] right-[2%] rotate-[-15deg] text-sky-400/25">
          <svg className="h-10 w-10 sm:h-11 sm:w-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M2 22h20M4 22V12l4-2v12M8 10l4-6v18M12 4l4 4v14M16 8l4 2v12" />
          </svg>
        </div>

        {/* 27. Municipal Stamp / Seal of NYC Approval (Bottom Mid-Left) */}
        <div className="absolute bottom-[6%] left-[17%] rotate-[-8deg] text-sky-300/22">
          <svg className="h-10 w-10 sm:h-11 sm:w-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <circle cx="12" cy="12" r="9" />
            <path d="m9 12 2 2 4-4" />
          </svg>
        </div>

        {/* 28. Hexagonal Spatial H3 Geohash (Bottom Mid-Right) */}
        <div className="absolute bottom-[5%] right-[18%] rotate-[14deg] text-sky-400/26">
          <svg className="h-10 w-10 sm:h-11 sm:w-11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <polygon points="12 2 20 6.5 20 15.5 12 20 4 15.5 4 6.5 12 2" />
            <circle cx="12" cy="11" r="2.5" />
          </svg>
        </div>
      </div>

      {/* ── Keyframes for hover read-delay countdown progress line ── */}
      <style>{`
        @keyframes markitReadProgress {
          0% { width: 0%; }
          100% { width: 100%; }
        }
      `}</style>

      {/* ── Main Container: Spanning 3/4 of Screen Width ── */}
      <div className="relative z-10 mx-auto w-full px-4 sm:px-6 lg:w-[86%] xl:w-[78%] 2xl:w-[75%] max-w-[1440px]">
        {/* ── Section Header (Occupies 75%, Centered Sub-heading, Shortened Punchy Heading) ── */}
        <header className="flex flex-col items-center text-center w-full">
          <h2
            data-fade
            data-delay="100"
            style={f()}
            className="font-display w-full lg:w-[75%] max-w-5xl mx-auto text-center text-3xl font-bold tracking-tight text-white uppercase sm:text-4xl md:text-5xl lg:text-[3.25rem] xl:text-[3.85rem] leading-[1.05]"
          >
            INSTITUTIONAL NYC{" "}
            <span className="bg-gradient-to-r from-sky-300 via-sky-400 to-blue-500 bg-clip-text text-transparent">
              PROPERTY INTELLIGENCE.
            </span>
          </h2>

          <p
            data-fade
            data-delay="180"
            style={f()}
            className="mt-4 w-full max-w-2xl mx-auto text-center text-sm leading-relaxed text-zinc-300 sm:text-base lg:text-lg"
          >
            Markit turns 857,000+ NYC tax parcels and fragmented municipal records into live,
            actionable development alpha. Hover or tap any card in the deck to inspect its underlying
            algorithmic engine.
          </p>
        </header>

        {/* ═════════════════════════════════════════════════════════════ */}
        {/* ── DESKTOP: Closely Stacked Horizontal Card Deck with Read Delay ── */}
        {/* ═════════════════════════════════════════════════════════════ */}
        <div
          data-fade
          data-delay="300"
          style={f()}
          className="relative mt-12 hidden lg:flex items-center justify-center w-full h-[450px] xl:h-[470px]"
        >
          {cards.map((card, idx) => {
            const isLifted = hoveredCard === card.id;
            const isFlipped = flippedCard === card.id;
            const isAnyActive = hoveredCard !== null;
            const isDimmed = isAnyActive && !isLifted;

            return (
              <div
                key={card.id}
                onMouseEnter={() => handleMouseEnter(card.id)}
                onMouseLeave={handleMouseLeave}
                onClick={() => handleCardClick(card.id)}
                className={`relative shrink-0 h-[390px] lg:h-[410px] xl:h-[430px] w-[310px] lg:w-[335px] xl:w-[355px] cursor-pointer transition-all duration-500 ease-out ${getCardOffsetClasses(
                  idx
                )} ${
                  isLifted
                    ? "!z-50 -translate-y-7 scale-[1.03]"
                    : isDimmed
                    ? "opacity-45 blur-[0.5px] scale-[0.98]"
                    : "opacity-100 hover:-translate-y-2 hover:scale-[1.01]"
                }`}
              >
                {/* 3D Flipper Shell */}
                <div
                  className="relative h-full w-full rounded-[2.25rem]"
                  style={{ perspective: "1200px" }}
                >
                  <div
                    className="relative h-full w-full rounded-[2.25rem] transition-transform duration-700 ease-out"
                    style={{
                      transformStyle: "preserve-3d",
                      transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                    }}
                  >
                    {/* ── FRONT FACE: Only Image + Heading & Subheading + Timed Read Progress Bar ── */}
                    <div
                      className={`absolute inset-0 h-full w-full overflow-hidden rounded-[2.25rem] border bg-[#060e22] shadow-2xl transition-all duration-500 ${
                        isLifted
                          ? "border-sky-400 shadow-sky-500/30 ring-1 ring-sky-400/40"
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
                      <div className="absolute inset-0 bg-gradient-to-t from-[#060e22] via-[#060e22]/65 to-black/25" />

                      {/* Bottom End: Only Heading & Subheading */}
                      <div className="absolute right-0 bottom-0 left-0 p-5 sm:p-5.5">
                        <h3 className="font-display text-lg font-bold tracking-tight text-sky-300 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] sm:text-xl xl:text-[1.45rem] leading-[1.2]">
                          {card.title}
                        </h3>
                        <p className="mt-1.5 line-clamp-3 text-xs sm:text-[13px] leading-relaxed text-zinc-200 drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
                          {card.subtitle}
                        </p>
                      </div>

                      {/* Subtle Reading Delay Progress Bar before 3D Flip */}
                      {isLifted && !isFlipped && (
                        <div className="absolute right-0 bottom-0 left-0 h-[2.5px] overflow-hidden bg-sky-950/80">
                          <div
                            className="h-full bg-gradient-to-r from-sky-400 via-sky-300 to-blue-400 shadow-[0_0_8px_rgba(56,189,248,0.8)]"
                            style={{ animation: "markitReadProgress 1.8s linear forwards" }}
                          />
                        </div>
                      )}
                    </div>

                    {/* ── BACK FACE: Capability Data (Flipped) ── */}
                    <div
                      className="absolute inset-0 h-full w-full rounded-[2.25rem] border-2 border-sky-400/80 bg-gradient-to-b from-[#0a1638] via-[#07132e] to-[#040a1c] p-4.5 shadow-2xl shadow-sky-500/25 backdrop-blur-2xl"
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
            const isFlipped = flippedCard === card.id;

            return (
              <div
                key={card.id}
                onClick={() => handleCardClick(card.id)}
                className="h-[400px] w-full cursor-pointer"
              >
                <div
                  className="relative h-full w-full rounded-[2.25rem]"
                  style={{ perspective: "1200px" }}
                >
                  <div
                    className="relative h-full w-full rounded-[2.25rem] transition-transform duration-700 ease-out"
                    style={{
                      transformStyle: "preserve-3d",
                      transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                    }}
                  >
                    {/* Mobile Front Face: Only Image + Heading + Subheading */}
                    <div
                      className="absolute inset-0 h-full w-full overflow-hidden rounded-[2.25rem] border border-sky-400/30 bg-[#060e22] shadow-2xl"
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

                      <div className="absolute right-0 bottom-0 left-0 p-5">
                        <h3 className="font-display text-lg font-bold tracking-tight text-sky-300 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] sm:text-xl leading-[1.2]">
                          {card.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-zinc-200 line-clamp-3 drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)] sm:text-[13px]">
                          {card.subtitle}
                        </p>
                      </div>
                    </div>

                    {/* Mobile Back Face */}
                    <div
                      className="absolute inset-0 h-full w-full rounded-[2.25rem] border-2 border-sky-400/80 bg-gradient-to-b from-[#0a1638] via-[#07132e] to-[#040a1c] p-4 shadow-2xl shadow-sky-500/25"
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
