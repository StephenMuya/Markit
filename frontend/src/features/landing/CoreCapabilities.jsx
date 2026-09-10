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
      badge: "Unused FAR Clearance",
      title: "Air Rights & TDR Clearance",
      subtitle:
        "Detect unbuilt zoning envelopes and transferable development rights across adjacent parcels without title attorney delays.",
      image: "/capability-air-rights.jpg",
      alt: "NYC Air Rights and Supertall Cantilever Architecture",
      icon: (
        <svg
          className="h-4.5 w-4.5"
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
      ),
      backContent: (
        <div className="flex h-full flex-col justify-between text-xs">
          <div>
            <div className="flex items-center justify-between border-b border-sky-400/20 pb-2.5">
              <span className="text-[11px] font-bold tracking-wider text-sky-300 uppercase">
                Air Rights Engine
              </span>
              <span className="font-mono text-[10px] font-semibold text-zinc-400">
                BBL 1-00841-0012
              </span>
            </div>

            {/* Interactive Live FAR Gauge */}
            <div className="mt-3.5 rounded-xl border border-sky-400/30 bg-gradient-to-br from-sky-500/10 via-[#060e22]/90 to-[#091b3e]/60 p-3.5 shadow-md shadow-sky-950/40 backdrop-blur-md">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-zinc-300">Zoning Code</span>
                <span className="flex items-center gap-1 font-semibold text-sky-300">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-sky-400" />
                  Midtown C6-4
                </span>
              </div>

              <div className="mt-3">
                <div className="flex justify-between text-[10px] font-semibold">
                  <span className="text-zinc-300">Built FAR: 2.4 (21.6K)</span>
                  <span className="text-sky-300">Max: 10.0 (90K)</span>
                </div>
                <div className="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-blue-950/80 p-0.5 ring-1 ring-white/10">
                  <div className="flex h-full w-full rounded-full">
                    <div className="h-full w-[24%] rounded-l-full bg-zinc-400" />
                    <div className="h-full w-[76%] rounded-r-full bg-gradient-to-r from-sky-400 to-blue-400 shadow-[0_0_8px_rgba(56,189,248,0.6)]" />
                  </div>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between border-t border-sky-400/20 pt-2.5 text-[11px]">
                <div>
                  <span className="block text-[10px] text-zinc-400">Transferable Surplus</span>
                  <span className="font-mono text-sm font-bold text-white">
                    +68,400 <span className="text-[10px] font-sans text-sky-400">sq ft</span>
                  </span>
                </div>
                <div className="text-right">
                  <span className="block text-[10px] text-zinc-400">ZLM Status</span>
                  <span className="rounded border border-sky-400/30 bg-sky-400/15 px-1.5 py-0.5 text-[10px] font-semibold text-sky-200">
                    Lot 14 Cleared
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-3 space-y-1.5 text-[11px]">
              <div className="flex items-center justify-between rounded-lg border border-white/10 bg-[#060e22]/60 px-2.5 py-1.5">
                <span className="text-zinc-300">Receiving Site Envelope:</span>
                <span className="font-semibold text-emerald-400">Within Height Limit</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-white/10 bg-[#060e22]/60 px-2.5 py-1.5">
                <span className="text-zinc-300">Landmark TDR Ratio:</span>
                <span className="font-mono text-sky-300">1:1 Standard DCP</span>
              </div>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5 border-t border-white/10 pt-2.5 text-[10px]">
            <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-zinc-300">
              Zoning Lot Mergers
            </span>
            <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-zinc-300">
              Landmark TDR
            </span>
            <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-zinc-300">
              Receiving Sites
            </span>
          </div>
        </div>
      ),
    },
    {
      id: 1,
      badge: "Multi-Parcel Clustering",
      title: "Underbuilt Assemblage Analysis",
      subtitle:
        "Scan contiguous tax lots operating significantly beneath zoning capacity to model consolidated blockface development yields.",
      image: "/capability-assemblage.jpg",
      alt: "New York City Avenue Corner Contiguous Buildings Aerial",
      icon: (
        <svg
          className="h-4.5 w-4.5"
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
      ),
      backContent: (
        <div className="flex h-full flex-col justify-between text-xs">
          <div>
            <div className="flex items-center justify-between border-b border-sky-400/20 pb-2.5">
              <span className="text-[11px] font-bold tracking-wider text-sky-300 uppercase">
                Assemblage Model
              </span>
              <div className="flex rounded-md border border-sky-400/30 bg-[#060e22]/70 p-0.5 text-[10px]">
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
              <div className="mt-3.5 space-y-2.5">
                <div className="grid grid-cols-3 gap-1.5 text-center text-[10px]">
                  <div className="rounded-lg border border-sky-400/30 bg-sky-500/15 p-1.5">
                    <span className="block text-sky-200">Lot 18</span>
                    <span className="font-bold text-white">50 ft</span>
                    <span className="text-sky-300">1.8 FAR</span>
                  </div>
                  <div className="rounded-lg border border-sky-400/30 bg-sky-500/15 p-1.5">
                    <span className="block text-sky-200">Lot 20</span>
                    <span className="font-bold text-white">50 ft</span>
                    <span className="text-sky-300">2.1 FAR</span>
                  </div>
                  <div className="rounded-lg border border-sky-400/30 bg-sky-500/15 p-1.5">
                    <span className="block text-sky-200">Lot 22</span>
                    <span className="font-bold text-white">50 ft</span>
                    <span className="text-sky-300">1.6 FAR</span>
                  </div>
                </div>

                <div className="rounded-xl border border-sky-400/40 bg-sky-400/10 p-2.5 text-[11px]">
                  <div className="flex justify-between font-semibold">
                    <span className="text-zinc-300">Combined Frontage:</span>
                    <span className="text-white">150 ft Blockface</span>
                  </div>
                  <div className="mt-1 flex justify-between font-semibold">
                    <span className="text-zinc-300">Assembled Capacity:</span>
                    <span className="font-bold text-sky-300">187.5K sq ft (10.0 FAR)</span>
                  </div>
                  <div className="mt-1 flex justify-between font-semibold">
                    <span className="text-zinc-300">Yield Multiplier:</span>
                    <span className="font-bold text-emerald-400">+3.8x Development Scale</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-3.5 space-y-1.5 rounded-xl border border-white/10 bg-white/5 p-2.5 text-[11px] text-zinc-300">
                <p className="leading-relaxed">
                  Standalone parcels restricted by individual lot width constraints and setback rules.
                </p>
                <div className="flex justify-between pt-1 font-semibold text-zinc-400 text-[10px]">
                  <span>Avg Area: 6,250 sq ft</span>
                  <span>Avg Built FAR: 1.83</span>
                </div>
              </div>
            )}
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5 border-t border-white/10 pt-2.5 text-[10px]">
            <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-zinc-300">
              BBL Clustering
            </span>
            <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-zinc-300">
              Blockface Assembly
            </span>
            <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-zinc-300">
              Corner Premiums
            </span>
          </div>
        </div>
      ),
    },
    {
      id: 2,
      badge: "33-Attribute Rules Engine",
      title: "Zoning & FAR Clearance",
      subtitle:
        "Instant programmatic clearance across NYC contextual zoning codes, special districts, and bulk regulations without manual PDFs.",
      image: "/capability-zoning.jpg",
      alt: "Midtown Manhattan Stepped Skyscraper Zoning Setbacks",
      icon: (
        <svg
          className="h-4.5 w-4.5"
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
      ),
      backContent: (
        <div className="flex h-full flex-col justify-between text-xs">
          <div>
            <div className="flex items-center justify-between border-b border-sky-400/20 pb-2.5">
              <span className="text-[11px] font-bold tracking-wider text-sky-300 uppercase">
                Zoning Inspector
              </span>
              <div className="flex gap-1 text-[10px]">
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

            <div className="mt-3.5 space-y-2 text-[11px]">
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

            <div className="mt-3 flex items-center justify-between border-t border-sky-400/20 pt-2 text-[10px]">
              <span className="text-zinc-400">Resolution Verification:</span>
              <span className="flex items-center gap-1 font-semibold text-sky-300">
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

          <div className="mt-3 flex flex-wrap gap-1.5 border-t border-white/10 pt-2.5 text-[10px]">
            <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-zinc-300">
              Special Overlays
            </span>
            <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-zinc-300">
              Height Factor
            </span>
            <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-zinc-300">
              MIH Density Bonus
            </span>
          </div>
        </div>
      ),
    },
    {
      id: 3,
      badge: "Multi-Agency Cross-Index",
      title: "Audit-Grade Due Diligence",
      subtitle:
        "Instant cross-referencing of DOB active violations, ACRIS deed encumbrances, LPC landmarks, and FEMA flood zones.",
      image: "/capability-due-diligence.jpg",
      alt: "Manhattan Municipal Building Institutional Civic Architecture",
      icon: (
        <svg
          className="h-4.5 w-4.5"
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
      ),
      backContent: (
        <div className="flex h-full flex-col justify-between text-xs">
          <div>
            <div className="flex items-center justify-between border-b border-sky-400/20 pb-2.5">
              <span className="text-[11px] font-bold tracking-wider text-sky-300 uppercase">
                Dossier Grid
              </span>
              <span className="font-mono text-[10px] font-semibold text-emerald-400">
                Verified Clean
              </span>
            </div>

            <div className="mt-3 space-y-1.5 text-[11px]">
              <div className="flex items-center justify-between rounded-lg border border-white/10 bg-[#060e22]/60 px-2.5 py-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span className="font-semibold text-white">DOB BIS / NOW:</span>
                </div>
                <span className="font-mono text-zinc-300 text-[10px]">0 Stop-Work Orders</span>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-white/10 bg-[#060e22]/60 px-2.5 py-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span className="font-semibold text-white">ACRIS Deeds:</span>
                </div>
                <span className="font-mono text-zinc-300 text-[10px]">Fee Simple • Clear</span>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-white/10 bg-[#060e22]/60 px-2.5 py-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span className="font-semibold text-white">LPC Historic:</span>
                </div>
                <span className="font-mono text-zinc-300 text-[10px]">Non-Landmark</span>
              </div>

              <div className="flex items-center justify-between rounded-lg border border-white/10 bg-[#060e22]/60 px-2.5 py-1.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                  <span className="font-semibold text-white">FEMA Layer:</span>
                </div>
                <span className="font-mono text-zinc-300 text-[10px]">Zone X (Minimal)</span>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-sky-400/20 pt-2 text-[10px]">
              <span className="text-zinc-400">Cryptographic Proof:</span>
              <span className="font-mono text-sky-300">SHA-256 Stamped</span>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5 border-t border-white/10 pt-2.5 text-[10px]">
            <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-zinc-300">
              DOB Search
            </span>
            <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-zinc-300">
              ACRIS Chain
            </span>
            <span className="rounded-md border border-white/10 bg-white/5 px-2 py-0.5 text-zinc-300">
              FEMA Hazard Map
            </span>
          </div>
        </div>
      ),
    },
  ];

  // Stack offsets for the 4 cards: closely stacked with tighter overlap
  const getCardOffsetClasses = (idx) => {
    switch (idx) {
      case 0:
        return "z-10";
      case 1:
        return "-ml-28 sm:-ml-32 lg:-ml-36 xl:-ml-40 z-20";
      case 2:
        return "-ml-28 sm:-ml-32 lg:-ml-36 xl:-ml-40 z-30";
      case 3:
        return "-ml-28 sm:-ml-32 lg:-ml-36 xl:-ml-40 z-40";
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

      {/* ── Subtle Technical Blueprint Grid Accent ── */}
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#38bdf806_1px,transparent_1px),linear-gradient(to_bottom,#38bdf806_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]"
        aria-hidden="true"
      />

      {/* ── Main Container: Spanning 3/4 of Screen Width ── */}
      <div className="relative z-10 mx-auto w-full px-4 sm:px-6 lg:w-[86%] xl:w-[78%] 2xl:w-[75%] max-w-[1440px]">
        {/* ── Section Header (Balanced size, Left-aligned, Aligned to card stack boundaries) ── */}
        <header className="w-full text-left">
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
            className="font-display mt-5 w-full max-w-none text-left text-3xl font-bold tracking-tight text-white uppercase sm:text-4xl md:text-5xl lg:text-[2.85rem] xl:text-[3.35rem] leading-[1.06]"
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
            className="mt-4 w-full max-w-3xl text-left text-sm leading-relaxed text-zinc-300 sm:text-base lg:text-lg"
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
          className="relative mt-12 hidden lg:flex items-center justify-center w-full h-[540px] xl:h-[560px]"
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
                className={`relative shrink-0 h-[480px] lg:h-[500px] xl:h-[520px] w-[340px] lg:w-[370px] xl:w-[395px] cursor-pointer transition-all duration-500 ease-out ${getCardOffsetClasses(
                  idx
                )} ${
                  isFlipped
                    ? "!z-50 -translate-y-7 scale-[1.03]"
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
                    {/* ── FRONT FACE: Compact Image + Heading + Subheading ── */}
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
                      <div className="absolute inset-0 bg-gradient-to-t from-[#060e22] via-[#060e22]/60 to-black/30" />

                      {/* Top Floating Badge & Icon */}
                      <div className="absolute top-4 right-4 left-4 flex items-center justify-between">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-sky-400/40 bg-sky-950/80 text-sky-300 shadow-md shadow-sky-500/20 backdrop-blur-md">
                          {card.icon}
                        </div>
                        <span className="truncate rounded-full border border-sky-400/40 bg-sky-950/85 px-2.5 py-0.5 text-[9px] font-bold tracking-wider text-sky-300 uppercase shadow-sm backdrop-blur-md">
                          {card.badge}
                        </span>
                      </div>

                      {/* Inspect Hint Badge */}
                      <div className="absolute top-16 right-4">
                        <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/30 bg-[#060e22]/70 px-2 py-0.5 text-[10px] font-medium text-sky-200 backdrop-blur-md">
                          <svg
                            className="h-2.5 w-2.5 text-sky-400"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2.5"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0 3.181 3.183a8.25 8.25 0 0 0 13.803-3.7M4.031 9.865a8.25 8.25 0 0 1 13.803-3.7l3.181 3.182m0-4.991v4.99"
                            />
                          </svg>
                          Inspect
                        </span>
                      </div>

                      {/* Bottom End: Compact Heading & Subheading */}
                      <div className="absolute right-0 bottom-0 left-0 p-5">
                        <h3 className="font-display text-lg font-bold tracking-tight text-white drop-shadow sm:text-xl xl:text-2xl">
                          {card.title}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-200 drop-shadow">
                          {card.subtitle}
                        </p>
                      </div>
                    </div>

                    {/* ── BACK FACE: Capability Data (Flipped) ── */}
                    <div
                      className="absolute inset-0 h-full w-full rounded-3xl border border-sky-400/60 bg-gradient-to-br from-[#060e22] via-[#091b3e]/95 to-[#060e22] p-5 shadow-2xl shadow-sky-500/25 backdrop-blur-2xl"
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
        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:hidden">
          {cards.map((card) => {
            const isFlipped = activeCard === card.id;

            return (
              <div
                key={card.id}
                onClick={() => setActiveCard(isFlipped ? null : card.id)}
                className="h-[490px] w-full cursor-pointer"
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
                    {/* Mobile Front Face */}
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
                      <div className="absolute inset-0 bg-gradient-to-t from-[#060e22] via-[#060e22]/60 to-black/30" />

                      <div className="absolute top-4 right-4 left-4 flex items-center justify-between">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-400/40 bg-sky-950/80 text-sky-300">
                          {card.icon}
                        </div>
                        <span className="rounded-full border border-sky-400/40 bg-sky-950/85 px-2.5 py-0.5 text-[9px] font-bold tracking-wider text-sky-300 uppercase">
                          {card.badge}
                        </span>
                      </div>

                      <div className="absolute top-16 right-4">
                        <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/30 bg-[#060e22]/70 px-2 py-0.5 text-[10px] font-semibold text-sky-200">
                          Tap to Inspect
                        </span>
                      </div>

                      <div className="absolute right-0 bottom-0 left-0 p-5">
                        <h3 className="font-display text-lg font-bold tracking-tight text-white sm:text-xl">
                          {card.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-zinc-200 line-clamp-2">
                          {card.subtitle}
                        </p>
                      </div>
                    </div>

                    {/* Mobile Back Face */}
                    <div
                      className="absolute inset-0 h-full w-full rounded-3xl border border-sky-400/60 bg-[#060e22] p-4.5 shadow-2xl shadow-sky-500/25"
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
