import { Link } from "react-router-dom";
import SectionBackdrop from "./SectionBackdrop";

export default function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-white/5 bg-zinc-950 pt-24 pb-16 text-white">
      <SectionBackdrop variant="footer" />
      <div className="mx-auto w-full max-w-7xl px-6 lg:px-12">
        <div className="grid grid-cols-1 gap-16 md:grid-cols-2 lg:grid-cols-5">
          {/* Column 1: Brand & Copyright */}
          <div className="flex flex-col lg:col-span-2">
            <Link to="/" className="flex items-center gap-3">
              <svg className="h-8 w-8 text-white" viewBox="0 0 32 32" fill="none">
                <path
                  d="M4 28V8L12 18L20 8V28"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M14 20L20 26L32 10"
                  stroke="#10b981"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span className="text-2xl font-bold tracking-tight text-white">Markit</span>
            </Link>
            <p className="mt-6 max-w-xs text-base font-medium text-zinc-400">
              NYC Primary Land Use Tax Lot Output (MapPLUTO) Intelligence Platform.
            </p>
            <div className="mt-auto pt-16 text-xs text-zinc-600">
              &copy; 2026 Markit. Built with official NYC Department of City Planning data.
            </div>
          </div>

          {/* Column 2: Product */}
          <div className="flex flex-col">
            <h3 className="text-sm font-bold tracking-widest text-white uppercase">Product</h3>
            <ul className="mt-6 flex flex-col space-y-4">
              <li>
                <Link
                  to="/search"
                  className="text-base text-zinc-400 transition-colors hover:text-white"
                >
                  Tax Lot Explorer
                </Link>
              </li>
              <li>
                <a
                  href="#pipeline"
                  className="text-base text-zinc-400 transition-colors hover:text-white"
                >
                  Ingestion Pipeline
                </a>
              </li>
              <li>
                <a
                  href="#infrastructure"
                  className="text-base text-zinc-400 transition-colors hover:text-white"
                >
                  Borough Architecture
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3: Resources */}
          <div className="flex flex-col">
            <h3 className="text-sm font-bold tracking-widest text-white uppercase">Resources</h3>
            <ul className="mt-6 flex flex-col space-y-4">
              <li>
                <a
                  href="https://www.nyc.gov/site/planning/data-maps/open-data/dwn-pluto-mappluto.page"
                  target="_blank"
                  rel="noreferrer"
                  className="text-base text-zinc-400 transition-colors hover:text-white"
                >
                  MapPLUTO Specs
                </a>
              </li>
              <li>
                <a
                  href="https://zola.planning.nyc.gov/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-base text-zinc-400 transition-colors hover:text-white"
                >
                  NYC ZoLa Portal
                </a>
              </li>
              <li>
                <a
                  href="https://opendata.cityofnewyork.us/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-base text-zinc-400 transition-colors hover:text-white"
                >
                  NYC Open Data
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Coverage */}
          <div className="flex flex-col">
            <h3 className="text-sm font-bold tracking-widest text-white uppercase">
              Borough Coverage
            </h3>
            <ul className="mt-6 flex flex-col space-y-2 text-sm text-zinc-400">
              <li>Manhattan (MN)</li>
              <li>Brooklyn (BK)</li>
              <li>Queens (QN)</li>
              <li>Bronx (BX)</li>
              <li>Staten Island (SI)</li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
