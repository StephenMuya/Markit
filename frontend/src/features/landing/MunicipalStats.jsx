import CountUp from "../../components/CountUp/CountUp";

export default function MunicipalStats() {
  return (
    <section aria-label="Municipal Scale Metrics" className="w-full">
      <div className="flex flex-col items-start gap-2.5 text-left sm:gap-3">

        {/* Stat 1 */}
        <div className="font-display text-lg font-bold tracking-tight sm:text-xl lg:text-2xl">
          <span className="bg-gradient-to-r from-white to-sky-400 bg-clip-text text-transparent font-black">
            <CountUp target={857000} suffix="+" />
          </span>{" "}
          <span className="text-zinc-100">
            Nyc tax lots indexed.
          </span>
        </div>

        {/* Stat 2 */}
        <div className="font-display text-lg font-bold tracking-tight sm:text-xl lg:text-2xl">
          <span className="bg-gradient-to-r from-white to-sky-400 bg-clip-text text-transparent font-black">
            $<CountUp target={400} suffix="B+" />
          </span>{" "}
          <span className="text-zinc-100">
            Assessed citywide value.
          </span>
        </div>

        {/* Stat 3 */}
        <div className="font-display text-lg font-bold tracking-tight sm:text-xl lg:text-2xl">
          <span className="bg-gradient-to-r from-white to-sky-400 bg-clip-text text-transparent font-black">
            <CountUp target={5} />
          </span>{" "}
          <span className="text-zinc-100">
            Nyc boroughs covered.
          </span>
        </div>

      </div>
    </section>
  );
}
