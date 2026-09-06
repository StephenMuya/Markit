import { useEffect, useRef } from "react";
import SectionBackdrop from "./SectionBackdrop";

export default function HowItWorks() {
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
      id="pipeline"
      className="relative overflow-hidden bg-zinc-950 py-24 text-white"
      ref={sectionRef}
    >
      <SectionBackdrop variant="process" />
      <div className="w-full px-6 lg:px-12">
        <div className="relative mx-auto w-full max-w-[120rem]">
          {/* Section tag */}
          <div data-fade data-delay="0" style={f()} className="mb-16 text-center">
            <span className="text-sm font-bold tracking-widest text-zinc-500 uppercase">
              The Municipal Pipeline
            </span>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:min-h-[800px] lg:grid-cols-2 lg:grid-rows-2">
            {/* ── Header card (Left top) ── */}
            <header
              data-fade
              data-delay="0"
              style={f()}
              className="group relative flex flex-col items-center justify-center overflow-hidden rounded-[2.5rem] border border-white/5 bg-white/[0.02] p-10 hover:bg-white/[0.03] lg:col-start-1 lg:row-start-1 lg:p-14"
            >
              <img
                src="/how-it-works-hero.png"
                alt=""
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-40 transition-opacity duration-700 select-none group-hover:opacity-60"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-zinc-950/40 to-zinc-950/60" />

              <div className="relative z-10 text-center">
                <h2
                  data-fade
                  data-delay="120"
                  style={f()}
                  className="text-[clamp(2.5rem,6vw,8rem)] leading-none font-semibold tracking-tighter whitespace-nowrap uppercase"
                >
                  MapPLUTO ETL
                </h2>
                <p
                  data-fade
                  data-delay="260"
                  style={f()}
                  className="mt-4 text-2xl tracking-wide text-zinc-400 md:text-3xl"
                >
                  From 857,000 raw municipal rows to sub-millisecond intelligence.
                </p>
              </div>
            </header>

            {/* ── Step 1: Ingest (Left bottom) ── */}
            <article
              data-fade
              data-delay="150"
              style={f()}
              className="group relative flex flex-col justify-end overflow-hidden rounded-[2.5rem] border border-white/5 bg-white/[0.02] p-10 hover:bg-white/[0.03] lg:col-start-1 lg:row-start-2 lg:p-14"
            >
              <img
                src="/how-it-works-ingest.png"
                alt=""
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-40 transition-opacity duration-700 select-none group-hover:opacity-60"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/95 via-zinc-950/50 to-transparent" />

              <div
                data-fade
                data-delay="300"
                style={f()}
                className="relative z-10 text-base font-semibold tracking-tight text-zinc-500 uppercase"
              >
                01 / Streaming Ingest
              </div>
              <h3
                data-fade
                data-delay="400"
                style={f()}
                className="relative z-10 mt-3 text-3xl font-semibold tracking-tight text-white lg:text-4xl"
              >
                Zero-Disk Release Auditing
              </h3>
              <p
                data-fade
                data-delay="520"
                style={f()}
                className="relative z-10 mt-4 text-lg leading-relaxed text-zinc-400"
              >
                Direct streaming ingestion of official NYC DCP MapPLUTO archives with SHA-256
                integrity verification, stream state checkpointing, and null-byte/BOM sanitization
                without intermediate uncompressed disk bloat.
              </p>
            </article>

            {/* ── Step 2: Clean & Categorize (Right top) ── */}
            <article
              data-fade
              data-delay="100"
              style={f()}
              className="group relative flex flex-col justify-end overflow-hidden rounded-[2.5rem] border border-white/5 bg-white/[0.02] p-10 hover:bg-white/[0.03] lg:col-start-2 lg:row-start-1 lg:p-14"
            >
              <img
                src="/how-it-works-process.png"
                alt=""
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-40 transition-opacity duration-700 select-none group-hover:opacity-60"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/95 via-zinc-950/50 to-transparent" />

              <div
                data-fade
                data-delay="250"
                style={f()}
                className="relative z-10 text-base font-semibold tracking-tight text-zinc-500 uppercase"
              >
                02 / Validate &amp; Quarantine
              </div>
              <h3
                data-fade
                data-delay="370"
                style={f()}
                className="relative z-10 mt-3 text-3xl font-semibold tracking-tight text-white lg:text-4xl"
              >
                Pydantic V2 &amp; DLQ Isolation
              </h3>
              <p
                data-fade
                data-delay="490"
                style={f()}
                className="relative z-10 mt-4 text-lg leading-relaxed text-zinc-400"
              >
                Rust-backed schema validation checking 33 core MapPLUTO attributes, domain
                invariants (10-digit BBLs, land use codes 01–11), BLAKE2b cryptographic row
                hashing, and automated Dead-Letter Queue (DLQ) quarantine for corrupt records.
              </p>
            </article>

            {/* ── Step 3: Deliver (Right bottom) ── */}
            <article
              data-fade
              data-delay="250"
              style={f()}
              className="group relative flex flex-col justify-end overflow-hidden rounded-[2.5rem] border border-white/5 bg-white/[0.02] p-10 hover:bg-white/[0.03] lg:col-start-2 lg:row-start-2 lg:p-14"
            >
              <img
                src="/how-it-works-deliver.png"
                alt=""
                className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-40 transition-opacity duration-700 select-none group-hover:opacity-60"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/95 via-zinc-950/50 to-transparent" />

              <div
                data-fade
                data-delay="400"
                style={f()}
                className="relative z-10 text-base font-semibold tracking-tight text-zinc-500 uppercase"
              >
                03 / High-Speed Staging
              </div>
              <h3
                data-fade
                data-delay="520"
                style={f()}
                className="relative z-10 mt-3 text-3xl font-semibold tracking-tight text-white lg:text-4xl"
              >
                Partitioning &amp; Keyset Cursors
              </h3>
              <p
                data-fade
                data-delay="640"
                style={f()}
                className="relative z-10 mt-4 text-lg leading-relaxed text-zinc-400"
              >
                PostgreSQL UNLOGGED staging, declarative borough partitioning across all 5
                boroughs, Redis cache-aside with pipelined MGET, and sub-millisecond O(1) keyset
                cursor exploration for infinite scroll and complex map queries.
              </p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
