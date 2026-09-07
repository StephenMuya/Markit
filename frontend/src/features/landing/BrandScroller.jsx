import { trustedBrands } from "../../data/siteContent";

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
        <ul className="animate-marquee m-0 flex w-max list-none items-center gap-12 p-0 pr-12 sm:gap-24 sm:pr-24">
          {[...trustedBrands, ...trustedBrands].map((brand, i) => (
            <li
              key={`${brand}-${i}`}
              className="font-display inline-block bg-gradient-to-r from-white to-sky-400 bg-clip-text text-2xl font-bold whitespace-nowrap text-transparent transition hover:from-sky-200 hover:to-sky-400"
            >
              {brand}
            </li>
          ))}
        </ul>
      </div>
      {/* Fade overlays blending with hero section background */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#060e22] to-transparent"></div>
      <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#060e22] to-transparent"></div>
    </aside>
  );
}
