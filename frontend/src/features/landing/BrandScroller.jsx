import { trustedBrands } from "../../data/siteContent";

function PlanningIcon({ className = "h-5 w-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="5" r="2" />
      <path d="M12 7v2" />
      <path d="m8.5 21 3.5-12 3.5 12" />
      <path d="M9 16h6" />
    </svg>
  );
}

function MapPlutoIcon({ className = "h-5 w-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21" />
      <line x1="9" x2="9" y1="3" y2="18" />
      <line x1="15" x2="15" y1="6" y2="21" />
      <circle cx="12" cy="11" r="1.5" fill="currentColor" />
    </svg>
  );
}

function OpenDataIcon({ className = "h-5 w-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <ellipse cx="12" cy="5" rx="9" ry="3" />
      <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5" />
      <path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3" />
      <path d="M12 12v3" />
    </svg>
  );
}

function FinanceIcon({ className = "h-5 w-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 6v12" />
      <path d="M15 9.5a2.5 2.5 0 0 0-5 0c0 2.5 5 1.5 5 4a2.5 2.5 0 0 1-5 0" />
    </svg>
  );
}

function AcrisIcon({ className = "h-5 w-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <circle cx="11" cy="15" r="2.5" />
      <path d="m13 17 2 3-2.5-.5" />
    </svg>
  );
}

function BuildingsIcon({ className = "h-5 w-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M4 21h16" />
      <path d="M7 21V5l13-2v5L7 12" />
      <path d="M7 5l6 6" />
      <line x1="20" x2="20" y1="8" y2="14" />
      <rect x="18" y="14" width="4" height="4" rx="1" />
    </svg>
  );
}

function GisIcon({ className = "h-5 w-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="9" />
      <line x1="3" x2="21" y1="12" y2="12" />
      <path d="M12 3a15.3 15.3 0 0 1 4 9 15.3 15.3 0 0 1-4 9 15.3 15.3 0 0 1-4-9 15.3 15.3 0 0 1 4-9z" />
    </svg>
  );
}

function TaxMapIcon({ className = "h-5 w-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="18" height="18" x="3" y="3" rx="2" />
      <line x1="3" x2="21" y1="12" y2="12" />
      <line x1="12" x2="12" y1="3" y2="21" />
      <path d="M6 6h4v3H6z" fill="currentColor" fillOpacity="0.25" />
      <path d="M14 15h4v3h-4z" fill="currentColor" fillOpacity="0.25" />
    </svg>
  );
}

function LandmarksIcon({ className = "h-5 w-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="m3 7 9-4 9 4v1H3V7z" />
      <path d="M4 21h16" />
      <path d="M4 18h16" />
      <line x1="6" x2="6" y1="8" y2="18" />
      <line x1="10" x2="10" y1="8" y2="18" />
      <line x1="14" x2="14" y1="8" y2="18" />
      <line x1="18" x2="18" y1="8" y2="18" />
    </svg>
  );
}

function StandardsAppealsIcon({ className = "h-5 w-5" }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 3v17" />
      <path d="M5 21h14" />
      <path d="M4 7h16" />
      <path d="m2 14 3-7 3 7a3 3 0 0 1-6 0z" />
      <path d="m16 14 3-7 3 7a3 3 0 0 1-6 0z" />
    </svg>
  );
}

const BRAND_CONFIG = {
  "NYC Planning (DCP)": {
    Icon: PlanningIcon,
    colorClass: "text-sky-400 group-hover:text-sky-300",
  },
  MapPLUTO: {
    Icon: MapPlutoIcon,
    colorClass: "text-emerald-400 group-hover:text-emerald-300",
  },
  "NYC Open Data": {
    Icon: OpenDataIcon,
    colorClass: "text-orange-400 group-hover:text-orange-300",
  },
  "NYC Dept of Finance (DOF)": {
    Icon: FinanceIcon,
    colorClass: "text-yellow-400 group-hover:text-yellow-300",
  },
  "ACRIS Property Records": {
    Icon: AcrisIcon,
    colorClass: "text-rose-500 group-hover:text-rose-400",
  },
  "NYC Buildings (DOB)": {
    Icon: BuildingsIcon,
    colorClass: "text-amber-400 group-hover:text-amber-300",
  },
  "NYC GIS Byte": {
    Icon: GisIcon,
    colorClass: "text-blue-500 group-hover:text-blue-400",
  },
  "NYC Tax Map Office": {
    Icon: TaxMapIcon,
    colorClass: "text-teal-400 group-hover:text-teal-300",
  },
  "NYC Landmarks Commission": {
    Icon: LandmarksIcon,
    colorClass: "text-stone-300 group-hover:text-white",
  },
  "NYC Board of Standards & Appeals": {
    Icon: StandardsAppealsIcon,
    colorClass: "text-purple-400 group-hover:text-purple-300",
  },
};

export default function BrandScroller() {
  return (
    <aside
      id="sources"
      className="relative mx-auto my-0 w-full max-w-[95%] overflow-hidden"
      aria-labelledby="trusted-brands-heading"
    >
      <h2
        id="trusted-brands-heading"
        className="font-display mb-3 text-center text-xs font-bold tracking-widest text-zinc-400"
      >
        Powered by official NYC open data &amp; planning infrastructure
      </h2>
      <div className="relative flex overflow-hidden">
        <ul className="animate-marquee m-0 flex w-max list-none items-center gap-10 p-0 pr-10 sm:gap-20 sm:pr-20">
          {[...trustedBrands, ...trustedBrands].map((brand, i) => {
            const config = BRAND_CONFIG[brand];
            const IconComponent = config?.Icon;
            return (
              <li
                key={`${brand}-${i}`}
                className="group flex items-center gap-3.5 whitespace-nowrap transition"
              >
                <span
                  className={`flex shrink-0 items-center justify-center transition duration-300 group-hover:scale-110 ${
                    config?.colorClass || "text-sky-400"
                  }`}
                >
                  {IconComponent ? <IconComponent className="h-7 w-7 sm:h-8 sm:w-8" /> : null}
                </span>
                <span className="font-display bg-gradient-to-r from-white via-zinc-100 to-sky-300 bg-clip-text text-xl font-bold text-transparent transition duration-300 group-hover:from-sky-100 group-hover:to-sky-400 sm:text-2xl">
                  {brand}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
      {/* Fade overlays blending with hero section background */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#060e22] to-transparent"></div>
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#060e22] to-transparent"></div>
    </aside>
  );
}
