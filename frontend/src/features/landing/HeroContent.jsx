import { Link } from "react-router-dom";
import MunicipalStats from "./MunicipalStats";

/**
 * Unified Hero Bento Grid.
 * The grid IS the layout — each cell contains its background image
 * + gradient overlays + content section, all as one self-contained unit.
 *
 *  Desktop (lg):  12 cols × 12 rows
 *  ┌─────────────────────────────┬──────────────────┐
 *  │                             │  Municipal Stats  │ ← col-span-5, row-span-5
 *  │  H1 Heading + CTA           ├──────────────────┤
 *  │  col-span-7, row-span-12    │  Sub-heading      │ ← col-span-5, row-span-7
 *  │                             │                   │
 *  └─────────────────────────────┴──────────────────┘
 */
export default function HeroContent() {
  return (
    <div className="grid h-full w-full grid-cols-12 grid-rows-12 gap-1.5 sm:gap-2 lg:gap-2.5">
      {/* ── Bento Cell 1: Lower Manhattan Panorama + Heading + CTA ──
          Mobile: full-width, 7 rows tall
          Desktop: 7 cols × 12 rows (full height, left side) */}
      <div className="relative col-span-12 row-span-7 overflow-hidden border border-sky-400/25 bg-blue-950/30 shadow-2xl shadow-blue-950/50 backdrop-blur-sm lg:col-span-7 lg:row-span-12">
        {/* Background image */}
        <img
          src="/hero-bento-1.jpg"
          alt="NYC Manhattan daytime skyline with blue sky"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        {/* Gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-tr from-[#060e22]/90 via-[#091b3e]/40 to-sky-400/15" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060e22] via-transparent to-white/10" />
        <div className="absolute inset-0 ring-1 ring-white/15" />

        {/* Content: Heading + CTA — centered vertically, padded horizontally */}
        <div className="absolute inset-0 flex flex-col justify-center px-6 sm:px-8 lg:px-10">
          <h1 className="font-display max-w-5xl text-left text-5xl font-bold tracking-tight text-white uppercase sm:text-6xl md:text-7xl lg:text-8xl">
            SEE THROUGH THE NOISE OF <span className="text-sky-400">NYC REAL ESTATE.</span>
          </h1>
          <div className="mt-6 flex flex-col items-start gap-3 sm:mt-8 sm:flex-row">
            <Link
              className="rounded-md bg-sky-400 px-6 py-3 text-center text-sm font-bold text-[#060e22] shadow-lg shadow-sky-400/20 transition hover:bg-sky-300"
              to="/search"
            >
              EXPLORE TAX LOTS
            </Link>
            <a
              className="rounded-md border border-white/25 bg-white/5 px-6 py-3 text-center text-sm font-bold text-white backdrop-blur-sm transition hover:border-white/50 hover:bg-white/10"
              href="#pipeline"
            >
              See Ingestion Pipeline
            </a>
          </div>
        </div>
      </div>

      {/* ── Bento Cell 2: Midtown Empire State Skyline + Municipal Stats ──
          Mobile: half-width, 5 rows
          Desktop: 5 cols × 5 rows (top-right) */}
      <div className="relative col-span-6 row-span-5 overflow-hidden border border-sky-400/25 bg-blue-950/30 shadow-2xl shadow-blue-950/50 backdrop-blur-sm lg:col-span-5 lg:row-span-5">
        {/* Background image */}
        <img
          src="/hero-bento-2.jpg"
          alt="Midtown Manhattan sunny skyline with Empire State"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        {/* Gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-b from-sky-400/20 via-[#091b3e]/45 to-[#060e22]/85" />
        <div className="absolute inset-0 bg-gradient-to-l from-transparent to-[#060e22]/40" />
        <div className="absolute inset-0 ring-1 ring-white/15" />

        {/* Content: Municipal Stats — centered within this cell */}
        <div className="absolute inset-0 flex items-center justify-start px-6 sm:px-8 lg:px-8">
          <MunicipalStats />
        </div>
      </div>

      {/* ── Bento Cell 3: Hudson Yards Architecture + Sub-heading ──
          Mobile: half-width, 5 rows
          Desktop: 5 cols × 7 rows (bottom-right) */}
      <div className="relative col-span-6 row-span-5 overflow-hidden border border-sky-400/25 bg-blue-950/30 shadow-2xl shadow-blue-950/50 backdrop-blur-sm lg:col-span-5 lg:row-span-7">
        {/* Background image */}
        <img
          src="/hero-bento-3.jpg"
          alt="Hudson Yards modern architecture under azure blue sky"
          className="absolute inset-0 h-full w-full object-cover object-top"
        />
        {/* Gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-tl from-[#060e22]/90 via-[#091b3e]/40 to-sky-300/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#060e22] via-transparent to-white/10" />
        <div className="absolute inset-0 ring-1 ring-white/15" />

        {/* Content: Sub-heading — centered within this cell, with large opening and closing quotes */}
        <div className="absolute inset-0 flex items-center justify-start px-6 sm:px-8 lg:px-8">
          <div className="font-display text-lg leading-relaxed font-normal text-zinc-100 sm:text-xl lg:text-2xl">
            {/* Opening pull-quote mark — large bold serif, boxy by character form */}
            <span
              className="font-display float-left mt-1 mr-2 text-7xl leading-none font-black text-sky-400 lg:text-8xl"
              aria-hidden="true"
            >
              &#8220;
            </span>
            Look past clunky government portals, obscure zoning codes, and fragmented spreadsheets.
            Instantly surface hidden air rights, pinpoint underbuilt lots, and evaluate the true
            development feasibility of NYC tax lots in seconds.
            {/* Closing pull-quote mark */}
            <span
              className="font-display float-right mb-1 ml-2 text-7xl leading-none font-black text-sky-400 lg:text-8xl"
              aria-hidden="true"
            >
              &#8221;
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
