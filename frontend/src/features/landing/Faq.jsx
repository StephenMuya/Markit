import { useEffect, useRef, useState } from "react";

const FAQ_CATEGORIES = [
  { id: "all", label: "All Questions" },
  { id: "pluto", label: "MapPLUTO & Data Ingestion" },
  { id: "zoning", label: "Zoning & Air Rights" },
  { id: "ownership", label: "Ownership & ACRIS Title" },
  { id: "enterprise", label: "Enterprise & API Access" },
];

const ENRICHED_FAQS = [
  {
    id: "bbl-structure",
    category: "pluto",
    question: "What is a BBL and how is it structured across NYC?",
    answer:
      "A BBL (Borough-Block-Lot) is New York City's unique 10-digit municipal tax parcel primary key. The first digit identifies the Borough (1=Manhattan, 2=Bronx, 3=Brooklyn, 4=Queens, 5=Staten Island), followed by a 5-digit zero-padded tax Block number, and concluding with a 4-digit tax Lot number. Markit cleanses all raw municipal floating-point artifacts to ensure 100% deterministic BBL indexing across all 857,000+ parcels.",
  },
  {
    id: "primary-sources",
    category: "pluto",
    question: "What primary municipal datasets power Markit's intelligence engine?",
    answer:
      "Markit directly ingests and normalizes official datasets from the NYC Department of City Planning (DCP MapPLUTO 24v1), the Department of Finance (DOF certified property assessment rolls & RPIE filings), the Department of Buildings (DOB NOW permits, vacate orders & violations), ACRIS county clerk land records, and the NYS Department of State Division of Corporations.",
  },
  {
    id: "refresh-rate",
    category: "pluto",
    question: "How frequently is municipal property and assessment data refreshed?",
    answer:
      "Our automated Python ETL pipeline continuously monitors NYC Open Data and City Planning release channels using cryptographic SHA-256 checksums and HTTP ETags. Non-key attributes are evaluated via zero-write BLAKE2b dirty-checking, ensuring changes are synchronized to the Markit database without service interruption as soon as revised city rolls are published.",
  },
  {
    id: "far-calculation",
    category: "zoning",
    question: "How are Floor Area Ratios (FAR) and transferable air rights calculated?",
    answer:
      "Markit contrasts the Built FAR (builtfar) against Maximum Allowable Residential FAR (residfar), Commercial FAR (commfar), and Community Facility FAR (facilfar). By subtracting the utilized gross building area (bldgarea) from the total zoning capacity (lotarea × allowable FAR), our engine instantly isolates unbuilt vertical square footage and determines whether contiguous lots can convey development rights via a Zoning Lot Merger (ZLM).",
  },
  {
    id: "landmark-tdr",
    category: "zoning",
    question: "How does Markit determine Landmark Transferable Development Rights (TDR) eligibility?",
    answer:
      "Under NYC Zoning Resolution guidelines (such as the Special Midtown Grand Central Sub-district ZR § 81-64), designated landmark properties can convey unused air rights to non-contiguous receiving sites within a specified radius (e.g. 500 ft or across street boundaries). Markit's PostGIS spatial engine calculates geographic buffer envelopes to instantly verify whether a receiving site meets municipal transfer qualifications.",
  },
  {
    id: "inclusionary-mih",
    category: "zoning",
    question: "Are Mandatory Inclusionary Housing (MIH) density bonuses programmatically modeled?",
    answer:
      "Yes. In contextual high-density districts mapped with MIH overlays (ZR § 23-154), Markit evaluates allowable base FAR alongside Option 1 (25% affordable at 60% AMI) and Option 2 (30% at 80% AMI) bonuses, surfacing the maximum achievable residential floor area and required affordable unit set-asides for underwriting pro-formas.",
  },
  {
    id: "ownership-unmasking",
    category: "ownership",
    question: "How does Markit unmask the true human beneficial owners behind shell LLC deeds?",
    answer:
      "Over 80% of commercial and multi-family NYC deeds are held under single-purpose entities (e.g. '142 Spring Street Holdings LLC'). While ACRIS only records the entity name, Markit traverses recorded deeds to cross-reference the NY Department of State Corporation & Business Entity database, extracting the registered agent name, CEO/principal, and official service of process legal address.",
  },
  {
    id: "encumbrance-checks",
    category: "ownership",
    question: "What municipal encumbrances and title risks are screened prior to acquisition?",
    answer:
      "Markit cross-references DOB NOW stop-work orders, hazardous Environmental Control Board (ECB) violations, pending ACRIS mortgage assignments and lis pendens notices, Landmarks Preservation Commission (LPC) historic designations, and FEMA preliminary FIRM 100-year/500-year flood zone classifications to generate an audit-grade risk summary.",
  },
  {
    id: "api-performance",
    category: "enterprise",
    question: "What are the performance specifications and latency of Markit's REST API?",
    answer:
      "Our FastAPI backend utilizes native PostgreSQL PostGIS GiST spatial indexing, Redis in-memory lookaside caching, and O(1) keyset cursor pagination. Single BBL lookups return in sub-5ms, and batch MGET queries support retrieving up to 100 fully synthesized property dossiers in a single sub-50ms HTTP request.",
  },
  {
    id: "export-formats",
    category: "enterprise",
    question: "Can underwriting dossiers and blockface data be exported for investment committees?",
    answer:
      "Yes. All parcel dossiers, zoning bulk clearances, and multi-lot assemblage models can be exported as audit-grade PDF reports for investment committees, or streamed as CSV and structured GeoJSON payloads for ingestion into proprietary Argus, Excel, or GIS models.",
  },
];

export default function Faq() {
  const sectionRef = useRef(null);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [openFaqId, setOpenFaqId] = useState("bbl-structure");

  // Scroll reveal observer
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

  const toggleFaq = (id) => {
    setOpenFaqId((prev) => (prev === id ? null : id));
  };

  // Filter FAQs based on category and search query
  const filteredFaqs = ENRICHED_FAQS.filter((faq) => {
    const matchesCategory = selectedCategory === "all" || faq.category === selectedCategory;
    const query = searchQuery.toLowerCase().trim();
    const matchesQuery =
      query === "" ||
      faq.question.toLowerCase().includes(query) ||
      faq.answer.toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });

  return (
    <section
      id="faq"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#060e22] py-20 text-white lg:py-28"
    >
      {/* ── Deep Background Atmosphere Gradient ── */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#060e22] via-[#091b3e] to-[#040816]"
        aria-hidden="true"
      />

      {/* ── Ambient Radial Lighting ── */}
      <div
        className="pointer-events-none absolute -top-40 right-1/4 h-[32rem] w-[32rem] rounded-full bg-sky-500/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute top-1/2 -left-32 h-80 w-80 rounded-full bg-blue-600/15 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-36 right-10 h-72 w-72 rounded-full bg-indigo-600/15 blur-3xl"
        aria-hidden="true"
      />

      {/* ── Technical Grid Lines ── */}
      <div
        className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#0ea5e908_1px,transparent_1px),linear-gradient(to_bottom,#0ea5e908_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]"
        aria-hidden="true"
      />

      {/* ── Main Container (75% width centered layout) ── */}
      <div className="relative z-10 mx-auto w-full px-4 sm:px-6 lg:w-[86%] xl:w-[78%] 2xl:w-[75%] max-w-[1440px]">
        {/* ── Section Header ── */}
        <header className="flex flex-col items-center text-center w-full">
          <div
            data-fade
            data-delay="50"
            style={f()}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-[#091e48]/80 px-3.5 py-1.5 text-xs font-semibold tracking-wider text-sky-300 uppercase backdrop-blur-md shadow-sm"
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.9)]" />
            SECTION 07 // INSTITUTIONAL KNOWLEDGE BASE
          </div>

          <h2
            data-fade
            data-delay="120"
            style={f()}
            className="font-display w-full lg:w-[82%] max-w-5xl mx-auto text-center text-3xl font-bold tracking-tight text-white uppercase sm:text-4xl md:text-5xl lg:text-[3.25rem] leading-[1.08]"
          >
            FREQUENTLY ASKED{" "}
            <span className="bg-gradient-to-r from-sky-300 via-sky-400 to-blue-500 bg-clip-text text-transparent">
              QUESTIONS.
            </span>
          </h2>

          <p
            data-fade
            data-delay="200"
            style={f()}
            className="mt-4 w-full max-w-2xl mx-auto text-center text-sm leading-relaxed text-zinc-300 sm:text-base lg:text-lg"
          >
            Everything you need to know about MapPLUTO municipal data integrity, algorithmic air
            rights calculations, beneficial ownership unmasking, and enterprise acquisition workflows.
          </p>
        </header>

        {/* ── Interactive Category Filters & Search Bar ── */}
        <div
          data-fade
          data-delay="280"
          style={f()}
          className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-between"
        >
          {/* Category Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-sky-400/30 bg-[#071536] p-1.5 shadow-inner">
            {FAQ_CATEGORIES.map((cat) => {
              const isActive = cat.id === selectedCategory;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`rounded-xl px-3 py-2 text-xs font-bold transition-all duration-200 ${
                    isActive
                      ? "bg-sky-400 text-zinc-950 shadow-md"
                      : "text-zinc-300 hover:bg-[#0b214d] hover:text-white"
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Search Input Filter */}
          <div className="relative w-full sm:w-72">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search questions & topics..."
              className="w-full rounded-2xl border border-sky-400/30 bg-[#07132e]/80 px-4 py-2.5 pl-10 text-xs text-white placeholder-zinc-400 outline-none transition focus:border-sky-400 focus:ring-1 focus:ring-sky-400/50"
            />
            <svg
              className="pointer-events-none absolute top-3 left-3.5 h-4 w-4 text-zinc-400"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="absolute top-2.5 right-3 text-xs text-zinc-400 hover:text-white"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* ── Main Accordion Container ── */}
        <div
          data-fade
          data-delay="360"
          style={f()}
          className="relative mt-8 rounded-[2.25rem] border border-sky-400/40 bg-gradient-to-b from-[#0a183b] via-[#07132e] to-[#040a1c] p-5 sm:p-7 lg:p-9 shadow-2xl shadow-sky-950/60 backdrop-blur-xl"
        >
          {filteredFaqs.length === 0 ? (
            <div className="py-12 text-center text-sm text-zinc-400">
              No questions found matching &ldquo;{searchQuery}&rdquo;. Try another term or clear the search.
            </div>
          ) : (
            <div className="divide-y divide-sky-400/20">
              {filteredFaqs.map((faq, index) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <article key={faq.id} className="py-4 sm:py-5 first:pt-0 last:pb-0">
                    {/* Clickable/Tappable Question Header */}
                    <button
                      type="button"
                      onClick={() => toggleFaq(faq.id)}
                      className="group flex w-full items-center justify-between text-left transition"
                    >
                      <div className="flex items-center gap-3 pr-4">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-sky-400/30 bg-[#061434] font-mono text-xs font-bold text-sky-300">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <h3 className="text-sm font-bold tracking-tight text-white transition group-hover:text-sky-300 sm:text-base">
                          {faq.question}
                        </h3>
                      </div>

                      {/* Animated Chevron Button */}
                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border border-sky-400/30 bg-[#061434] text-sky-300 transition-transform duration-300 ${
                          isOpen ? "rotate-180 bg-sky-400 text-zinc-950 shadow-md" : ""
                        }`}
                      >
                        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <polyline points="6 9 12 15 18 9" />
                        </svg>
                      </span>
                    </button>

                    {/* Expandable Answer Container */}
                    {isOpen && (
                      <div className="mt-3 pl-10 pr-4">
                        <p className="text-xs sm:text-sm leading-relaxed text-zinc-300">
                          {faq.answer}
                        </p>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* ── Closing Dealmaker's Launchpad Conversion Banner ── */}
        <div
          data-fade
          data-delay="440"
          style={f()}
          className="relative mt-12 overflow-hidden rounded-[2.25rem] border border-sky-400/50 bg-gradient-to-r from-[#0d2757] via-[#0a1e48] to-[#081738] p-8 sm:p-10 lg:p-12 shadow-2xl shadow-sky-950/80"
        >
          {/* Subtle Ambient Radial Highlight */}
          <div
            className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-sky-400/20 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-sky-400/40 bg-sky-500/20 px-3.5 py-1 font-mono text-[11px] font-bold text-sky-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              ENTERPRISE DEALMAKING LAUNCHPAD
            </div>

            <h3 className="font-display max-w-3xl text-2xl font-bold tracking-tight text-white uppercase sm:text-3xl md:text-4xl">
              Ready to Underwrite Your First{" "}
              <span className="bg-gradient-to-r from-sky-300 via-sky-400 to-blue-500 bg-clip-text text-transparent">
                NYC Tax Parcel?
              </span>
            </h3>

            <p className="mt-3 max-w-2xl text-xs sm:text-sm leading-relaxed text-zinc-300">
              Access live MapPLUTO 24v1 property dossiers, algorithmic air rights clearance, and
              beneficial ownership records across all five boroughs.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <a
                href="#property-dossier"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 px-6 py-3 text-xs sm:text-sm font-extrabold text-zinc-950 transition hover:from-sky-300 hover:to-blue-400 shadow-lg shadow-sky-500/30"
              >
                <span>Launch Interactive Dossier</span>
                <span>→</span>
              </a>

              <a
                href="#capabilities"
                className="inline-flex items-center gap-2 rounded-xl border border-sky-400/40 bg-[#07163a] px-5 py-3 text-xs sm:text-sm font-bold text-sky-200 transition hover:bg-sky-400 hover:text-zinc-950 shadow-sm"
              >
                <span>Explore Core Engines</span>
              </a>
            </div>

            {/* Trust Badges */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-6 border-t border-sky-400/30 pt-6 text-[11px] text-zinc-400 font-mono">
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                857,000+ NYC Tax Lots
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                Sub-5ms Query Latency
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                100% Five-Borough Coverage
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                Audit-Grade Methodology
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
