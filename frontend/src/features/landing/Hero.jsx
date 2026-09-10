import { Suspense, lazy } from "react";
import Navbar from "../navigation/Navbar";
import HeroContent from "./HeroContent";
import HeroBentoBackground from "./HeroBentoBackground";

const BrandScroller = lazy(() => import("./BrandScroller"));

export default function Hero({ onSignInClick }) {
  return (
    <section className="relative min-h-screen overflow-hidden bg-[#060e22]">
      {/* ── Ambient background: base gradient + blur orbs ── */}
      <HeroBentoBackground />

      {/* ── Unified Bento Grid ──
          absolute inset-0 gives it the SAME defined height the original
          HeroBentoBackground had — this is what makes grid-rows-12 work. */}
      <div className="absolute inset-0 z-10 px-1 py-3 sm:px-2 sm:py-4 lg:px-2.5 lg:py-5">
        <HeroContent />
      </div>

      {/* ── Architectural Blueprint SVG ──
          z-[15]: sits ABOVE the bento grid cells (z-10) so lines are visible
          over the images and content, but below the Navbar/BrandScroller (z-20).
          pointer-events-none so it never blocks clicks. */}
      <svg
        className="pointer-events-none absolute inset-0 z-[15] h-full w-full"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* ── Incomplete horizontal segments — scattered blueprint marks ── */}
        <line
          x1="0"
          y1="140"
          x2="380"
          y2="140"
          stroke="white"
          strokeWidth="0.6"
          strokeOpacity="0.12"
        />
        <line
          x1="520"
          y1="210"
          x2="1050"
          y2="210"
          stroke="white"
          strokeWidth="0.5"
          strokeOpacity="0.10"
        />
        <line
          x1="780"
          y1="310"
          x2="1440"
          y2="310"
          stroke="white"
          strokeWidth="0.5"
          strokeOpacity="0.09"
        />
        <line
          x1="120"
          y1="380"
          x2="640"
          y2="380"
          stroke="white"
          strokeWidth="0.6"
          strokeOpacity="0.11"
        />
        <line
          x1="900"
          y1="430"
          x2="1440"
          y2="430"
          stroke="white"
          strokeWidth="0.7"
          strokeOpacity="0.13"
        />
        <line
          x1="0"
          y1="510"
          x2="460"
          y2="510"
          stroke="white"
          strokeWidth="0.5"
          strokeOpacity="0.10"
        />
        <line
          x1="680"
          y1="560"
          x2="1200"
          y2="560"
          stroke="white"
          strokeWidth="0.5"
          strokeOpacity="0.09"
        />
        <line
          x1="220"
          y1="670"
          x2="820"
          y2="670"
          stroke="white"
          strokeWidth="0.5"
          strokeOpacity="0.09"
        />
        <line
          x1="1050"
          y1="720"
          x2="1440"
          y2="720"
          stroke="white"
          strokeWidth="0.6"
          strokeOpacity="0.10"
        />
        <line
          x1="0"
          y1="800"
          x2="340"
          y2="800"
          stroke="white"
          strokeWidth="0.5"
          strokeOpacity="0.08"
        />
        <line
          x1="560"
          y1="850"
          x2="980"
          y2="850"
          stroke="white"
          strokeWidth="0.4"
          strokeOpacity="0.08"
        />

        {/* ── Incomplete vertical segments — scattered blueprint marks ── */}
        <line
          x1="260"
          y1="0"
          x2="260"
          y2="320"
          stroke="white"
          strokeWidth="0.6"
          strokeOpacity="0.11"
        />
        <line
          x1="520"
          y1="100"
          x2="520"
          y2="580"
          stroke="white"
          strokeWidth="0.5"
          strokeOpacity="0.10"
        />
        <line
          x1="820"
          y1="0"
          x2="820"
          y2="420"
          stroke="white"
          strokeWidth="0.5"
          strokeOpacity="0.09"
        />
        <line
          x1="1050"
          y1="180"
          x2="1050"
          y2="900"
          stroke="white"
          strokeWidth="0.7"
          strokeOpacity="0.13"
        />
        <line
          x1="160"
          y1="430"
          x2="160"
          y2="900"
          stroke="white"
          strokeWidth="0.5"
          strokeOpacity="0.10"
        />
        <line
          x1="680"
          y1="500"
          x2="680"
          y2="900"
          stroke="white"
          strokeWidth="0.5"
          strokeOpacity="0.09"
        />
        <line
          x1="1280"
          y1="280"
          x2="1280"
          y2="760"
          stroke="white"
          strokeWidth="0.5"
          strokeOpacity="0.09"
        />
        <line
          x1="400"
          y1="620"
          x2="400"
          y2="900"
          stroke="white"
          strokeWidth="0.4"
          strokeOpacity="0.08"
        />

        {/* ── Concentric circles — main focal point (1050, 430) ── */}
        <circle
          cx="1050"
          cy="430"
          r="200"
          fill="none"
          stroke="white"
          strokeWidth="0.8"
          strokeOpacity="0.13"
        />
        <circle
          cx="1050"
          cy="430"
          r="420"
          fill="none"
          stroke="white"
          strokeWidth="0.6"
          strokeOpacity="0.10"
        />
        <circle
          cx="1050"
          cy="430"
          r="650"
          fill="none"
          stroke="white"
          strokeWidth="0.5"
          strokeOpacity="0.08"
        />
        <circle
          cx="1050"
          cy="430"
          r="900"
          fill="none"
          stroke="white"
          strokeWidth="0.5"
          strokeOpacity="0.06"
        />
        <circle
          cx="1050"
          cy="430"
          r="1180"
          fill="none"
          stroke="white"
          strokeWidth="0.4"
          strokeOpacity="0.04"
        />

        {/* ── Radial sweep lines from focal point (8 × 45°) ── */}
        <line
          x1="1050"
          y1="430"
          x2="3050"
          y2="430"
          stroke="white"
          strokeWidth="0.5"
          strokeOpacity="0.08"
        />
        <line
          x1="1050"
          y1="430"
          x2="2464"
          y2="1844"
          stroke="white"
          strokeWidth="0.5"
          strokeOpacity="0.08"
        />
        <line
          x1="1050"
          y1="430"
          x2="1050"
          y2="2430"
          stroke="white"
          strokeWidth="0.5"
          strokeOpacity="0.08"
        />
        <line
          x1="1050"
          y1="430"
          x2="-364"
          y2="1844"
          stroke="white"
          strokeWidth="0.5"
          strokeOpacity="0.08"
        />
        <line
          x1="1050"
          y1="430"
          x2="-950"
          y2="430"
          stroke="white"
          strokeWidth="0.5"
          strokeOpacity="0.08"
        />
        <line
          x1="1050"
          y1="430"
          x2="-364"
          y2="-984"
          stroke="white"
          strokeWidth="0.5"
          strokeOpacity="0.08"
        />
        <line
          x1="1050"
          y1="430"
          x2="1050"
          y2="-1570"
          stroke="white"
          strokeWidth="0.5"
          strokeOpacity="0.08"
        />
        <line
          x1="1050"
          y1="430"
          x2="2464"
          y2="-984"
          stroke="white"
          strokeWidth="0.5"
          strokeOpacity="0.08"
        />

        {/* ── Secondary arcs — lower-left accent ── */}
        <circle
          cx="180"
          cy="820"
          r="320"
          fill="none"
          stroke="white"
          strokeWidth="0.6"
          strokeOpacity="0.08"
        />
        <circle
          cx="180"
          cy="820"
          r="700"
          fill="none"
          stroke="white"
          strokeWidth="0.4"
          strokeOpacity="0.05"
        />
      </svg>

      {/* ── Navbar + BrandScroller float above everything ──
          pointer-events-none on the wrapper lets clicks fall through to the
          bento grid's links/buttons. Only Navbar and BrandScroller capture events. */}
      <div className="pointer-events-none relative z-20 flex min-h-screen flex-col justify-between">
        <div className="pointer-events-auto pt-2 sm:pt-4">
          <Navbar onSignInClick={onSignInClick} />
        </div>
        <div className="pointer-events-auto w-full py-6 sm:py-7">
          <Suspense fallback={null}>
            <BrandScroller />
          </Suspense>
        </div>
      </div>

      {/* ── Seamless bottom blend into the next section ──
          z-10 keeps it part of the bento visual layer, below the BrandScroller (z-20). */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-32 bg-gradient-to-t from-[#060e22] via-[#060e22]/80 to-transparent" />
    </section>
  );
}
