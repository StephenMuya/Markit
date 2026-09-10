import CountUp from "../../components/CountUp/CountUp";

const customerReviews = [
  {
    id: 1,
    name: "Sarah J.",
    role: "VP Acquisitions",
    image: "/reviewer-1.jpg",
    quote: "Found 14k sq ft unused air rights on day 1.",
    offsetClass: "-rotate-2 -translate-x-1 sm:-translate-x-2 self-start",
  },
  {
    id: 2,
    name: "David K.",
    role: "Zoning Counsel",
    image: "/reviewer-2.jpg",
    quote: "Replaced 4 archaic portals for our team.",
    offsetClass: "rotate-3 translate-x-3 sm:translate-x-5 self-center",
  },
  {
    id: 3,
    name: "Julian H.",
    role: "NYC Developer",
    image: "/reviewer-3.jpg",
    quote: "Audit-grade zoning dossiers in seconds.",
    offsetClass: "-rotate-1 -translate-x-2 sm:-translate-x-1 self-start",
  },
  {
    id: 4,
    name: "Elena R.",
    role: "Urban Planner",
    image: "/reviewer-4.jpg",
    quote: "Due diligence in 5 mins instead of days.",
    offsetClass: "rotate-2 translate-x-2 sm:translate-x-4 self-end",
  },
];

function StarRating() {
  return (
    <div className="flex items-center gap-0.5" aria-label="5 out of 5 stars">
      {[...Array(5)].map((_, i) => (
        <svg
          key={i}
          className="h-2.5 w-2.5 fill-amber-400 text-amber-400"
          viewBox="0 0 20 20"
          aria-hidden="true"
        >
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

export default function MunicipalStats() {
  return (
    <section aria-label="Municipal Scale Metrics and Customer Reviews" className="w-full">
      <div className="flex items-center justify-between gap-4 lg:gap-6">
        {/* ── Left Side: 4 Randomly Dispersed Customer Reviews ── */}
        <div className="relative flex flex-1 flex-col justify-center gap-1.5 sm:gap-2">
          {customerReviews.map((rev) => (
            <div
              key={rev.id}
              className={`flex items-center gap-2 rounded-xl border border-sky-400/30 bg-gradient-to-r from-blue-900/85 via-blue-950/90 to-sky-950/85 p-1 pr-3 shadow-lg shadow-blue-950/60 backdrop-blur-md transition-all duration-300 hover:z-20 hover:scale-105 hover:border-white/50 hover:from-blue-800/90 hover:via-blue-900/90 hover:to-sky-900/90 ${rev.offsetClass}`}
            >
              <img
                src={rev.image}
                alt={rev.name}
                className="h-7 w-7 shrink-0 rounded-full object-cover sm:h-8 sm:w-8"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <StarRating />
                  <span className="truncate text-[10px] font-bold text-white sm:text-[11px]">
                    {rev.name}
                  </span>
                  <span className="hidden text-[9px] text-zinc-400 xl:inline">
                    • {rev.role}
                  </span>
                </div>
                <p className="line-clamp-1 text-[10px] font-medium text-zinc-200 italic sm:text-[11px]">
                  &ldquo;{rev.quote}&rdquo;
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* ── Right Side: Municipal Stats ── */}
        <div className="flex shrink-0 flex-col items-start gap-2.5 sm:gap-3 text-left">
          {/* Stat 1 */}
          <div className="font-display flex w-fit items-center gap-2 rounded-xl border border-sky-300/35 bg-gradient-to-r from-sky-500/25 via-blue-600/20 to-white/15 px-3.5 py-2 sm:px-4 sm:py-2.5 text-base font-bold tracking-tight shadow-lg shadow-sky-950/40 backdrop-blur-md transition-all duration-300 hover:scale-[1.02] hover:border-white/60 hover:from-sky-400/30 hover:via-blue-500/25 hover:to-white/20 sm:text-lg lg:text-xl xl:text-2xl">
            <span className="bg-gradient-to-r from-white to-sky-300 bg-clip-text font-black text-transparent">
              <CountUp target={857000} suffix="+" />
            </span>
            <span className="text-zinc-100">Nyc tax lots indexed.</span>
          </div>

          {/* Stat 2 */}
          <div className="font-display flex w-fit items-center gap-2 rounded-xl border border-sky-300/35 bg-gradient-to-r from-sky-500/25 via-blue-600/20 to-white/15 px-3.5 py-2 sm:px-4 sm:py-2.5 text-base font-bold tracking-tight shadow-lg shadow-sky-950/40 backdrop-blur-md transition-all duration-300 hover:scale-[1.02] hover:border-white/60 hover:from-sky-400/30 hover:via-blue-500/25 hover:to-white/20 sm:text-lg lg:text-xl xl:text-2xl">
            <span className="bg-gradient-to-r from-white to-sky-300 bg-clip-text font-black text-transparent">
              $<CountUp target={400} suffix="B+" />
            </span>
            <span className="text-zinc-100">Assessed citywide value.</span>
          </div>

          {/* Stat 3 */}
          <div className="font-display flex w-fit items-center gap-2 rounded-xl border border-sky-300/35 bg-gradient-to-r from-sky-500/25 via-blue-600/20 to-white/15 px-3.5 py-2 sm:px-4 sm:py-2.5 text-base font-bold tracking-tight shadow-lg shadow-sky-950/40 backdrop-blur-md transition-all duration-300 hover:scale-[1.02] hover:border-white/60 hover:from-sky-400/30 hover:via-blue-500/25 hover:to-white/20 sm:text-lg lg:text-xl xl:text-2xl">
            <span className="bg-gradient-to-r from-white to-sky-300 bg-clip-text font-black text-transparent">
              <CountUp target={5} />
            </span>
            <span className="text-zinc-100">Nyc boroughs covered.</span>
          </div>
        </div>
      </div>
    </section>
  );
}
