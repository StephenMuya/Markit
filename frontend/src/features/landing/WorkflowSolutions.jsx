import { useEffect, useRef, useState } from "react";

export default function WorkflowSolutions() {
  const sectionRef = useRef(null);
  const [activePersona, setActivePersona] = useState("acquisitions");

  // Interactive Micro-Widget State: Acquisitions
  const [acqAirRightsToggle, setAcqAirRightsToggle] = useState(true);

  // Interactive Micro-Widget State: Developers
  const [assembledLots, setAssembledLots] = useState([true, true, true]); // Lot 12, Lot 14, Lot 16

  // Interactive Micro-Widget State: Zoning Counsel
  const [selectedZoningRule, setSelectedZoningRule] = useState("envelope");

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

  const personas = [
    {
      id: "acquisitions",
      role: "Acquisitions & Private Equity",
      shortName: "Acquisitions",
      badge: "Institutional Capital Allocators",
      subtitle: "Off-market parcel unmasking, cap rate yield modeling, and distressed asset discovery.",
      bottleneck:
        "Losing 2 to 3 weeks per deal waiting for title searchers to unmask shell LLC deed holders, assemble fragmented rent rolls, and calculate baseline zoning upside.",
      workflowSteps: [
        {
          num: "01",
          title: "Instant LLC Ownership Unmasking",
          desc: "Traverse ACRIS deed grantee records to NY DOS corporate registrations, revealing the true human beneficial owner and service address.",
        },
        {
          num: "02",
          title: "Automated Air Rights Arbitrage",
          desc: "Scan adjacent tax lots for unbuilt zoning envelopes, calculating the conveyance value of transferable development rights before sellers realize their value.",
        },
        {
          num: "03",
          title: "Public NOI & Distress Screening",
          desc: "Cross-reference DOF RPIE non-compliance lists and housing court filings to identify distressed owners prior to formal auction.",
        },
      ],
      metrics: [
        { val: "+4.2x", label: "Deal Screening Velocity" },
        { val: "$23.9M", label: "Avg Identified Surplus" },
        { val: "100%", label: "NYC Tax Lot Coverage" },
      ],
    },
    {
      id: "developers",
      role: "Ground-Up Real Estate Developers",
      shortName: "Developers",
      badge: "Builders & Master Planners",
      subtitle: "Air rights clearance, contiguous blockface assemblages, and maximum FAR density.",
      bottleneck:
        "Manually measuring zoning lot merger setbacks across fragmented city maps while risking millions in architect fees on sites with restrictive sky exposure planes.",
      workflowSteps: [
        {
          num: "01",
          title: "Blockface Assemblage Multiplier",
          desc: "Simulate contiguous lot mergers across 50 ft to 150 ft frontages to unlock contextual height bonus envelopes and corner premiums.",
        },
        {
          num: "02",
          title: "Landmark TDR Receiving Clearance",
          desc: "Confirm 500-ft radius receiving site eligibility for landmark transfers under Special District resolutions without manual paperwork.",
        },
        {
          num: "03",
          title: "Tower-on-a-Base Compliance",
          desc: "Instantly verify minimum street wall heights, tower coverage percentages, and rear yard setback requirements across high-density zoning.",
        },
      ],
      metrics: [
        { val: "+3.8x", label: "Assemblage Yield Multiple" },
        { val: "+68.4K", label: "Sq Ft Air Rights Unlocked" },
        { val: "0 Days", label: "Manual Drafting Delay" },
      ],
    },
    {
      id: "zoning",
      role: "Zoning Counsel & Land Use Attorneys",
      shortName: "Zoning Counsel",
      badge: "Land Use & Regulatory Law",
      subtitle: "Special district compliance, variance screening, and programmatic ULURP verification.",
      bottleneck:
        "Sifting through 800+ pages of the NYC Zoning Resolution and City Planning amendments to determine whether an inclusionary housing bonus applies.",
      workflowSteps: [
        {
          num: "01",
          title: "Special District Overlays Audit",
          desc: "Detect sub-district modifications (e.g. MiD Grand Central, Tribeca Mixed-Use, Downtown Brooklyn) that override standard base district rules.",
        },
        {
          num: "02",
          title: "MIH Inclusionary Option Calculation",
          desc: "Programmatically compute affordable housing set-asides (Option 1 vs Option 2) and allowable residential density bonuses (+20% FAR).",
        },
        {
          num: "03",
          title: "BSA Variance & Precedent Check",
          desc: "Audit Board of Standards and Appeals historical variance grants across the blockface to establish precedent for zoning relief.",
        },
      ],
      metrics: [
        { val: "857K+", label: "Parcels Pre-Audited" },
        { val: "100%", label: "ZR § Regulatory Precision" },
        { val: "< 5ms", label: "Clearance Verification" },
      ],
    },
    {
      id: "lenders",
      role: "Commercial Lenders & Debt Funds",
      shortName: "Lenders & Debt",
      badge: "Underwriters & Credit Committees",
      subtitle: "Pre-closing collateral risk audit, DOB stop-work tracking, and ACRIS lien verification.",
      bottleneck:
        "Closing mezzanine or construction debt without real-time visibility into active DOB stop-work orders, hazardous ECB violations, or pending lis pendens filings.",
      workflowSteps: [
        {
          num: "01",
          title: "DOB NOW Stop-Work Order Radar",
          desc: "Monitor live municipal feeds for active stop-work orders, compromised facade safety notices, and stalled construction registrations.",
        },
        {
          num: "02",
          title: "ACRIS Title & Mortgage Audit",
          desc: "Verify recorded first mortgages, mezzanine UCC asset pledges, and deed transfers to ensure pristine lien priority.",
        },
        {
          num: "03",
          title: "FEMA Flood & Environmental Screen",
          desc: "Cross-reference DFIRM 100-year and 500-year flood hazard maps and DEC open spill incidents before credit committee signoff.",
        },
      ],
      metrics: [
        { val: "0 Missing", label: "Title Encumbrances" },
        { val: "< 0.2%", label: "Loss Severity Screen" },
        { val: "AAA", label: "Audit-Grade Confidence" },
      ],
    },
  ];

  const currentPersona = personas.find((p) => p.id === activePersona) || personas[0];

  // Assemblage lot toggle helper
  const toggleLot = (index) => {
    const next = [...assembledLots];
    next[index] = !next[index];
    // Keep at least one lot selected
    if (next.some(Boolean)) {
      setAssembledLots(next);
    }
  };

  const activeLotCount = assembledLots.filter(Boolean).length;
  const combinedFrontage = activeLotCount * 50;
  const assembledFar = activeLotCount === 1 ? 6.0 : activeLotCount === 2 ? 8.0 : 10.0;
  const assembledCapacity = activeLotCount * 12500 * (assembledFar / 2.0);

  return (
    <section
      id="workflow-solutions"
      ref={sectionRef}
      className="relative overflow-hidden bg-[#060e22] py-20 text-white lg:py-28"
    >
      {/* ── Background Deep Atmosphere ── */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#060e22] via-[#091b3e] to-[#040816]"
        aria-hidden="true"
      />

      {/* ── Ambient Radial Lighting ── */}
      <div
        className="pointer-events-none absolute -top-40 right-1/4 h-[30rem] w-[30rem] rounded-full bg-sky-500/15 blur-3xl"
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
            SECTION 05 // INSTITUTIONAL WORKFLOWS
          </div>

          <h2
            data-fade
            data-delay="120"
            style={f()}
            className="font-display w-full lg:w-[82%] max-w-5xl mx-auto text-center text-3xl font-bold tracking-tight text-white uppercase sm:text-4xl md:text-5xl lg:text-[3.25rem] leading-[1.08]"
          >
            TAILORED FOR NYC{" "}
            <span className="bg-gradient-to-r from-sky-300 via-sky-400 to-blue-500 bg-clip-text text-transparent">
              DEALMAKERS & COUNSEL.
            </span>
          </h2>

          <p
            data-fade
            data-delay="200"
            style={f()}
            className="mt-4 w-full max-w-2xl mx-auto text-center text-sm leading-relaxed text-zinc-300 sm:text-base lg:text-lg"
          >
            Whether underwriting an off-market assemblage, maximizing vertical air rights, or
            clearing zoning setbacks, Markit transforms municipal friction into institutional alpha.
          </p>
        </header>

        {/* ── 4-Persona Quick Switcher Bar ── */}
        <div
          data-fade
          data-delay="280"
          style={f()}
          className="mt-10 flex flex-wrap items-center justify-center gap-2 sm:gap-3"
        >
          {personas.map((p) => {
            const isActive = p.id === activePersona;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setActivePersona(p.id)}
                className={`group relative flex items-center gap-2.5 rounded-2xl border px-4 py-2.5 text-xs font-bold transition-all duration-300 ${
                  isActive
                    ? "border-sky-400/90 bg-gradient-to-r from-[#0b214d] to-[#0d285e] text-white shadow-xl shadow-sky-500/20 ring-1 ring-sky-400/50"
                    : "border-sky-400/20 bg-[#07132e]/60 text-zinc-300 hover:border-sky-400/50 hover:bg-[#091b3e]/80 hover:text-white"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full transition ${
                    isActive ? "bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.9)]" : "bg-zinc-500"
                  }`}
                />
                <span>{p.shortName}</span>
              </button>
            );
          })}
        </div>

        {/* ── Main Dynamic Two-Column Stage ── */}
        <div
          data-fade
          data-delay="360"
          style={f()}
          className="relative mt-8 rounded-[2.25rem] border border-sky-400/40 bg-gradient-to-b from-[#0a183b] via-[#07132e] to-[#040a1c] p-6 sm:p-8 lg:p-10 shadow-2xl shadow-sky-950/60 backdrop-blur-xl"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
            {/* ────────────────────────────────────────────────────────── */}
            {/* LEFT PANEL: Mandate, Bottleneck & Markit Workflow (6 cols) */}
            {/* ────────────────────────────────────────────────────────── */}
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                {/* Persona Header */}
                <div className="flex items-center gap-2">
                  <span className="rounded-md border border-sky-400/40 bg-sky-500/15 px-2.5 py-1 font-mono text-xs font-bold text-sky-300">
                    {currentPersona.badge}
                  </span>
                </div>

                <h3 className="font-display mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                  {currentPersona.role}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-300">
                  {currentPersona.subtitle}
                </p>

                {/* The Bottleneck (The Old Way) */}
                <div className="mt-5 rounded-xl border border-rose-500/30 bg-rose-950/20 p-4">
                  <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-300">
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="15" y1="9" x2="9" y2="15" />
                      <line x1="9" y1="9" x2="15" y2="15" />
                    </svg>
                    <span>The Legacy Bottleneck</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-zinc-300">
                    {currentPersona.bottleneck}
                  </p>
                </div>

                {/* The Markit Workflow */}
                <div className="mt-6 space-y-3">
                  <div className="text-xs font-bold uppercase tracking-wider text-sky-300">
                    The Markit Automated Protocol
                  </div>

                  {currentPersona.workflowSteps.map((step) => (
                    <div
                      key={step.num}
                      className="flex items-start gap-3 rounded-xl border border-sky-400/20 bg-[#061230] p-3.5 transition hover:border-sky-400/40"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-sky-500/20 font-mono text-xs font-extrabold text-sky-300">
                        {step.num}
                      </span>
                      <div>
                        <h4 className="text-xs font-bold text-white tracking-tight">
                          {step.title}
                        </h4>
                        <p className="mt-0.5 text-xs text-zinc-400 leading-relaxed">
                          {step.desc}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Persona ROI Metrics Chips */}
              <div className="mt-6 grid grid-cols-3 gap-2 border-t border-sky-400/30 pt-5 text-center">
                {currentPersona.metrics.map((m) => (
                  <div
                    key={m.label}
                    className="rounded-xl border border-sky-400/20 bg-[#061230] p-2.5"
                  >
                    <span className="font-mono text-lg font-black text-white sm:text-xl">
                      {m.val}
                    </span>
                    <span className="mt-0.5 block text-[10px] font-medium text-zinc-400 leading-tight">
                      {m.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* ────────────────────────────────────────────────────────── */}
            {/* RIGHT PANEL: Live Interactive Micro-Widget (6 cols)      */}
            {/* ────────────────────────────────────────────────────────── */}
            <div className="flex flex-col justify-between rounded-2xl border border-sky-400/40 bg-[#08183d]/90 p-5 sm:p-6 shadow-xl shadow-sky-950/40 backdrop-blur-md lg:col-span-6">
              {/* Top Sandbox Status Header */}
              <div className="flex items-center justify-between border-b border-sky-400/30 pb-3.5">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-sky-300">
                    Live Deal Simulation Engine
                  </span>
                </div>
                <span className="rounded bg-sky-950/80 px-2 py-0.5 font-mono text-[11px] font-bold text-sky-200 border border-sky-400/30">
                  {currentPersona.shortName} View
                </span>
              </div>

              {/* ═══ WIDGET 1: ACQUISITIONS (Cap Rate & Air Rights Arbitrage) ═══ */}
              {activePersona === "acquisitions" && (
                <div className="my-auto space-y-4 py-4">
                  <div className="rounded-xl border border-sky-400/25 bg-[#061230] p-4">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-zinc-400">Target Asset Basis</span>
                      <span className="font-mono font-bold text-white text-sm">$48,500,000</span>
                    </div>
                    <div className="mt-2 flex justify-between items-center text-xs">
                      <span className="text-zinc-400">Current As-Is NOI</span>
                      <span className="font-mono font-bold text-white text-sm">$2,425,000 (5.00% Cap)</span>
                    </div>
                  </div>

                  {/* Air Rights Arbitrage Toggle */}
                  <div className="rounded-xl border border-sky-400/30 bg-[#07163a] p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-xs font-bold text-white">
                          Convey Air Rights Surplus (+68,400 sq ft)
                        </span>
                        <p className="text-[11px] text-zinc-400">
                          Transfer to adjacent development site @ $350/sq ft
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAcqAirRightsToggle(!acqAirRightsToggle)}
                        className={`relative h-6 w-11 rounded-full transition-colors ${
                          acqAirRightsToggle ? "bg-sky-400" : "bg-zinc-700"
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-zinc-950 transition-transform ${
                            acqAirRightsToggle ? "translate-x-6" : "translate-x-1"
                          }`}
                        />
                      </button>
                    </div>

                    {acqAirRightsToggle ? (
                      <div className="mt-3 grid grid-cols-2 gap-2 border-t border-sky-400/20 pt-3 text-xs">
                        <div>
                          <span className="text-zinc-400 block text-[10px] uppercase">Cash Inflow</span>
                          <span className="font-mono font-bold text-emerald-300 text-sm">+$23,940,000</span>
                        </div>
                        <div>
                          <span className="text-zinc-400 block text-[10px] uppercase">Effective Basis</span>
                          <span className="font-mono font-bold text-white text-sm">$24,560,000</span>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-2 text-xs text-zinc-400 italic">
                        Air rights unutilized. Full $48.5M basis maintained.
                      </div>
                    )}
                  </div>

                  {/* Pro-Forma Returns Output */}
                  <div className="rounded-xl border border-emerald-400/40 bg-emerald-950/20 p-4">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-bold text-emerald-200">Adjusted Stabilized Yield:</span>
                      <span className="font-mono text-xl font-extrabold text-emerald-300">
                        {acqAirRightsToggle ? "9.87% Yield" : "5.00% Yield"}
                      </span>
                    </div>
                    <div className="mt-1 flex justify-between items-center text-[11px] text-zinc-300">
                      <span>Levered Net IRR Multiple:</span>
                      <span className="font-mono font-bold text-white">
                        {acqAirRightsToggle ? "2.65x (+24.4% IRR)" : "1.42x (+11.8% IRR)"}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* ═══ WIDGET 2: DEVELOPERS (Blockface Assemblage Multiplier) ═══ */}
              {activePersona === "developers" && (
                <div className="my-auto space-y-4 py-4">
                  <div className="text-xs text-zinc-300">
                    Select adjacent parcels on the blockface to trigger a contiguous Zoning Lot Merger (ZLM):
                  </div>

                  {/* 3 Interactive Lot Blocks */}
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 0, lot: "Lot 12", ft: "50 ft", z: "Base 6.0 FAR" },
                      { id: 1, lot: "Lot 14", ft: "50 ft", z: "Base 6.0 FAR" },
                      { id: 2, lot: "Lot 16", ft: "50 ft", z: "Corner 6.0 FAR" },
                    ].map((item) => {
                      const isSelected = assembledLots[item.id];
                      return (
                        <button
                          key={item.lot}
                          type="button"
                          onClick={() => toggleLot(item.id)}
                          className={`rounded-xl border p-3 text-left transition ${
                            isSelected
                              ? "border-sky-400 bg-[#0d2757] text-white shadow-md ring-1 ring-sky-400/50"
                              : "border-sky-400/20 bg-[#061230] text-zinc-400 hover:border-sky-400/40"
                          }`}
                        >
                          <div className="flex justify-between items-center">
                            <span className="font-mono text-xs font-bold">{item.lot}</span>
                            <span
                              className={`h-2 w-2 rounded-full ${
                                isSelected ? "bg-emerald-400" : "bg-zinc-600"
                              }`}
                            />
                          </div>
                          <div className="mt-1 font-mono text-sm font-extrabold text-white">
                            {item.ft}
                          </div>
                          <div className="text-[10px] text-sky-300">{item.z}</div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Assembled Results Card */}
                  <div className="rounded-xl border border-sky-400/40 bg-[#07163a] p-4 space-y-2.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-zinc-300">Combined Frontage:</span>
                      <span className="font-mono font-extrabold text-white text-sm">
                        {combinedFrontage} ft Continuous
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-zinc-300">Zoning Height Bonus:</span>
                      <span className="font-mono font-bold text-sky-300">
                        {activeLotCount === 3 ? "Tower-on-a-Base Cleared (10.0 FAR)" : activeLotCount === 2 ? "Wide Street Envelope (8.0 FAR)" : "Narrow Lot Restriction (6.0 FAR)"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center text-xs border-t border-sky-400/20 pt-2">
                      <span className="font-bold text-emerald-200">Assembled Capacity:</span>
                      <span className="font-mono font-black text-emerald-300 text-base">
                        {new Intl.NumberFormat("en-US").format(assembledCapacity)} sq ft
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* ═══ WIDGET 3: ZONING COUNSEL (Zoning Resolution & MIH Checklist) ═══ */}
              {activePersona === "zoning" && (
                <div className="my-auto space-y-3.5 py-4">
                  <div className="text-xs text-zinc-300">
                    Programmatic clearance across NYC Zoning Resolution bulk sections:
                  </div>

                  {/* 3 Clickable Resolution Clauses */}
                  <div className="space-y-2 text-xs">
                    {[
                      {
                        id: "envelope",
                        code: "ZR § 81-64",
                        title: "Special Midtown Grand Central TDR Transfer",
                        status: "1:1 Ratio Cleared",
                        desc: "Site qualifies as a receiving parcel under Grand Central sub-district guidelines without discretionary CPC authorization.",
                      },
                      {
                        id: "mih",
                        code: "ZR § 23-154",
                        title: "Inclusionary Housing Density Bonus",
                        status: "+20% FAR Approved",
                        desc: "Option 1 designated: 25% affordable housing at 60% Area Median Income (AMI) yields maximum residential floor area.",
                      },
                      {
                        id: "setbacks",
                        code: "ZR § 33-43",
                        title: "Maximum Height of Front Wall & Setbacks",
                        status: "Compliant Envelope",
                        desc: "15 ft setback on narrow street and 10 ft setback on wide street satisfies sky exposure plane without variance.",
                      },
                    ].map((rule) => {
                      const isSelected = selectedZoningRule === rule.id;
                      return (
                        <div
                          key={rule.id}
                          onClick={() => setSelectedZoningRule(rule.id)}
                          className={`cursor-pointer rounded-xl border p-3 transition ${
                            isSelected
                              ? "border-sky-400 bg-[#0d2757] shadow-md ring-1 ring-sky-400/50"
                              : "border-sky-400/20 bg-[#061230] hover:border-sky-400/40"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-mono font-bold text-sky-300 text-[11px]">
                              {rule.code}
                            </span>
                            <span className="rounded bg-emerald-400/20 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300 border border-emerald-400/30">
                              {rule.status}
                            </span>
                          </div>
                          <div className="mt-1 font-bold text-white text-xs">{rule.title}</div>
                          {isSelected && (
                            <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-300">
                              {rule.desc}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* ═══ WIDGET 4: LENDERS & DEBT (Pre-Closing Municipal Risk Radar) ═══ */}
              {activePersona === "lenders" && (
                <div className="my-auto space-y-3.5 py-4">
                  <div className="text-xs text-zinc-300">
                    Automated multi-agency collateral audit for credit committee signoff:
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex items-center justify-between rounded-xl border border-sky-400/20 bg-[#061230] p-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-5 w-5 items-center justify-center rounded-md bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">
                          ✓
                        </span>
                        <div>
                          <span className="font-bold text-white block">DOB NOW Stop-Work Orders</span>
                          <span className="text-[10px] text-zinc-400">Zero active safety stop-work orders</span>
                        </div>
                      </div>
                      <span className="rounded bg-emerald-400/20 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                        0 Active
                      </span>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-sky-400/20 bg-[#061230] p-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-5 w-5 items-center justify-center rounded-md bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">
                          ✓
                        </span>
                        <div>
                          <span className="font-bold text-white block">ACRIS Senior Mortgage Position</span>
                          <span className="text-[10px] text-zinc-400">First lien recording verified free & clear</span>
                        </div>
                      </div>
                      <span className="rounded bg-sky-400/20 px-2 py-0.5 font-mono text-[10px] font-bold text-sky-200">
                        Senior Cleared
                      </span>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-sky-400/20 bg-[#061230] p-3">
                      <div className="flex items-center gap-2.5">
                        <span className="flex h-5 w-5 items-center justify-center rounded-md bg-emerald-500/20 text-emerald-300 font-bold text-[10px]">
                          ✓
                        </span>
                        <div>
                          <span className="font-bold text-white block">FEMA 100-Year Flood Hazard</span>
                          <span className="text-[10px] text-zinc-400">Zone X (Minimal flood insurance mandatory)</span>
                        </div>
                      </div>
                      <span className="rounded bg-emerald-400/20 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                        Zone X Minimal
                      </span>
                    </div>
                  </div>

                  {/* Credit Committee Rating */}
                  <div className="rounded-xl border border-emerald-400/40 bg-emerald-950/20 p-3 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 block">
                        Credit Risk Score
                      </span>
                      <span className="font-mono text-base font-extrabold text-white">
                        AAA Institutional Collateral
                      </span>
                    </div>
                    <span className="rounded-md border border-emerald-400/50 bg-emerald-500/20 px-2.5 py-1 font-mono text-xs font-bold text-emerald-300">
                      Approved for Debt
                    </span>
                  </div>
                </div>
              )}

              {/* Bottom Micro-Widget CTA */}
              <div className="border-t border-sky-400/30 pt-3 flex items-center justify-between text-xs text-zinc-300">
                <span className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
                  Audit-grade municipal methodology
                </span>
                <a
                  href="#property-dossier"
                  className="font-bold text-sky-300 hover:text-white transition flex items-center gap-1"
                >
                  <span>Test in Live Dossier</span>
                  <span>→</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
