import { useEffect, useRef } from "react";
import SectionBackdrop from "./SectionBackdrop";

export default function UseCases() {
  const checkIcon = (
    <svg
      className="h-4 w-4"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth="2.5"
      stroke="currentColor"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
    </svg>
  );

  const sectionRef = useRef(null);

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
      id="use-cases"
      className="relative overflow-hidden bg-zinc-950 py-24 text-white"
      ref={sectionRef}
    >
      <SectionBackdrop variant="default" />
      <div className="mx-auto w-full max-w-[120rem] px-6 lg:px-12">
        {/* Section Header */}
        <header className="mb-20 text-center">
          <h2
            data-fade
            data-delay="0"
            style={f()}
            className="text-sm font-bold tracking-widest text-zinc-500 uppercase"
          >
            Institutional Use Cases
          </h2>
          <p
            data-fade
            data-delay="100"
            style={f()}
            className="mt-4 text-4xl font-semibold tracking-tight text-white md:text-5xl lg:text-6xl"
          >
            Engineered for NYC real estate &amp; land use.
          </p>
          <p
            data-fade
            data-delay="200"
            style={f()}
            className="mx-auto mt-6 max-w-3xl text-xl leading-relaxed text-zinc-400"
          >
            Whether underwriting development assemblages, calculating unused air rights, or
            evaluating tax assessments, Markit structures 857,000+ MapPLUTO parcels to fit your
            exact workflow.
          </p>
        </header>

        {/* Cards — rod shape by default, expand on hover */}
        <div className="flex flex-col gap-5">
          {/* ── Card 1: Developers (Amber Theme) ── */}
          <article
            data-fade
            data-delay="0"
            style={f()}
            className="group relative overflow-hidden rounded-[2.5rem] border border-white/5 bg-white/[0.02] transition-all duration-500 hover:border-amber-500/20 hover:bg-amber-500/[0.04] hover:shadow-[0_0_30px_-5px_rgba(245,158,11,0.1)]"
          >
            <div
              className="pointer-events-none absolute top-1/2 -right-6 h-36 w-36 -translate-y-1/2 text-amber-500/10 transition-all duration-500 group-hover:scale-110 group-hover:text-amber-500/20 lg:h-44 lg:w-44"
              aria-hidden="true"
            >
              <svg
                className="h-full w-full"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="0.8"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 6.75V15m6-6v8.25m.503 3.498l4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 00-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0z"
                />
              </svg>
            </div>

            <div className="relative z-10 flex items-center justify-between px-10 py-7 lg:px-14">
              <div className="pr-24">
                <div className="text-xs font-bold tracking-widest text-zinc-500 uppercase transition-colors duration-500 group-hover:text-amber-400/80 lg:text-sm">
                  For Real Estate Developers
                </div>
                <h3 className="mt-2 text-2xl font-semibold tracking-tight text-white lg:text-[1.75rem] lg:leading-snug">
                  Scout air rights, excess FAR, and assemblable parcels.
                </h3>
              </div>
            </div>

            <div className="relative z-10 grid grid-rows-[0fr] transition-all duration-500 ease-in-out group-hover:grid-rows-[1fr]">
              <div className="overflow-hidden">
                <div className="flex flex-col gap-10 px-10 pt-2 pb-10 lg:flex-row lg:items-start lg:justify-between lg:px-14 lg:pb-14">
                  <p className="max-w-2xl pr-8 text-lg leading-relaxed text-zinc-400">
                    Instantly calculate unused zoning capacity across all five boroughs. By
                    contrasting built FAR against allowable residential, commercial, and community
                    facility allowances, developers can identify parcels ripe for vertical expansion
                    or assemblage.
                  </p>
                  <ul className="w-full shrink-0 space-y-6 lg:w-[30rem]">
                    <li className="flex items-start">
                      <div className="mt-1 mr-5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-zinc-300 transition-colors duration-500 group-hover:bg-amber-500/20 group-hover:text-amber-400">
                        {checkIcon}
                      </div>
                      <div>
                        <span className="block text-lg font-medium text-white">
                          Air Rights &amp; Buildable FAR
                        </span>
                        <span className="mt-0.5 block text-base text-zinc-400">
                          Compare builtfar against residfar and commfar to reveal development
                          surplus.
                        </span>
                      </div>
                    </li>
                    <li className="flex items-start">
                      <div className="mt-1 mr-5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-zinc-300 transition-colors duration-500 group-hover:bg-amber-500/20 group-hover:text-amber-400">
                        {checkIcon}
                      </div>
                      <div>
                        <span className="block text-lg font-medium text-white">
                          Zoning District Overlays
                        </span>
                        <span className="mt-0.5 block text-base text-zinc-400">
                          Filter by primary zoning (e.g. C5-5, M1-4, R8B) and special purpose
                          districts (spdist1).
                        </span>
                      </div>
                    </li>
                    <li className="flex items-start">
                      <div className="mt-1 mr-5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-zinc-300 transition-colors duration-500 group-hover:bg-amber-500/20 group-hover:text-amber-400">
                        {checkIcon}
                      </div>
                      <div>
                        <span className="block text-lg font-medium text-white">
                          Lot Frontage &amp; Dimensions
                        </span>
                        <span className="mt-0.5 block text-base text-zinc-400">
                          Analyze lotfront, lotdepth, and bldgfront for assemblage viability.
                        </span>
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </article>

          {/* ── Card 2: Investors (Emerald Theme) ── */}
          <article
            data-fade
            data-delay="0"
            style={f()}
            className="group relative overflow-hidden rounded-[2.5rem] border border-white/5 bg-white/[0.02] transition-all duration-500 hover:border-emerald-500/20 hover:bg-emerald-500/[0.04] hover:shadow-[0_0_30px_-5px_rgba(16,185,129,0.1)]"
          >
            <div
              className="pointer-events-none absolute top-1/2 -left-6 h-36 w-36 -translate-y-1/2 text-emerald-500/10 transition-all duration-500 group-hover:scale-110 group-hover:text-emerald-500/20 lg:h-44 lg:w-44"
              aria-hidden="true"
            >
              <svg
                className="h-full w-full"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="0.8"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.25 18L9 11.25l4.306 4.307a11.95 11.95 0 015.814-5.519l2.74-1.22m0 0l-5.94-2.28m5.94 2.28l-2.28 5.941"
                />
              </svg>
            </div>

            <div className="relative z-10 flex flex-row-reverse items-center justify-between px-10 py-7 lg:px-14">
              <div className="pl-24">
                <div className="text-xs font-bold tracking-widest text-zinc-500 uppercase transition-colors duration-500 group-hover:text-emerald-400/80 lg:text-sm">
                  For Acquisition &amp; Underwriting
                </div>
                <h3 className="mt-2 text-2xl font-semibold tracking-tight text-white lg:text-[1.75rem] lg:leading-snug">
                  Screen 857,000+ parcels by valuation, area, and building class.
                </h3>
              </div>
            </div>

            <div className="relative z-10 grid grid-rows-[0fr] transition-all duration-500 ease-in-out group-hover:grid-rows-[1fr]">
              <div className="overflow-hidden">
                <div className="flex flex-col gap-10 px-10 pt-2 pb-10 lg:flex-row-reverse lg:items-start lg:justify-between lg:px-14 lg:pb-14">
                  <p className="max-w-2xl pl-8 text-lg leading-relaxed text-zinc-400">
                    Run granular portfolio screens across all 5 boroughs without lag. Query NYC
                    Department of Finance assessed valuations, gross building square footage, and
                    residential units to find mispriced assets.
                  </p>
                  <ul className="w-full shrink-0 space-y-6 lg:w-[30rem]">
                    <li className="flex items-start">
                      <div className="mt-1 mr-5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-zinc-300 transition-colors duration-500 group-hover:bg-emerald-500/20 group-hover:text-emerald-300">
                        {checkIcon}
                      </div>
                      <div>
                        <span className="block text-lg font-medium text-white">
                          Valuation Screeners
                        </span>
                        <span className="mt-0.5 block text-base text-zinc-400">
                          Filter by total assessed value (assesstot) and land assessment
                          (assessland).
                        </span>
                      </div>
                    </li>
                    <li className="flex items-start">
                      <div className="mt-1 mr-5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-zinc-300 transition-colors duration-500 group-hover:bg-emerald-500/20 group-hover:text-emerald-300">
                        {checkIcon}
                      </div>
                      <div>
                        <span className="block text-lg font-medium text-white">
                          Building Class Categorization
                        </span>
                        <span className="mt-0.5 block text-base text-zinc-400">
                          Query specific NYC building codes (e.g. O4 office, C1 walk-up, D1
                          elevator).
                        </span>
                      </div>
                    </li>
                    <li className="flex items-start">
                      <div className="mt-1 mr-5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-zinc-300 transition-colors duration-500 group-hover:bg-emerald-500/20 group-hover:text-emerald-300">
                        {checkIcon}
                      </div>
                      <div>
                        <span className="block text-lg font-medium text-white">
                          Pipelined Batch MGET
                        </span>
                        <span className="mt-0.5 block text-base text-zinc-400">
                          Fetch intelligence for up to 100 BBLs in a single sub-millisecond API
                          call.
                        </span>
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </article>

          {/* ── Card 3: Urban Planners (Blue Theme) ── */}
          <article
            data-fade
            data-delay="0"
            style={f()}
            className="group relative overflow-hidden rounded-[2.5rem] border border-white/5 bg-white/[0.02] transition-all duration-500 hover:border-blue-500/20 hover:bg-blue-500/[0.04] hover:shadow-[0_0_30px_-5px_rgba(59,130,246,0.1)]"
          >
            <div
              className="pointer-events-none absolute top-1/2 -right-6 h-36 w-36 -translate-y-1/2 text-blue-500/10 transition-all duration-500 group-hover:scale-110 group-hover:text-blue-500/20 lg:h-44 lg:w-44"
              aria-hidden="true"
            >
              <svg
                className="h-full w-full"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="0.8"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M20.25 14.15v4.25c0 1.094-.896 2.083-2.001 2.083H5.75c-1.105 0-2.001-.989-2.001-2.083v-4.25m16.5 0a2.25 2.25 0 00-2.25-2.25h-12a2.25 2.25 0 00-2.25 2.25m16.5 0v.011a2.25 2.25 0 01-2.25 2.25h-12a2.25 2.25 0 01-2.25-2.25v-.011M12 10.5v-1.5m0 0a2.25 2.25 0 00-2.25-2.25h-1.5a2.25 2.25 0 00-2.25 2.25v1.5m6 0v-1.5a2.25 2.25 0 00-2.25-2.25h-1.5a2.25 2.25 0 00-2.25 2.25v1.5m-3-1.5h6"
                />
              </svg>
            </div>

            <div className="relative z-10 flex items-center justify-between px-10 py-7 lg:px-14">
              <div className="pr-24">
                <div className="text-xs font-bold tracking-widest text-zinc-500 uppercase transition-colors duration-500 group-hover:text-blue-400/80 lg:text-sm">
                  For Urban Planners &amp; Policy Analysts
                </div>
                <h3 className="mt-2 text-2xl font-semibold tracking-tight text-white lg:text-[1.75rem] lg:leading-snug">
                  Analyze citywide land use and municipal density distributions.
                </h3>
              </div>
            </div>

            <div className="relative z-10 grid grid-rows-[0fr] transition-all duration-500 ease-in-out group-hover:grid-rows-[1fr]">
              <div className="overflow-hidden">
                <div className="flex flex-col gap-10 px-10 pt-2 pb-10 lg:flex-row lg:items-start lg:justify-between lg:px-14 lg:pb-14">
                  <p className="max-w-2xl pr-8 text-lg leading-relaxed text-zinc-400">
                    Gain macroscopic visibility across New York City&apos;s built environment. Track
                    square footage aggregations, residential unit concentrations, and community
                    facility allocations across all 11 DCP land use classifications.
                  </p>
                  <ul className="w-full shrink-0 space-y-6 lg:w-[30rem]">
                    <li className="flex items-start">
                      <div className="mt-1 mr-5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-zinc-300 transition-colors duration-500 group-hover:bg-blue-500/20 group-hover:text-blue-300">
                        {checkIcon}
                      </div>
                      <div>
                        <span className="block text-lg font-medium text-white">
                          11-Category Land Use Breakdown
                        </span>
                        <span className="mt-0.5 block text-base text-zinc-400">
                          Citywide property counts and gross area for categories 01 through 11.
                        </span>
                      </div>
                    </li>
                    <li className="flex items-start">
                      <div className="mt-1 mr-5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-zinc-300 transition-colors duration-500 group-hover:bg-blue-500/20 group-hover:text-blue-300">
                        {checkIcon}
                      </div>
                      <div>
                        <span className="block text-lg font-medium text-white">
                          Borough Valuation Summaries
                        </span>
                        <span className="mt-0.5 block text-base text-zinc-400">
                          Borough-by-borough aggregations of assessed value, land area, and building
                          mass.
                        </span>
                      </div>
                    </li>
                    <li className="flex items-start">
                      <div className="mt-1 mr-5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-zinc-300 transition-colors duration-500 group-hover:bg-blue-500/20 group-hover:text-blue-300">
                        {checkIcon}
                      </div>
                      <div>
                        <span className="block text-lg font-medium text-white">
                          Landmark &amp; Historic Audits
                        </span>
                        <span className="mt-0.5 block text-base text-zinc-400">
                          Identify designated historic properties and alteration histories
                          (yearalter1).
                        </span>
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </article>

          {/* ── Card 4: Zoning Counsel (Purple Theme) ── */}
          <article
            data-fade
            data-delay="0"
            style={f()}
            className="group relative overflow-hidden rounded-[2.5rem] border border-white/5 bg-white/[0.02] transition-all duration-500 hover:border-purple-500/20 hover:bg-purple-500/[0.04] hover:shadow-[0_0_30px_-5px_rgba(168,85,247,0.1)]"
          >
            <div
              className="pointer-events-none absolute top-1/2 -left-6 h-36 w-36 -translate-y-1/2 text-purple-500/10 transition-all duration-500 group-hover:scale-110 group-hover:text-purple-500/20 lg:h-44 lg:w-44"
              aria-hidden="true"
            >
              <svg
                className="h-full w-full"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="0.8"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M2.25 21h19.5m-18-18v18m10.5-18v18m6-13.5V21M6.75 6.75h.75m-.75 3h.75m-.75 3h.75m3-6h.75m-.75 3h.75m-.75 3h.75M6.75 21v-3.375c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21M3 3h12m-.75 4.5H21m-3.75 3.75h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008zm0 3h.008v.008h-.008v-.008z"
                />
              </svg>
            </div>

            <div className="relative z-10 flex flex-row-reverse items-center justify-between px-10 py-7 lg:px-14">
              <div className="pl-24">
                <div className="text-xs font-bold tracking-widest text-zinc-500 uppercase transition-colors duration-500 group-hover:text-purple-400/80 lg:text-sm">
                  For Zoning Counsel &amp; Land Use Attorneys
                </div>
                <h3 className="mt-2 text-2xl font-semibold tracking-tight text-white lg:text-[1.75rem] lg:leading-snug">
                  Verify 10-digit BBL boundaries and zoning overlays instantly.
                </h3>
              </div>
            </div>

            <div className="relative z-10 grid grid-rows-[0fr] transition-all duration-500 ease-in-out group-hover:grid-rows-[1fr]">
              <div className="overflow-hidden">
                <div className="flex flex-col gap-10 px-10 pt-2 pb-10 lg:flex-row-reverse lg:items-start lg:justify-between lg:px-14 lg:pb-14">
                  <p className="max-w-2xl pl-8 text-lg leading-relaxed text-zinc-400">
                    Replace cumbersome multi-agency manual inquiries. Access standardized BBL
                    attributes, primary and secondary zoning classifications, and historical
                    alteration benchmarks with guaranteed data integrity.
                  </p>
                  <ul className="w-full shrink-0 space-y-6 lg:w-[30rem]">
                    <li className="flex items-start">
                      <div className="mt-1 mr-5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-zinc-300 transition-colors duration-500 group-hover:bg-purple-500/20 group-hover:text-purple-300">
                        {checkIcon}
                      </div>
                      <div>
                        <span className="block text-lg font-medium text-white">
                          10-Digit BBL Precision
                        </span>
                        <span className="mt-0.5 block text-base text-zinc-400">
                          Direct lookup by Borough, Block, and Lot with ETag conditional validation.
                        </span>
                      </div>
                    </li>
                    <li className="flex items-start">
                      <div className="mt-1 mr-5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-zinc-300 transition-colors duration-500 group-hover:bg-purple-500/20 group-hover:text-purple-300">
                        {checkIcon}
                      </div>
                      <div>
                        <span className="block text-lg font-medium text-white">
                          Special Purpose Districts
                        </span>
                        <span className="mt-0.5 block text-base text-zinc-400">
                          Identify special zoning districts (spdist1) such as Special Midtown or
                          Hudson Yards.
                        </span>
                      </div>
                    </li>
                    <li className="flex items-start">
                      <div className="mt-1 mr-5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-zinc-800 text-zinc-300 transition-colors duration-500 group-hover:bg-purple-500/20 group-hover:text-purple-300">
                        {checkIcon}
                      </div>
                      <div>
                        <span className="block text-lg font-medium text-white">
                          Cryptographic Row Hashes
                        </span>
                        <span className="mt-0.5 block text-base text-zinc-400">
                          Verify exact BLAKE2b parcel hashes for audit trails and compliance
                          records.
                        </span>
                      </div>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
