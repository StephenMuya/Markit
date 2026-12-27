import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getAssemblageBlock,
  calculateAssemblage,
  savePipelineDeal,
} from "../../services/mockDataService";

export default function AssemblageStudio() {
  const blockData = getAssemblageBlock();
  const [selectedBbls, setSelectedBbls] = useState(
    blockData.parcels.filter((p) => p.selected).map((p) => p.bbl)
  );
  const [saveSuccess, setSaveSuccess] = useState(false);
  const navigate = useNavigate();

  const handleToggleParcel = (bbl) => {
    setSelectedBbls((prev) =>
      prev.includes(bbl) ? prev.filter((id) => id !== bbl) : [...prev, bbl]
    );
  };

  const metrics = calculateAssemblage(selectedBbls, blockData);

  const formatCurrency = (val) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(val || 0);

  const formatNumber = (val) => new Intl.NumberFormat("en-US").format(val || 0);

  const handleSaveToPipeline = () => {
    savePipelineDeal({
      bbl: `ASSEMBLAGE-${blockData.block}`,
      address: `${blockData.name} (${metrics.selectedCount} Combined Lots)`,
      borough: blockData.borough,
      stage: "underwriting",
      targetPrice: metrics.totalLotArea * 5000,
      projectedGfa: metrics.maxAllowableGfa,
      thesis: `Simulated air rights assemblage across Block ${blockData.block}. Surplus air rights: ${formatNumber(metrics.netSurplusAirRights)} sqft.`,
      analystNotes: `Zoning assemblage calculation verified: ${metrics.selectedCount} tax lots merged. Blended FAR ceiling: ${metrics.blendedMaxFar}.`,
    });
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
      navigate("/dashboard/pipeline");
    }, 1500);
  };

  return (
    <div className="space-y-6 text-white">
      {/* Title & Introduction */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-purple-500/30 bg-purple-500/10 px-3 py-0.5 font-mono text-xs font-bold text-purple-300">
            <span>TDR & MERGER SIMULATOR</span>
          </div>
          <h1 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">
            Air Rights & Assemblage Studio
          </h1>
          <p className="text-xs text-zinc-300">
            Model zoning lot mergers, calculate transferable development rights (TDR), and simulate multi-parcel vertical expansion.
          </p>
        </div>

        <button
          type="button"
          disabled={selectedBbls.length < 2}
          onClick={handleSaveToPipeline}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-500 to-sky-400 px-4 py-2.5 text-xs font-extrabold text-zinc-950 shadow-md shadow-purple-500/20 transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 self-start sm:self-auto"
        >
          <span>{saveSuccess ? "✓ Saved to Pipeline!" : "Save Assemblage Deal →"}</span>
        </button>
      </div>

      {/* Block Information Bar */}
      <div className="rounded-2xl border border-sky-400/25 bg-[#07132e] p-5 shadow-lg shadow-sky-950/40">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="font-mono text-[10px] font-bold text-sky-400 uppercase tracking-wider">
              Active Simulation Target
            </span>
            <h3 className="text-lg font-bold text-white">{blockData.name}</h3>
            <p className="font-mono text-xs text-zinc-400">
              Tax Block {blockData.block} • Borough: {blockData.borough} • Primary Zoning: C5-3 (Midtown MiD)
            </p>
          </div>

          <div className="rounded-xl border border-sky-400/20 bg-[#050e24] px-4 py-2 text-right font-mono text-xs">
            <span className="text-zinc-400">Merged Lots: </span>
            <span className="font-bold text-sky-300">
              {metrics.selectedCount} of {blockData.parcels.length} Lots
            </span>
          </div>
        </div>
      </div>

      {/* Dynamic Calculation Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-sky-400/25 bg-[#07132e] p-4 shadow-md shadow-sky-950/40">
          <span className="font-mono text-[10px] font-bold text-sky-400 uppercase">
            Combined Lot Footprint
          </span>
          <div className="mt-1 font-mono text-2xl font-black text-white">
            {formatNumber(metrics.totalLotArea)} <span className="text-sm font-normal text-zinc-400">sqft</span>
          </div>
          <p className="mt-0.5 text-[11px] text-zinc-400">Total contiguous land area</p>
        </div>

        <div className="rounded-2xl border border-sky-400/25 bg-[#07132e] p-4 shadow-md shadow-sky-950/40">
          <span className="font-mono text-[10px] font-bold text-sky-400 uppercase">
            Max Allowable GFA
          </span>
          <div className="mt-1 font-mono text-2xl font-black text-purple-300">
            {formatNumber(metrics.maxAllowableGfa)} <span className="text-sm font-normal text-zinc-400">sqft</span>
          </div>
          <p className="mt-0.5 text-[11px] text-zinc-400">Blended FAR ceiling: {metrics.blendedMaxFar}</p>
        </div>

        <div className="rounded-2xl border border-sky-400/25 bg-[#07132e] p-4 shadow-md shadow-sky-950/40">
          <span className="font-mono text-[10px] font-bold text-sky-400 uppercase">
            Current Built Footprint
          </span>
          <div className="mt-1 font-mono text-2xl font-black text-white">
            {formatNumber(metrics.totalBldgArea)} <span className="text-sm font-normal text-zinc-400">sqft</span>
          </div>
          <p className="mt-0.5 text-[11px] text-zinc-400">Blended built FAR: {metrics.blendedBuiltFar}</p>
        </div>

        <div className="rounded-2xl border border-emerald-500/30 bg-[#07132e] p-4 shadow-md shadow-sky-950/40">
          <span className="font-mono text-[10px] font-bold text-emerald-400 uppercase">
            Net Surplus Air Rights (TDR)
          </span>
          <div className="mt-1 font-mono text-2xl font-black text-emerald-400">
            {formatNumber(metrics.netSurplusAirRights)} <span className="text-sm font-normal text-zinc-400">sqft</span>
          </div>
          <p className="mt-0.5 text-[11px] text-zinc-400">Transferable vertical headroom</p>
        </div>
      </div>

      {/* Two-Column Workspace: Interactive Parcels List vs Footprint Diagram */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Parcels Selection Table */}
        <div className="lg:col-span-7 rounded-2xl border border-sky-400/25 bg-[#07132e] p-5 shadow-xl shadow-sky-950/40">
          <div className="flex items-center justify-between border-b border-sky-400/15 pb-3">
            <h3 className="font-mono text-xs font-bold text-sky-400 uppercase">
              Parcels on Tax Block {blockData.block}
            </h3>
            <span className="text-xs text-zinc-400">Check boxes to simulate merger</span>
          </div>

          <div className="mt-4 space-y-3">
            {blockData.parcels.map((parcel) => {
              const isSelected = selectedBbls.includes(parcel.bbl);

              return (
                <div
                  key={parcel.bbl}
                  onClick={() => handleToggleParcel(parcel.bbl)}
                  className={`flex items-center justify-between rounded-xl border p-4 cursor-pointer transition ${
                    isSelected
                      ? "border-sky-400/60 bg-[#0a1e48] shadow-md shadow-sky-950/60"
                      : "border-sky-400/15 bg-[#050e24] hover:border-sky-400/30"
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggleParcel(parcel.bbl)}
                      className="h-4 w-4 rounded border-sky-400/40 bg-[#050e24] accent-sky-400"
                    />
                    <div>
                      <div className="flex items-center gap-2 font-mono text-xs">
                        <span className="font-bold text-white">Lot {parcel.lot}</span>
                        <span className="text-sky-400">• BBL {parcel.bbl}</span>
                      </div>
                      <h4 className="mt-0.5 text-xs font-semibold text-zinc-200">
                        {parcel.address}
                      </h4>
                    </div>
                  </div>

                  <div className="text-right font-mono text-xs">
                    <div className="text-zinc-300">
                      Lot Area: <span className="font-bold text-white">{formatNumber(parcel.lotarea)}</span> sqft
                    </div>
                    <div className="text-[11px] text-emerald-400">
                      Surplus: +{formatNumber(parcel.surplusAirRights)} sqft
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Visual Assemblage Schematic & Financial Profile */}
        <div className="lg:col-span-5 space-y-6">
          {/* Visual Block Diagram */}
          <div className="rounded-2xl border border-sky-400/25 bg-[#07132e] p-5 shadow-xl shadow-sky-950/40">
            <h3 className="font-mono text-xs font-bold text-sky-400 uppercase">
              Block Footprint Schematic
            </h3>
            <p className="text-xs text-zinc-400 mt-1">
              Relative zoning parcel boundaries on East 48th Street.
            </p>

            <div className="mt-4 flex h-48 w-full items-stretch gap-2 rounded-xl border border-sky-400/20 bg-[#040816] p-3">
              {blockData.parcels.map((p) => {
                const isSelected = selectedBbls.includes(p.bbl);
                return (
                  <div
                    key={p.bbl}
                    onClick={() => handleToggleParcel(p.bbl)}
                    style={{ flex: p.lotarea }}
                    className={`flex flex-col justify-between rounded-lg p-2.5 text-center cursor-pointer transition-all duration-300 ${
                      isSelected
                        ? "border-2 border-sky-400 bg-sky-500/20 text-white shadow-lg shadow-sky-500/20"
                        : "border border-dashed border-sky-400/20 bg-[#07132e]/40 text-zinc-500 hover:border-sky-400/40"
                    }`}
                  >
                    <span className="font-mono text-[10px] font-bold">Lot {p.lot}</span>
                    <span className="font-mono text-xs font-black">
                      {isSelected ? "MERGED" : "OFF"}
                    </span>
                    <span className="font-mono text-[10px]">{formatNumber(p.lotarea)} sqft</span>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 border-t border-sky-400/15 pt-3 text-xs text-zinc-300 space-y-1">
              <div className="flex justify-between font-mono">
                <span className="text-zinc-400">Estimated Assemblage Value:</span>
                <span className="font-bold text-emerald-400">
                  {formatCurrency(metrics.netSurplusAirRights * 280)}
                </span>
              </div>
              <div className="text-[10px] text-zinc-400">
                Assuming market TDR clearing price of $280/buildable square foot in Special Midtown District.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
