import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-sky-400/25 bg-[#040816] pt-20 pb-12 text-white">
      {/* ── Ambient Radial Lighting ── */}
      <div
        className="pointer-events-none absolute -top-24 left-1/3 h-72 w-72 rounded-full bg-sky-500/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute bottom-0 right-10 h-64 w-64 rounded-full bg-blue-600/10 blur-3xl"
        aria-hidden="true"
      />

      {/* ── Technical Grid Lines ── */}
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#0ea5e906_1px,transparent_1px),linear-gradient(to_bottom,#0ea5e906_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full px-4 sm:px-6 lg:w-[86%] xl:w-[78%] 2xl:w-[75%] max-w-[1440px]">
        {/* ════ 4-Column Footer Grid ════ */}
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          {/* ── Column 1: Brand & Live Telemetry (5 cols) ── */}
          <div className="flex flex-col justify-between lg:col-span-5">
            <div>
              <Link to="/" className="inline-flex items-center gap-2.5">
                <svg className="h-7 w-7 text-white" viewBox="0 0 32 32" fill="none">
                  <path
                    d="M4 28V8L12 18L20 8V28"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M14 20L20 26L32 10"
                    stroke="#38bdf8"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="font-display text-2xl font-black tracking-tight text-white uppercase">
                  Markit
                </span>
              </Link>

              <p className="mt-4 max-w-sm text-xs leading-relaxed text-zinc-300">
                Institutional real estate intelligence and high-throughput spatial ETL engine.
                Transforming 857,000+ NYC MapPLUTO tax parcels into actionable underwriting alpha.
              </p>

              {/* Live Municipal Telemetry Badge */}
              <div className="mt-5 rounded-2xl border border-sky-400/30 bg-[#07132e]/90 p-3.5 shadow-inner">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="flex items-center gap-1.5 font-bold text-white">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    All 5 Boroughs Operational
                  </span>
                  <span className="font-mono font-semibold text-sky-300">&lt; 5ms Latency</span>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[10px] text-zinc-400 font-mono">
                  <span>DCP MapPLUTO 24v1</span>
                  <span>•</span>
                  <span>857,000+ Lots Active</span>
                  <span>•</span>
                  <span>Zero-Write Audited</span>
                </div>
              </div>
            </div>

            <div className="mt-6 text-[11px] text-zinc-400">
              Primary Key: <span className="font-mono text-sky-300 font-semibold">10-Digit Municipal BBL</span>
            </div>
          </div>

          {/* ── Column 2: Platform Navigation (2 cols) ── */}
          <div className="flex flex-col lg:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-sky-300">
              Platform
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li>
                <a
                  href="#capabilities"
                  className="text-zinc-300 transition-colors hover:text-white"
                >
                  Core Capabilities
                </a>
              </li>
              <li>
                <a
                  href="#property-dossier"
                  className="text-zinc-300 transition-colors hover:text-white"
                >
                  Property Dossier
                </a>
              </li>
              <li>
                <a
                  href="#workflow-solutions"
                  className="text-zinc-300 transition-colors hover:text-white"
                >
                  Workflow Solutions
                </a>
              </li>
              <li>
                <a
                  href="#municipal-coverage"
                  className="text-zinc-300 transition-colors hover:text-white"
                >
                  5-Borough Coverage
                </a>
              </li>
              <li>
                <a
                  href="#faq"
                  className="text-zinc-300 transition-colors hover:text-white"
                >
                  Knowledge Base &amp; FAQ
                </a>
              </li>
              <li>
                <Link
                  to="/search"
                  className="inline-flex items-center gap-1 font-bold text-sky-300 transition-colors hover:text-sky-200"
                >
                  <span>Tax Lot Explorer</span>
                  <span>→</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* ── Column 3: Official NYC Municipal Feeds (2 cols) ── */}
          <div className="flex flex-col lg:col-span-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-sky-300">
              City Data Feeds
            </h4>
            <ul className="mt-4 space-y-2.5 text-xs">
              <li>
                <a
                  href="https://www.nyc.gov/site/planning/data-maps/open-data/dwn-pluto-mappluto.page"
                  target="_blank"
                  rel="noreferrer"
                  className="text-zinc-300 transition-colors hover:text-white"
                >
                  NYC Planning (DCP)
                </a>
              </li>
              <li>
                <a
                  href="https://zola.planning.nyc.gov/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-zinc-300 transition-colors hover:text-white"
                >
                  NYC ZoLa Portal
                </a>
              </li>
              <li>
                <a
                  href="https://www.nyc.gov/site/finance/property/acris.page"
                  target="_blank"
                  rel="noreferrer"
                  className="text-zinc-300 transition-colors hover:text-white"
                >
                  ACRIS Land Records
                </a>
              </li>
              <li>
                <a
                  href="https://www.nyc.gov/site/buildings/index.page"
                  target="_blank"
                  rel="noreferrer"
                  className="text-zinc-300 transition-colors hover:text-white"
                >
                  DOB NOW / BIS
                </a>
              </li>
              <li>
                <a
                  href="https://www.nyc.gov/site/finance/index.page"
                  target="_blank"
                  rel="noreferrer"
                  className="text-zinc-300 transition-colors hover:text-white"
                >
                  Dept of Finance (DOF)
                </a>
              </li>
              <li>
                <a
                  href="https://opendata.cityofnewyork.us/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-zinc-300 transition-colors hover:text-white"
                >
                  NYC Open Data
                </a>
              </li>
            </ul>
          </div>

          {/* ── Column 4: 5-Borough Coverage Matrix (3 cols) ── */}
          <div className="flex flex-col lg:col-span-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-sky-300">
              Borough Jurisdictions
            </h4>
            <div className="mt-4 space-y-2 text-xs">
              <div className="flex items-center justify-between rounded-lg border border-sky-400/20 bg-[#061230] px-3 py-1.5">
                <span className="font-medium text-white">Manhattan (MN)</span>
                <span className="font-mono text-[11px] text-sky-300">Boro 1 • 43.8K lots</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-sky-400/20 bg-[#061230] px-3 py-1.5">
                <span className="font-medium text-white">Brooklyn (BK)</span>
                <span className="font-mono text-[11px] text-sky-300">Boro 3 • 278.5K lots</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-sky-400/20 bg-[#061230] px-3 py-1.5">
                <span className="font-medium text-white">Queens (QN)</span>
                <span className="font-mono text-[11px] text-sky-300">Boro 4 • 324.2K lots</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-sky-400/20 bg-[#061230] px-3 py-1.5">
                <span className="font-medium text-white">The Bronx (BX)</span>
                <span className="font-mono text-[11px] text-sky-300">Boro 2 • 89.4K lots</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-sky-400/20 bg-[#061230] px-3 py-1.5">
                <span className="font-medium text-white">Staten Island (SI)</span>
                <span className="font-mono text-[11px] text-sky-300">Boro 5 • 121.1K lots</span>
              </div>
            </div>
          </div>
        </div>

        {/* ════ Bottom Legal & Disclaimer ════ */}
        <div className="mt-14 border-t border-sky-400/20 pt-8">
          <p className="text-[11px] leading-relaxed text-zinc-400">
            <strong>Disclaimer:</strong> Markit is an independent commercial intelligence engine. All
            parcel boundaries, zoning districts, and financial assessments are programmatically cleansed
            and transformed from public records published by the NYC Department of City Planning (DCP),
            Department of Finance (DOF), Department of Buildings (DOB), and ACRIS. Real estate investments
            and development acquisitions should be verified with licensed land-use counsel.
          </p>

          <div className="mt-5 flex flex-col items-center justify-between gap-3 text-xs text-zinc-400 sm:flex-row">
            <div>
              &copy; {new Date().getFullYear()} Markit Technologies Inc. All rights reserved.
            </div>

            <div className="flex items-center gap-4 font-mono text-[11px]">
              <span className="text-zinc-400">SOC2 Ready</span>
              <span>•</span>
              <span className="text-zinc-400">W3C Server-Timing</span>
              <span>•</span>
              <span className="text-emerald-300 font-bold">100% Tax Lot Sync</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
