import { useState, useEffect } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import {
  getAnalyticsSummary,
  getWorkflowPresets,
  getPipelineDeals,
} from "../../services/mockDataService";

export default function OverviewPulse({ onSelectBorough, onApplyPreset }) {
  const [analytics, setAnalytics] = useState(null);
  const [presets] = useState(() => getWorkflowPresets());
  const [pipelineDeals] = useState(() => getPipelineDeals());
  const navigate = useNavigate();
  const context = useOutletContext() || {};

  const handleBoroughChoice = onSelectBorough || context.setSelectedBorough;
  const handlePresetChoice = onApplyPreset || context.setActiveFilters;

  useEffect(() => {
    let isActive = true;
    getAnalyticsSummary().then((data) => {
      if (isActive) {
        setAnalytics(data);
      }
    });
    return () => {
      isActive = false;
    };
  }, []);

  const formatCurrency = (val) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(val || 0);

  const formatNumber = (val) => new Intl.NumberFormat("en-US").format(val || 0);

  const handlePresetClick = (preset) => {
    if (handlePresetChoice) {
      handlePresetChoice(preset.filters);
    }
    navigate("/dashboard/explorer");
  };

  const handleBoroughCardClick = (boroughCode) => {
    if (handleBoroughChoice) {
      handleBoroughChoice(boroughCode);
    }
    navigate("/dashboard/explorer");
  };

  return (
    <div className="space-y-8 text-white">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-[2rem] border border-sky-400/30 bg-gradient-to-r from-[#0a183b] via-[#07132e] to-[#050e24] p-6 sm:p-8 shadow-2xl shadow-sky-950/60">
        <div className="relative z-10 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-sky-400/40 bg-sky-500/15 px-3 py-1 font-mono text-xs font-bold text-sky-300">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              NYC MUNICIPAL INTELLIGENCE ENGINE
            </div>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">
              Market Pulse & Telemetry
            </h1>
            <p className="mt-1 text-sm text-zinc-300 sm:text-base max-w-2xl">
              Real-time MapPLUTO 24v1 catalog, zoning development capacity, and municipal property roll across all five boroughs.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => navigate("/dashboard/explorer")}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 px-4 py-2.5 text-xs font-extrabold text-zinc-950 shadow-md shadow-sky-500/25 transition hover:from-sky-300 hover:to-blue-400"
            >
              <span>Explore 857k Lots</span>
              <span>→</span>
            </button>
            <button
              type="button"
              onClick={() => navigate("/dashboard/assemblage")}
              className="inline-flex items-center gap-2 rounded-xl border border-sky-400/30 bg-[#061230] px-4 py-2.5 text-xs font-bold text-sky-200 transition hover:border-sky-400 hover:bg-[#08183e]"
            >
              <span>Air Rights Studio</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Macro Telemetry Cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-sky-400/25 bg-[#07132e]/90 p-5 shadow-lg shadow-sky-950/40 backdrop-blur-md">
          <span className="font-mono text-[10px] font-bold tracking-wider text-sky-400 uppercase">
            Total NYC Tax Lots
          </span>
          <div className="mt-2 font-mono text-3xl font-black text-white">
            {formatNumber(analytics?.total_citywide_properties || 857240)}
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-emerald-400 font-mono">
            <span>●</span>
            <span>100% Five-Borough Coverage</span>
          </div>
        </div>

        <div className="rounded-2xl border border-sky-400/25 bg-[#07132e]/90 p-5 shadow-lg shadow-sky-950/40 backdrop-blur-md">
          <span className="font-mono text-[10px] font-bold tracking-wider text-sky-400 uppercase">
            Certified Assessed Roll
          </span>
          <div className="mt-2 font-mono text-3xl font-black text-emerald-400">
            {formatCurrency(analytics?.total_citywide_assessed_value || 418500000000)}
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-zinc-400 font-mono">
            <span>DOF Certified Assessment</span>
          </div>
        </div>

        <div className="rounded-2xl border border-sky-400/25 bg-[#07132e]/90 p-5 shadow-lg shadow-sky-950/40 backdrop-blur-md">
          <span className="font-mono text-[10px] font-bold tracking-wider text-sky-400 uppercase">
            Gross Building Footprint
          </span>
          <div className="mt-2 font-mono text-3xl font-black text-white">
            {formatNumber(analytics?.total_citywide_building_area || 5820000000)}{" "}
            <span className="text-sm font-normal text-zinc-400">sqft</span>
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-purple-400 font-mono">
            <span>DCP MapPLUTO Ingestion</span>
          </div>
        </div>

        <div className="rounded-2xl border border-sky-400/25 bg-[#07132e]/90 p-5 shadow-lg shadow-sky-950/40 backdrop-blur-md">
          <span className="font-mono text-[10px] font-bold tracking-wider text-sky-400 uppercase">
            Underbuilt Opportunities
          </span>
          <div className="mt-2 font-mono text-3xl font-black text-sky-300">
            {formatNumber(analytics?.underbuilt_properties_count || 38420)}
          </div>
          <div className="mt-1 flex items-center gap-1.5 text-xs text-sky-400 font-mono">
            <span>FAR Utilization &lt; 50%</span>
          </div>
        </div>
      </section>

      {/* 5-Borough Comparative Grid */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-white">
              Five Borough Comparative Performance
            </h2>
            <p className="text-xs text-zinc-400">
              Click any borough card to filter the interactive Parcel Explorer.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {analytics?.borough_breakdown.map((b) => (
            <button
              key={b.borough_code}
              type="button"
              onClick={() => handleBoroughCardClick(b.borough_code)}
              className="group flex flex-col justify-between rounded-2xl border border-sky-400/20 bg-[#061230] p-4 text-left transition hover:border-sky-400/60 hover:bg-[#08183e] hover:shadow-lg hover:shadow-sky-950/50"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-sky-400">
                    {b.borough_code}
                  </span>
                  <span className="font-mono text-[10px] text-zinc-400">
                    {formatNumber(b.total_properties)} Lots
                  </span>
                </div>
                <h3 className="mt-1 text-base font-bold text-white group-hover:text-sky-300">
                  {b.borough_name}
                </h3>
              </div>

              <div className="mt-4 space-y-1.5 border-t border-sky-400/10 pt-3 text-xs font-mono">
                <div className="flex justify-between">
                  <span className="text-zinc-400">Assessed Roll:</span>
                  <span className="font-bold text-emerald-400">
                    ${(b.total_assessed_value / 1000000000).toFixed(1)}B
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Avg Built FAR:</span>
                  <span className="font-bold text-sky-300">{b.avg_built_far}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Avg Assessed $/sqft:</span>
                  <span className="font-bold text-white">${b.avg_assessed_psf}</span>
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between text-[11px] text-sky-400 font-bold">
                <span>Inspect Borough</span>
                <span className="transition-transform group-hover:translate-x-1">→</span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 1-Click Workflow Launcher Presets */}
      <section>
        <div className="mb-4">
          <h2 className="text-xl font-bold tracking-tight text-white">
            1-Click Deal Sourcing Presets
          </h2>
          <p className="text-xs text-zinc-400">
            Launch pre-configured institutional queries to find high-yield development and conversion opportunities.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {presets.map((preset) => (
            <div
              key={preset.id}
              className="flex flex-col justify-between rounded-2xl border border-sky-400/25 bg-[#07132e] p-5 shadow-md shadow-sky-950/40"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                      preset.badgeColor === "sky"
                        ? "bg-sky-500/20 text-sky-300"
                        : preset.badgeColor === "emerald"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : preset.badgeColor === "purple"
                            ? "bg-purple-500/20 text-purple-300"
                            : "bg-amber-500/20 text-amber-300"
                    }`}
                  >
                    {preset.badge}
                  </span>
                  <span className="font-mono text-xs text-zinc-400">
                    {preset.matchCount}+ Lots
                  </span>
                </div>

                <h3 className="mt-3 text-base font-bold text-white">{preset.title}</h3>
                <p className="mt-1.5 text-xs text-zinc-300 leading-relaxed">
                  {preset.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handlePresetClick(preset)}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 py-2.5 text-xs font-extrabold text-zinc-950 transition hover:from-sky-300 hover:to-blue-400 shadow-sm"
              >
                <span>Launch Query</span>
                <span>→</span>
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Active Pipeline Preview */}
      <section className="rounded-2xl border border-sky-400/25 bg-[#07132e] p-6 shadow-md shadow-sky-950/40">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-white">
              Underwriting Deal Pipeline Preview
            </h2>
            <p className="text-xs text-zinc-400">
              {pipelineDeals.length} active opportunities monitored in your pipeline.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate("/dashboard/pipeline")}
            className="rounded-xl border border-sky-400/30 bg-[#061230] px-3.5 py-2 text-xs font-bold text-sky-200 transition hover:border-sky-400 hover:bg-[#08183e]"
          >
            Manage Pipeline →
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {pipelineDeals.slice(0, 4).map((deal) => (
            <div
              key={deal.bbl}
              className="rounded-xl border border-sky-400/15 bg-[#050e24] p-3.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold text-sky-400">
                  BBL {deal.bbl}
                </span>
                <span className="rounded bg-sky-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-sky-300 uppercase">
                  {deal.stage.replace("_", " ")}
                </span>
              </div>
              <h4 className="mt-1.5 truncate text-xs font-bold text-white">{deal.address}</h4>
              <p className="mt-1 text-[11px] text-zinc-400 line-clamp-2">{deal.thesis}</p>
              <div className="mt-2 flex items-center justify-between border-t border-sky-400/10 pt-2 font-mono text-[10px]">
                <span className="text-zinc-500">Target Entry:</span>
                <span className="font-bold text-emerald-400">
                  ${(deal.targetPrice / 1000000).toFixed(1)}M
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
