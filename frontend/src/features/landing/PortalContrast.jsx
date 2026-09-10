import { useEffect, useRef, useState } from "react";
import NodesBackground from "./NodesBackground";

export default function PortalContrast() {
  const sectionRef = useRef(null);
  const [activePortalTab, setActivePortalTab] = useState(0);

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

  const portals = [
    {
      name: "ZOLA (NYC Planning)",
      acronym: "ZOLA",
      badge: "Slow GIS & Buried PDFs",
      issue:
        "Laggy vector map rendering, unintuitive borough-block-lot navigation, and zero automated air rights or buildable square footage calculations.",
    },
    {
      name: "ACRIS (Dept of Finance)",
      acronym: "ACRIS",
      badge: "Cryptic Indexing",
      issue:
        "Archaic reel-and-page document indexing, unlinked deed records, delayed conveyance filings, and impossible multi-lot aggregation.",
    },
    {
      name: "DOB NOW & BIS",
      acronym: "DOB",
      badge: "Split Legacy Systems",
      issue:
        "Data fractured between legacy BIS and DOB NOW portals. Broken search syntax, unindexed certificates of occupancy, and buried active violations.",
    },
    {
      name: "Zoning Resolution PDFs",
      acronym: "ZR",
      badge: "1,200+ Pages of Text",
      issue:
        "Dense municipal legal text for contextual street wall rules, setback requirements, inclusionary bonuses, and special district restrictions.",
    },
    {
      name: "OASIS & Tax Rolls",
      acronym: "TAX",
      badge: "Disconnected Records",
      issue:
        "Static parcel maps disconnected from current Department of Finance assessed valuations and landmark preservation boundary maps.",
    },
    {
      name: "Manual Spreadsheets",
      acronym: "XLS",
      badge: "Error-Prone Underwriting",
      issue:
        "Hours spent copy-pasting numbers into custom Excel models with high risk of costly arithmetic errors on FAR and air rights transfers.",
    },
  ];

  return (
    <section
      id="status-quo"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#060e22] py-24 text-white lg:py-32"
    >
      {/* ── Base Deep Blue + Atmosphere matching Hero Section ── */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#060e22] via-[#091b3e] to-[#040816]"
        aria-hidden="true"
      />

      {/* ── Blending Ambient Gradients matching Hero Section ── */}
      <div
        className="pointer-events-none absolute -top-32 -left-20 h-96 w-96 rounded-full bg-blue-600/25 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-1/4 -right-24 h-[32rem] w-[32rem] rounded-full bg-sky-400/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-20 left-1/3 h-80 w-80 rounded-full bg-indigo-500/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-1/2 left-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-400/10 blur-2xl"
        aria-hidden="true"
      />

      {/* ── Connected Lines & Nodes (Plexus Network) Effect ── */}
      <NodesBackground />

      {/* ── Main Section Layout: Heading on Upper Left, Two Cards on Upper Right (Opposite Each Other) ── */}
      <div className="relative z-10 w-full px-4 sm:px-6 lg:px-8 xl:px-10">
        <div className="flex flex-col items-start gap-8 lg:flex-row xl:gap-10">
          {/* ── UPPER LEFT: Section Heading & Sub-heading ── */}
          <div className="w-full min-w-0 lg:flex-1">
            <header className="text-left">
              <h2
                data-fade
                data-delay="100"
                style={f()}
                className="font-display w-full max-w-none text-left text-6xl font-bold tracking-tight text-white uppercase sm:text-7xl md:text-8xl lg:text-[4.75rem] xl:text-[5.75rem] 2xl:text-[6.75rem] leading-[0.98]"
              >
                WHY SPEND DAYS STITCHING TOGETHER{" "}
                <span className="bg-gradient-to-r from-sky-300 via-sky-400 to-blue-500 bg-clip-text text-transparent">
                  DISCONNECTED CITY PORTALS?
                </span>
              </h2>

              <p
                data-fade
                data-delay="200"
                style={f()}
                className="mt-6 max-w-xl text-left text-base leading-relaxed text-zinc-300 sm:text-lg lg:text-[17px]"
              >
                NYC property intelligence shouldn&apos;t require jumping between archaic municipal
                websites. Markit unifies ACRIS, DOB NOW, and zoning resolutions into instant,
                audit-grade property dossiers.
              </p>
            </header>
          </div>

          {/* ── UPPER RIGHT: The Two Cards (Opposite the Heading) ── */}
          <div className="w-full shrink-0 lg:w-[50%] xl:w-[50%] 2xl:w-[48%]">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:gap-5 xl:gap-6">
              {/* ═════════════════════════════════════════════════════════════ */}
              {/* ── LEFT COLUMN: The Markit Unified Engine (The New Way) ─── */}
              {/* ═════════════════════════════════════════════════════════════ */}
              <div className="flex flex-col gap-3">
                <div
                  data-fade
                  data-delay="300"
                  style={f()}
                  className="relative flex flex-col overflow-hidden rounded-3xl border border-sky-400/30 bg-[#060e22]/55 shadow-2xl shadow-blue-950/50 backdrop-blur-xl"
                >
                  {/* Header Image: Flush to top, left, and right borders */}
                  <div className="relative h-64 w-full overflow-hidden border-b border-white/15 sm:h-72 lg:h-80">
                    <img
                      src="/portal-skyline-2.jpg"
                      alt="NYC Midtown Skyline - Markit Unified Engine"
                      className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                    <div className="absolute right-0 bottom-0 left-0 p-5 sm:p-6">
                      <h3 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                        The Markit Unified Engine
                      </h3>
                      <p className="mt-1 text-xs font-semibold tracking-wider text-sky-300 uppercase">
                        Instant NYC Property Intelligence
                      </p>
                    </div>
                  </div>

                  {/* Card Content with standard padding */}
                  <div className="flex flex-1 flex-col p-5 sm:p-6 lg:p-7">
                    {/* Interactive Dossier Card Sample */}
                    <div className="rounded-2xl border border-sky-400/30 bg-gradient-to-br from-sky-500/10 via-[#060e22]/70 to-[#091b3e]/60 p-5 shadow-lg shadow-sky-950/40 backdrop-blur-md">
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold tracking-wider text-sky-300 uppercase">
                              BBL: 1-00829-0012
                            </span>
                            <span className="rounded border border-emerald-400/40 bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300 uppercase">
                              Verified Data
                            </span>
                          </div>
                          <h4 className="mt-1 text-base font-bold text-white sm:text-lg">
                            11 W 27TH ST, MANHATTAN
                          </h4>
                          <p className="text-xs text-zinc-300">
                            Midtown South / Flatiron • Tax Class 4 (Commercial)
                          </p>
                        </div>

                        <span className="rounded-lg border border-sky-400/30 bg-sky-500/15 px-2.5 py-1 font-mono text-xs font-bold text-sky-200">
                          Zone: M1-6
                        </span>
                      </div>

                      {/* Visual FAR Density Bar */}
                      <div className="mt-4 rounded-xl border border-sky-400/20 bg-[#060e22]/70 p-3.5 backdrop-blur-md">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-zinc-300">Density Utilization (FAR)</span>
                          <span className="font-bold text-sky-200">9.0 Built / 10.0 Max Allowable</span>
                        </div>

                        <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full border border-sky-400/20 bg-blue-950">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-sky-400 to-blue-500 shadow-sm shadow-sky-400/50"
                            style={{ width: "90%" }}
                          />
                        </div>

                        <div className="mt-2.5 flex items-center justify-between text-[11px]">
                          <span className="font-semibold text-sky-300">
                            Unused Air Rights: +4,975 sq ft
                          </span>
                          <span className="text-zinc-400">Lot: 4,975 sq ft</span>
                        </div>
                      </div>

                      {/* Pre-Computed Due Diligence Pills */}
                      <div className="mt-3.5 flex flex-wrap gap-2 text-[11px]">
                        <span className="rounded-md border border-indigo-400/30 bg-indigo-500/15 px-2 py-1 text-indigo-200 backdrop-blur-sm">
                          LPC Historic District
                        </span>
                        <span className="rounded-md border border-teal-400/30 bg-teal-500/15 px-2 py-1 text-teal-200 backdrop-blur-sm">
                          FEMA Zone X (Low Flood Risk)
                        </span>
                        <span className="rounded-md border border-sky-400/30 bg-sky-500/15 px-2 py-1 text-sky-200 backdrop-blur-sm">
                          Comm FAR: 10.0
                        </span>
                      </div>
                    </div>

                    {/* Hover Dropdown: Value Advantages List */}
                    <div className="group/dropdown mt-6 rounded-2xl border border-sky-400/25 bg-sky-950/25 p-4 backdrop-blur-md transition-all duration-300 hover:border-sky-400/45 hover:bg-sky-950/40">
                      <div className="flex cursor-pointer items-center justify-between">
                        <span className="text-xs font-bold tracking-wider text-sky-300 uppercase">
                          Unified Capabilities
                        </span>
                        <div className="flex items-center gap-2">
                          <svg
                            className="h-4 w-4 text-sky-400 transition-transform duration-300 group-hover/dropdown:rotate-180"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth="2"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="m19.5 8.25-7.5 7.5-7.5-7.5"
                            />
                          </svg>
                        </div>
                      </div>

                      <div className="grid grid-rows-[0fr] opacity-0 transition-all duration-500 ease-out group-hover/dropdown:grid-rows-[1fr] group-hover/dropdown:pt-4 group-hover/dropdown:opacity-100">
                        <div className="overflow-hidden">
                          <ul className="space-y-3.5 border-t border-sky-400/20 pt-3.5 text-sm text-zinc-300">
                            <li className="flex items-start gap-3">
                              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-lg border border-sky-400/40 bg-sky-400/15 text-sky-300 shadow-sm shadow-sky-400/20">
                                <svg className="h-3 w-3" viewBox="0 0 24 24" fill="currentColor">
                                  <path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z" />
                                </svg>
                              </span>
                              <span>
                                <strong className="text-white">Single Universal Query:</strong> Query
                                any address or 10-digit BBL across all 5 boroughs in one click.
                              </span>
                            </li>
                            <li className="flex items-start gap-3">
                              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-lg border border-sky-400/40 bg-sky-400/15 text-sky-300 shadow-sm shadow-sky-400/20">
                                <svg className="h-3 w-3" viewBox="0 0 24 24" fill="currentColor">
                                  <path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z" />
                                </svg>
                              </span>
                              <span>
                                <strong className="text-white">Instant Air Rights Clearance:</strong>{" "}
                                Unused development potential calculated algorithmically against
                                current zoning rules.
                              </span>
                            </li>
                            <li className="flex items-start gap-3">
                              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-lg border border-sky-400/40 bg-sky-400/15 text-sky-300 shadow-sm shadow-sky-400/20">
                                <svg className="h-3 w-3" viewBox="0 0 24 24" fill="currentColor">
                                  <path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8z" />
                                </svg>
                              </span>
                              <span>
                                <strong className="text-white">Commercial &amp; Residential:</strong>{" "}
                                Comprehensive property intelligence for multifamily, office,
                                retail, industrial, and assemblages.
                              </span>
                            </li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                {/* One sentence summary below Markit Card */}
                <p className="px-2 text-xs leading-relaxed text-zinc-400 sm:text-[13px]">
                  Shows how Markit unifies every municipal database into a single instant report with
                  automated air rights and zoning clearance.
                </p>
              </div>

              {/* ═════════════════════════════════════════════════════════════ */}
              {/* ── RIGHT COLUMN: The Government Portal Nightmare (Old Way) ── */}
              {/* ═════════════════════════════════════════════════════════════ */}
              <div className="flex flex-col gap-3">
                <div
                  data-fade
                  data-delay="400"
                  style={f()}
                  className="relative flex flex-col overflow-hidden rounded-3xl border border-sky-400/30 bg-[#060e22]/55 shadow-2xl shadow-blue-950/50 backdrop-blur-xl"
                >
                  {/* Header Image: Flush to top, left, and right borders */}
                  <div className="relative h-64 w-full overflow-hidden border-b border-white/15 sm:h-72 lg:h-80">
                    <img
                      src="/portal-skyline-1.jpg"
                      alt="NYC Skyline - Fragmented Municipal Maze"
                      className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                    <div className="absolute right-0 bottom-0 left-0 p-5 sm:p-6">
                      <h3 className="text-xl font-bold tracking-tight text-white sm:text-2xl">
                        The Fragmented Municipal Maze
                      </h3>
                      <p className="mt-1 text-xs font-semibold tracking-wider text-sky-300 uppercase">
                        The Status Quo (Old Way)
                      </p>
                    </div>
                  </div>

                  {/* Card Content with standard padding */}
                  <div className="flex flex-1 flex-col p-5 sm:p-6 lg:p-7">
                    {/* Simulated Browser Tabs of Government Websites (All Aligned to Left) */}
                    <div className="flex flex-col gap-2">
                      {portals.map((p, idx) => (
                        <button
                          key={p.acronym}
                          type="button"
                          onClick={() => setActivePortalTab(idx)}
                          className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs font-semibold transition-all ${
                            activePortalTab === idx
                              ? "border-sky-400/40 bg-sky-500/15 text-sky-200 shadow-sm shadow-sky-950/30"
                              : "border-white/15 bg-[#060e22]/50 text-zinc-400 hover:border-sky-400/30 hover:bg-sky-500/10 hover:text-zinc-200"
                          }`}
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                activePortalTab === idx ? "animate-pulse bg-sky-400" : "bg-zinc-600"
                              }`}
                            />
                            <span>{p.name}</span>
                          </div>
                          <span
                            className={`text-[10px] font-medium uppercase ${
                              activePortalTab === idx ? "text-sky-300" : "text-zinc-500"
                            }`}
                          >
                            {p.badge}
                          </span>
                        </button>
                      ))}
                    </div>

                    {/* Active Tab Preview Card */}
                    <div className="mt-5 rounded-2xl border border-sky-400/30 bg-gradient-to-br from-sky-500/10 via-[#060e22]/70 to-[#091b3e]/60 p-5 shadow-lg shadow-sky-950/40 backdrop-blur-md">
                      <div className="flex items-center justify-between text-xs text-zinc-200">
                        <span className="font-bold tracking-wider text-white uppercase">
                          {portals[activePortalTab].name}
                        </span>
                        <span className="rounded border border-sky-400/30 bg-sky-500/15 px-2 py-0.5 font-medium text-sky-200">
                          {portals[activePortalTab].badge}
                        </span>
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                        {portals[activePortalTab].issue}
                      </p>
                    </div>

                    {/* Hover Dropdown: Pain Points Checklist */}
                    <div className="group/dropdown mt-6 rounded-2xl border border-sky-400/25 bg-sky-950/25 p-4 backdrop-blur-md transition-all duration-300 hover:border-sky-400/45 hover:bg-sky-950/40">
                      <div className="flex cursor-pointer items-center justify-between">
                        <span className="text-xs font-bold tracking-wider text-sky-300 uppercase">
                          Friction Points &amp; Limitations
                        </span>
                        <div className="flex items-center gap-2">
                          <svg
                            className="h-4 w-4 text-sky-400 transition-transform duration-300 group-hover/dropdown:rotate-180"
                            fill="none"
                            viewBox="0 0 24 24"
                            strokeWidth="2"
                            stroke="currentColor"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="m19.5 8.25-7.5 7.5-7.5-7.5"
                            />
                          </svg>
                        </div>
                      </div>

                      <div className="grid grid-rows-[0fr] opacity-0 transition-all duration-500 ease-out group-hover/dropdown:grid-rows-[1fr] group-hover/dropdown:pt-4 group-hover/dropdown:opacity-100">
                        <div className="overflow-hidden">
                          <ul className="space-y-3.5 border-t border-sky-400/20 pt-3.5 text-sm text-zinc-300">
                            <li className="flex items-start gap-3">
                              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-lg border border-sky-400/40 bg-sky-400/15 text-sky-300 shadow-sm shadow-sky-400/20">
                                <svg
                                  className="h-3 w-3"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                                  <line x1="12" y1="9" x2="12" y2="13" />
                                  <line x1="12" y1="17" x2="12.01" y2="17" />
                                </svg>
                              </span>
                              <span>
                                <strong className="text-white">Manual FAR Math:</strong> Calculating
                                allowable building square footage by cross-reading zoning books by
                                hand.
                              </span>
                            </li>
                            <li className="flex items-start gap-3">
                              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-lg border border-sky-400/40 bg-sky-400/15 text-sky-300 shadow-sm shadow-sky-400/20">
                                <svg
                                  className="h-3 w-3"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                                  <line x1="12" y1="9" x2="12" y2="13" />
                                  <line x1="12" y1="17" x2="12.01" y2="17" />
                                </svg>
                              </span>
                              <span>
                                <strong className="text-white">Hidden Air Rights:</strong> Surplus
                                developmental rights remain invisible without manual acreage
                                conversions.
                              </span>
                            </li>
                            <li className="flex items-start gap-3">
                              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-lg border border-sky-400/40 bg-sky-400/15 text-sky-300 shadow-sm shadow-sky-400/20">
                                <svg
                                  className="h-3 w-3"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="2.5"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
                                  <line x1="12" y1="9" x2="12" y2="13" />
                                  <line x1="12" y1="17" x2="12.01" y2="17" />
                                </svg>
                              </span>
                              <span>
                                <strong className="text-white">Disconnected Due Diligence:</strong>{" "}
                                FEMA flood hazard zones, LPC landmarks, and DOF tax brackets live in
                                separate databases.
                              </span>
                            </li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                {/* One sentence summary below Municipal Card */}
                <p className="px-2 text-xs leading-relaxed text-zinc-400 sm:text-[13px]">
                  Shows the slow, frustrating status quo where NYC zoning, deed records, and tax
                  maps are scattered across six separate government websites.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
