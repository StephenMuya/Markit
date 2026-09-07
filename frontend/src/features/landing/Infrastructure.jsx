import { useEffect, useRef } from "react";
import SectionBackdrop from "./SectionBackdrop";

export default function Infrastructure() {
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
      id="infrastructure"
      className="relative overflow-hidden bg-zinc-950 py-24 text-white"
      ref={sectionRef}
    >
      <SectionBackdrop variant="infrastructure" />
      <div className="mx-auto w-full max-w-[120rem] px-6 lg:px-12">
        {/* Section Header */}
        <header className="mb-16 text-center">
          <h2
            data-fade
            data-delay="0"
            style={f()}
            className="text-xs font-bold tracking-widest text-zinc-500 uppercase lg:text-sm"
          >
            Engineering Architecture
          </h2>
          <p
            data-fade
            data-delay="100"
            style={f()}
            className="mt-3 text-3xl font-semibold tracking-tight text-white md:text-4xl lg:text-5xl"
          >
            Built for 857,000+ parcels. Powered by scale.
          </p>
          <p
            data-fade
            data-delay="200"
            style={f()}
            className="mx-auto mt-4 max-w-2xl text-lg leading-relaxed text-zinc-400 lg:text-xl"
          >
            We handle the heavy lifting of spatial partitioning, keyset cursor pagination, and
            pipelined caching so municipal data queries return in milliseconds.
          </p>
        </header>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* ── ROW 1 ── */}
          {/* Card 1: Declarative Borough Partitioning (8 cols) */}
          <article
            data-fade
            data-delay="0"
            style={f()}
            className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/5 bg-white/[0.02] p-6 transition-all hover:bg-white/[0.03] lg:col-span-8 lg:p-8"
          >
            <div className="absolute -top-16 -left-16 h-56 w-56 rounded-full bg-emerald-500/10 blur-3xl transition-all duration-700 group-hover:bg-emerald-500/20"></div>

            <div className="relative z-10 mb-8">
              <div className="inline-flex items-center space-x-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.15)]">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
                </span>
                <span className="text-xs font-semibold tracking-wide uppercase">
                  Partition Pruning Active
                </span>
              </div>
            </div>

            <div className="relative z-10">
              <h3 className="text-xl font-semibold tracking-tight text-white lg:text-2xl">
                Borough-Partitioned PostgreSQL
              </h3>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400 lg:text-base">
                Declarative table partitioning across Manhattan, Brooklyn, Queens, Bronx, and Staten
                Island. Spatial and categorical queries automatically isolate the target partition,
                eliminating full table scans across 857,000+ rows.
              </p>
            </div>
          </article>

          {/* Card 2: Keyset Pagination (4 cols) */}
          <article
            data-fade
            data-delay="100"
            style={f()}
            className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/5 bg-white/[0.02] p-6 transition-all hover:bg-white/[0.03] lg:col-span-4 lg:p-8"
          >
            <div className="absolute -top-16 -right-16 h-48 w-48 rounded-full bg-blue-500/10 blur-3xl transition-all duration-700 group-hover:bg-blue-500/20"></div>

            <div className="relative z-10 mb-8 flex items-center space-x-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-blue-500/20 bg-blue-500/10 text-blue-400 shadow-[0_0_10px_rgba(59,130,246,0.15)]">
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="2"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12"
                  />
                </svg>
              </div>
              <div className="rounded-md border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-bold tracking-widest text-zinc-300 shadow-inner">
                O(1)
              </div>
            </div>

            <div className="relative z-10">
              <h3 className="text-lg font-semibold tracking-tight text-white lg:text-xl">
                Keyset Cursor Pagination
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                URL-safe Base64 opaque cursor tokens with composite index inequality seeks. Zero
                OFFSET N degradation at any depth across the municipal catalog.
              </p>
            </div>
          </article>

          {/* ── ROW 2 ── */}
          {/* Card 3: Pipelined Batch MGET (4 cols) */}
          <article
            data-fade
            data-delay="0"
            style={f()}
            className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/5 bg-white/[0.02] p-6 transition-all hover:bg-white/[0.03] lg:col-span-4 lg:p-8"
          >
            <div className="absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-violet-500/10 blur-3xl transition-all duration-700 group-hover:bg-violet-500/20"></div>
            <div className="relative z-10 mb-8 flex h-10 w-10 items-center justify-center rounded-xl border border-violet-500/20 bg-violet-500/10 text-violet-400 shadow-[0_0_10px_rgba(139,92,246,0.15)]">
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="2"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244"
                />
              </svg>
            </div>
            <div className="relative z-10">
              <h3 className="text-lg font-semibold tracking-tight text-white lg:text-xl">
                Pipelined Batch MGET
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Vectorized POST /api/v1/properties/batch querying up to 100 tax lots in a single
                Redis round-trip with automatic PostgreSQL fallback.
              </p>
            </div>
          </article>

          {/* Card 4: Cryptographic ETag Caching (4 cols) */}
          <article
            data-fade
            data-delay="100"
            style={f()}
            className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/5 bg-white/[0.02] p-6 transition-all hover:bg-white/[0.03] lg:col-span-4 lg:p-8"
          >
            <div className="absolute -top-16 -right-16 h-48 w-48 rounded-full bg-teal-500/10 blur-3xl transition-all duration-700 group-hover:bg-teal-500/20"></div>
            <div className="relative z-10 mb-8 flex h-10 w-10 items-center justify-center rounded-xl border border-teal-500/20 bg-teal-500/10 text-teal-400 shadow-[0_0_10px_rgba(20,184,166,0.15)]">
              <svg
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="2"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"
                />
              </svg>
            </div>
            <div className="relative z-10">
              <h3 className="text-lg font-semibold tracking-tight text-white lg:text-xl">
                ETag &amp; 304 Caching
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                BLAKE2b 64-character deterministic row_hash validation returning HTTP 304 Not
                Modified with 0-byte payloads on unchanged parcels.
              </p>
            </div>
          </article>

          {/* Card 5: Dead-Letter Queue Quarantine (4 cols) */}
          <article
            data-fade
            data-delay="200"
            style={f()}
            className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/5 bg-white/[0.02] p-6 transition-all hover:bg-white/[0.03] lg:col-span-4 lg:p-8"
          >
            <div className="absolute -right-16 -bottom-16 h-48 w-48 rounded-full bg-rose-500/10 blur-3xl transition-all duration-700 group-hover:bg-rose-500/20"></div>
            <div className="relative z-10 mb-8 flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-zinc-900 shadow-inner">
              <svg
                className="h-5 w-5 text-rose-400"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
                />
              </svg>
            </div>
            <div className="relative z-10">
              <h3 className="text-lg font-semibold tracking-tight text-white lg:text-xl">
                DLQ Quarantine Sink
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                Automated quarantine pipeline isolating malformed BBL records with reason codes,
                preserving 100% data integrity without halting ingestion.
              </p>
            </div>
          </article>

          {/* ── ROW 3 ── */}
          {/* Card 6: Fast pg_class Count (3 cols) */}
          <article
            data-fade
            data-delay="0"
            style={f()}
            className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/5 bg-white/[0.02] p-6 transition-all hover:bg-white/[0.03] lg:col-span-3 lg:p-8"
          >
            <div className="relative z-10 mb-6 flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-zinc-900 shadow-inner">
              <svg
                className="h-5 w-5 text-zinc-300"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3.75 3v11.25A2.25 2.25 0 006 16.5h2.25M3.75 3h-1.5m1.5 0h16.5m0 0h1.5m-1.5 0v11.25A2.25 2.25 0 0118 16.5h-2.25m-7.5 0h7.5m-7.5 0l-1 3m8.5-3l1 3m0 0l.5 1.5m-.5-1.5h-9.5m0 0l-.5 1.5"
                />
              </svg>
            </div>
            <div className="relative z-10">
              <h3 className="text-lg font-semibold tracking-tight text-white">
                0.05ms Fast Counts
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                Instant cardinality via pg_class.reltuples on unfiltered catalog queries without
                expensive sequential table counting.
              </p>
            </div>
          </article>

          {/* Card 7: W3C Server-Timing (3 cols) */}
          <article
            data-fade
            data-delay="100"
            style={f()}
            className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/5 bg-white/[0.02] p-6 transition-all hover:bg-white/[0.03] lg:col-span-3 lg:p-8"
          >
            <div className="absolute -right-16 -bottom-16 h-40 w-40 rounded-full bg-indigo-500/10 blur-3xl transition-all duration-700 group-hover:bg-indigo-500/20"></div>
            <div className="relative z-10 mb-6 flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-zinc-900 shadow-inner">
              <svg
                className="h-5 w-5 text-zinc-300"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>
            <div className="relative z-10">
              <h3 className="text-lg font-semibold tracking-tight text-white">
                Server-Timing Metrics
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                Sub-millisecond W3C Server-Timing headers exposing DB query, Redis cache, and
                compression latency in DevTools.
              </p>
            </div>
          </article>

          {/* Card 8: Developer REST API (6 cols) */}
          <article
            data-fade
            data-delay="200"
            style={f()}
            className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/5 bg-white/[0.02] p-6 transition-all hover:bg-white/[0.03] lg:col-span-6 lg:p-8"
          >
            <div className="absolute -right-24 -bottom-24 h-56 w-56 rounded-full bg-pink-500/10 blur-3xl transition-all duration-700 group-hover:bg-pink-500/20"></div>

            <div className="relative z-10 mb-6 w-full overflow-x-auto rounded-xl border border-white/10 bg-[#0d0d0d] p-4 font-mono text-xs shadow-2xl">
              <div className="mb-3 flex items-center space-x-2 border-b border-white/10 pb-2">
                <div className="h-2.5 w-2.5 rounded-full border border-red-500/50 bg-red-500/20"></div>
                <div className="h-2.5 w-2.5 rounded-full border border-amber-500/50 bg-amber-500/20"></div>
                <div className="h-2.5 w-2.5 rounded-full border border-emerald-500/50 bg-emerald-500/20"></div>
                <span className="ml-2 text-[10px] text-zinc-500">
                  GET /api/v1/properties/1000010001
                </span>
              </div>
              <div className="text-zinc-300">
                <div>
                  <span className="text-pink-400">&quot;bbl&quot;</span>:{" "}
                  <span className="text-blue-400">&quot;1000010001&quot;</span>,
                </div>
                <div className="pl-4">
                  <span className="text-pink-400">&quot;borough&quot;</span>:{" "}
                  <span className="text-blue-400">&quot;MN&quot;</span>,
                </div>
                <div className="pl-4">
                  <span className="text-pink-400">&quot;assesstot&quot;</span>:{" "}
                  <span className="text-emerald-400">124500000.0</span>,
                </div>
                <div className="pl-4">
                  <span className="text-pink-400">&quot;builtfar&quot;</span>:{" "}
                  <span className="text-emerald-400">14.28</span>,
                </div>
                <div className="pl-4">
                  <span className="text-pink-400">&quot;row_hash&quot;</span>:{" "}
                  <span className="text-blue-400">&quot;b4a2e8c9...&quot;</span>
                </div>
              </div>
            </div>

            <div className="relative z-10 flex flex-col justify-between md:flex-row md:items-end">
              <div className="max-w-md">
                <h3 className="text-lg font-semibold tracking-tight text-white lg:text-xl">
                  FastAPI REST Engine
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                  High-throughput OpenAPI 3.1 endpoints with Pydantic V2 validation and GZip
                  compression.
                </p>
              </div>
            </div>
          </article>

          {/* ── ROW 4 ── */}
          {/* Card 9: Zero-Disk Streaming (7 cols) */}
          <article
            data-fade
            data-delay="0"
            style={f()}
            className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/5 bg-white/[0.02] p-6 transition-all hover:bg-white/[0.03] lg:col-span-7 lg:p-8"
          >
            <div className="absolute -top-24 -left-24 h-56 w-56 rounded-full bg-orange-500/10 blur-3xl transition-all duration-700 group-hover:bg-orange-500/20"></div>

            <div className="relative z-10 mb-8 flex space-x-2">
              {[1, 2, 3, 4, 5].map((i) => (
                <div
                  key={i}
                  className={`h-10 w-5 rounded-full border border-orange-500/30 bg-orange-500/10 shadow-[0_0_10px_rgba(249,115,22,0.15)] ${i === 5 ? "animate-pulse border-orange-400/50 bg-orange-400/30" : ""}`}
                ></div>
              ))}
            </div>

            <div className="relative z-10">
              <h3 className="text-xl font-semibold tracking-tight text-white lg:text-2xl">
                Zero-Disk Streaming &amp; Binary COPY
              </h3>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-400 lg:text-base">
                Ingests compressed municipal zip files chunk-by-chunk directly into memory,
                performing bulk PostgreSQL UNLOGGED staging with binary COPY at 10,000+ rows/sec.
              </p>
            </div>
          </article>

          {/* Card 10: Enterprise Security (5 cols) */}
          <article
            data-fade
            data-delay="100"
            style={f()}
            className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/5 bg-white/[0.02] p-6 transition-all hover:bg-white/[0.03] lg:col-span-5 lg:p-8"
          >
            <div className="absolute -right-16 -bottom-16 h-48 w-48 rounded-full bg-slate-500/10 blur-3xl transition-all duration-700 group-hover:bg-slate-500/20"></div>

            <div className="relative z-10 mb-8 flex items-center justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-zinc-900 shadow-inner">
                <svg
                  className="h-6 w-6 text-zinc-300"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="1.5"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"
                  />
                </svg>
              </div>
              <div className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[10px] font-bold tracking-widest text-zinc-400 uppercase shadow-inner">
                JWT + SlowAPI
              </div>
            </div>

            <div className="relative z-10">
              <h3 className="text-lg font-semibold tracking-tight text-white lg:text-xl">
                Hardened API Security
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                HttpOnly cookie JWT rotation, Redis-backed sliding-window rate limiting, and strict
                CORS origin validation protecting the intelligence layer.
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
