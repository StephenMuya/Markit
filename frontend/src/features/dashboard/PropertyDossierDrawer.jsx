import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { boroughs } from "../../data/siteContent";
import { savePipelineDeal } from "../../services/mockDataService";

export default function PropertyDossierDrawer({ property, onClose, onDealSaved }) {
  const [activeTab, setActiveTab] = useState("zoning");
  const [copiedBbl, setCopiedBbl] = useState(false);
  const [pipelineSuccess, setPipelineSuccess] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  if (!property) return null;

  const handleCopyBbl = () => {
    navigator.clipboard.writeText(property.bbl);
    setCopiedBbl(true);
    setTimeout(() => setCopiedBbl(false), 2000);
  };

  const handleSaveToPipeline = () => {
    savePipelineDeal({
      bbl: property.bbl,
      address: property.address,
      borough: property.borough,
      stage: "lead",
      targetPrice: Math.round(property.assesstot * 1.3),
      projectedGfa: Math.round(property.lotarea * (property.commfar || property.residfar || 10)),
      thesis: `Identified via MapPLUTO Explorer. Built FAR ${property.builtfar} with potential zoning expansion.`,
      analystNotes: `Initial review of ${property.address}. Assessed at $${(property.assesstot / 1000000).toFixed(1)}M.`,
    });
    setPipelineSuccess(true);
    onDealSaved?.();
    setTimeout(() => setPipelineSuccess(false), 3000);
  };

  const handleSimulateAssemblage = () => {
    onClose();
    navigate("/dashboard/assemblage");
  };

  const formatCurrency = (val) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(val || 0);

  const formatNumber = (val) => new Intl.NumberFormat("en-US").format(val || 0);

  // Zoning & FAR metrics
  const maxAllowableFar = Math.max(
    property.commfar || 0,
    property.residfar || 0,
    property.facilfar || 0,
    property.builtfar || 0
  );
  const farUtilPercent = maxAllowableFar > 0
    ? Math.min(100, Math.round((property.builtfar / maxAllowableFar) * 100))
    : 100;
  const allowableGfa = Math.round(property.lotarea * maxAllowableFar);
  const excessAirRights = Math.max(0, allowableGfa - property.bldgarea);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Slide-over Container */}
      <div className="relative z-10 flex h-full w-full max-w-2xl flex-col border-l border-sky-400/30 bg-[#07132e] text-white shadow-2xl shadow-sky-950/80">
        {/* Header */}
        <div className="border-b border-sky-400/20 bg-gradient-to-r from-[#0a183b] to-[#07132e] p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-xs font-bold text-sky-400">
                  BBL {property.bbl}
                </span>
                <button
                  type="button"
                  onClick={handleCopyBbl}
                  className="rounded border border-sky-400/30 bg-sky-400/10 px-2 py-0.5 font-mono text-[10px] text-sky-300 transition hover:bg-sky-400/20"
                >
                  {copiedBbl ? "✓ Copied" : "Copy BBL"}
                </button>
                <span className="rounded bg-[#0b214d] px-2 py-0.5 text-[11px] font-bold text-zinc-300">
                  {boroughs.find((b) => b.code === property.borough)?.name || property.borough}
                </span>
                <span className="rounded bg-sky-500/20 px-2 py-0.5 text-[11px] font-bold text-sky-300">
                  Class {property.bldgclass || "O1"}
                </span>
              </div>

              <h2 className="mt-2 text-2xl font-black tracking-tight text-white">
                {property.address}
              </h2>
              <p className="mt-0.5 text-xs text-zinc-400">
                New York, NY {property.zipcode} • Built {property.yearbuilt || "N/A"} •{" "}
                {property.numfloors || 1} Stories
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-sky-400/30 bg-[#061230] text-zinc-400 transition hover:border-sky-400 hover:text-white"
            >
              ✕
            </button>
          </div>

          {/* Quick Action Bar */}
          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleSaveToPipeline}
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 px-3.5 py-2 text-xs font-extrabold text-zinc-950 shadow-sm transition hover:from-sky-300 hover:to-blue-400"
            >
              <span>+</span>
              <span>{pipelineSuccess ? "✓ Added to Pipeline" : "Save to Pipeline"}</span>
            </button>

            <button
              type="button"
              onClick={handleSimulateAssemblage}
              className="inline-flex items-center gap-1.5 rounded-xl border border-sky-400/40 bg-[#061230] px-3.5 py-2 text-xs font-bold text-sky-200 transition hover:border-sky-400 hover:bg-[#091b3e]"
            >
              <span>⧉</span>
              <span>Simulate Assemblage</span>
            </button>
          </div>

          {/* Tab Navigation */}
          <div className="mt-6 flex border-b border-sky-400/15 text-xs font-semibold">
            {[
              { id: "zoning", label: "Zoning & Air Rights" },
              { id: "dimensions", label: "Building Specs" },
              { id: "valuation", label: "DOF Valuation" },
              { id: "ownership", label: "ACRIS Records" },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`border-b-2 px-3.5 py-2 transition ${
                  activeTab === tab.id
                    ? "border-sky-400 font-bold text-sky-400"
                    : "border-transparent text-zinc-400 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Contents */}
        <div className="flex-1 overflow-y-auto p-6">
          {/* TAB 1: ZONING & AIR RIGHTS */}
          {activeTab === "zoning" && (
            <div className="space-y-6">
              {/* Air Rights Surplus Gauge */}
              <div className="rounded-2xl border border-sky-400/30 bg-[#0a183b]/60 p-4 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold tracking-wider text-sky-300 uppercase">
                    Zoning FAR Envelope Utilization
                  </span>
                  <span className="font-mono text-xs font-bold text-sky-400">
                    {farUtilPercent}% Utilized
                  </span>
                </div>

                <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-[#050b1a] p-0.5 ring-1 ring-sky-400/25">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      farUtilPercent < 60
                        ? "bg-gradient-to-r from-emerald-400 to-sky-400"
                        : farUtilPercent < 90
                          ? "bg-gradient-to-r from-sky-400 to-blue-500"
                          : "bg-gradient-to-r from-amber-400 to-rose-500"
                    }`}
                    style={{ width: `${farUtilPercent}%` }}
                  />
                </div>

                <div className="mt-3 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-zinc-400">Built FAR: </span>
                    <span className="font-mono font-bold text-white">{property.builtfar || "0.00"}</span>
                  </div>
                  <div>
                    <span className="text-zinc-400">Allowable Ceiling: </span>
                    <span className="font-mono font-bold text-sky-300">{maxAllowableFar.toFixed(2)}</span>
                  </div>
                </div>

                <div className="mt-4 border-t border-sky-400/15 pt-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-300">Unused Transferable Air Rights:</span>
                    <span className="font-mono font-black text-emerald-400">
                      {formatNumber(excessAirRights)} sqft
                    </span>
                  </div>
                </div>
              </div>

              {/* Zoning District Details */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-sky-400/20 bg-[#061230] p-3.5">
                  <span className="font-mono text-[10px] text-zinc-400 uppercase">Primary Zoning</span>
                  <span className="mt-1 block font-mono text-base font-black text-white">
                    {property.zonedist1 || "C5-3"}
                  </span>
                  <span className="mt-0.5 block text-[10px] text-sky-400">High-Density Commercial</span>
                </div>

                <div className="rounded-xl border border-sky-400/20 bg-[#061230] p-3.5">
                  <span className="font-mono text-[10px] text-zinc-400 uppercase">Special District</span>
                  <span className="mt-1 block text-xs font-bold text-zinc-200">
                    {property.spdist1 || "None Specified"}
                  </span>
                </div>

                <div className="rounded-xl border border-sky-400/20 bg-[#061230] p-3.5">
                  <span className="font-mono text-[10px] text-zinc-400 uppercase">Max Commercial FAR</span>
                  <span className="mt-1 block font-mono text-base font-bold text-sky-300">
                    {property.commfar ? Number(property.commfar).toFixed(2) : "0.00"}
                  </span>
                </div>

                <div className="rounded-xl border border-sky-400/20 bg-[#061230] p-3.5">
                  <span className="font-mono text-[10px] text-zinc-400 uppercase">Max Residential FAR</span>
                  <span className="mt-1 block font-mono text-base font-bold text-purple-300">
                    {property.residfar ? Number(property.residfar).toFixed(2) : "0.00"}
                  </span>
                </div>
              </div>

              {/* Landmark Status */}
              <div className="rounded-xl border border-sky-400/20 bg-[#061230] p-3.5 text-xs">
                <span className="font-mono text-[10px] text-zinc-400 uppercase">Landmark Designation</span>
                <p className="mt-1 font-semibold text-zinc-200">
                  {property.landmark || "Not Designated as Individual Landmark"}
                </p>
              </div>
            </div>
          )}

          {/* TAB 2: BUILDING SPECS & DIMENSIONS */}
          {activeTab === "dimensions" && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="rounded-xl border border-sky-400/20 bg-[#061230] p-3.5">
                  <span className="font-mono text-[10px] text-zinc-400 uppercase">Gross Building Area</span>
                  <span className="mt-1 block font-mono text-base font-black text-white">
                    {formatNumber(property.bldgarea)} sqft
                  </span>
                </div>

                <div className="rounded-xl border border-sky-400/20 bg-[#061230] p-3.5">
                  <span className="font-mono text-[10px] text-zinc-400 uppercase">Lot Area</span>
                  <span className="mt-1 block font-mono text-base font-black text-white">
                    {formatNumber(property.lotarea)} sqft
                  </span>
                </div>

                <div className="rounded-xl border border-sky-400/20 bg-[#061230] p-3.5">
                  <span className="font-mono text-[10px] text-zinc-400 uppercase">Building Frontage / Depth</span>
                  <span className="mt-1 block font-mono text-sm font-bold text-zinc-200">
                    {property.bldgfront || 0} ft × {property.bldgdepth || 0} ft
                  </span>
                </div>

                <div className="rounded-xl border border-sky-400/20 bg-[#061230] p-3.5">
                  <span className="font-mono text-[10px] text-zinc-400 uppercase">Lot Frontage / Depth</span>
                  <span className="mt-1 block font-mono text-sm font-bold text-zinc-200">
                    {property.lotfront || 0} ft × {property.lotdepth || 0} ft
                  </span>
                </div>
              </div>

              {/* Area Breakdown */}
              <div className="rounded-2xl border border-sky-400/25 bg-[#0a183b]/60 p-4 text-xs">
                <span className="font-mono text-xs font-bold text-sky-300 uppercase">
                  Square Footage Breakdown
                </span>
                <div className="mt-3 space-y-2 font-mono">
                  <div className="flex justify-between border-b border-sky-400/10 pb-1.5">
                    <span className="text-zinc-400">Office Area:</span>
                    <span className="font-bold text-white">{formatNumber(property.officearea || property.comarea)} sqft</span>
                  </div>
                  <div className="flex justify-between border-b border-sky-400/10 pb-1.5">
                    <span className="text-zinc-400">Retail Area:</span>
                    <span className="font-bold text-white">{formatNumber(property.retailarea)} sqft</span>
                  </div>
                  <div className="flex justify-between border-b border-sky-400/10 pb-1.5">
                    <span className="text-zinc-400">Residential Area:</span>
                    <span className="font-bold text-white">{formatNumber(property.resarea)} sqft</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-400">Total Units / Resi Units:</span>
                    <span className="font-bold text-sky-300">
                      {property.unitstotal || 0} / {property.unitsres || 0}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: VALUATION & TAX ASSESSMENT */}
          {activeTab === "valuation" && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-sky-400/30 bg-gradient-to-br from-[#0a183b] to-[#07132e] p-5">
                <span className="font-mono text-xs font-bold text-sky-300 uppercase">
                  Department of Finance Assessed Valuation
                </span>
                <div className="mt-2 text-3xl font-black text-emerald-400 font-mono">
                  {formatCurrency(property.assesstot)}
                </div>
                <div className="mt-1 text-xs text-zinc-400">
                  Certified municipal property assessment roll.
                </div>

                <div className="mt-4 grid grid-cols-2 gap-3 border-t border-sky-400/15 pt-3 text-xs">
                  <div>
                    <span className="text-zinc-400">Assessed Land Value:</span>
                    <p className="font-mono text-sm font-bold text-white">
                      {formatCurrency(property.assessland)}
                    </p>
                  </div>
                  <div>
                    <span className="text-zinc-400">Assessed $/sqft:</span>
                    <p className="font-mono text-sm font-bold text-sky-300">
                      ${property.bldgarea > 0 ? Math.round(property.assesstot / property.bldgarea) : 0} / sqft
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-sky-400/20 bg-[#061230] p-4 text-xs">
                <span className="font-mono text-[10px] text-zinc-400 uppercase">Estimated Market Baseline</span>
                <p className="mt-1 font-mono text-xl font-black text-white">
                  {formatCurrency(property.assesstot * 2.22)}
                </p>
                <p className="mt-1 text-[11px] text-zinc-400">
                  Estimated based on DOF equalization ratio for Class {property.bldgclass?.[0] || "4"} commercial assets.
                </p>
              </div>
            </div>
          )}

          {/* TAB 4: OWNERSHIP & ACRIS RECORDS */}
          {activeTab === "ownership" && (
            <div className="space-y-6">
              <div className="rounded-xl border border-sky-400/20 bg-[#061230] p-4 text-xs">
                <span className="font-mono text-[10px] text-zinc-400 uppercase">Recorded Owner Entity</span>
                <p className="mt-1 font-bold text-white text-sm">
                  {property.ownername || "OWNERSHIP RECORDS RESTRICTED"}
                </p>
                <p className="mt-0.5 text-[10px] text-sky-400">Certified NYC ACRIS Title Registry</p>
              </div>

              <div className="rounded-2xl border border-sky-400/25 bg-[#0a183b]/60 p-4 text-xs space-y-3 font-mono">
                <span className="font-mono text-xs font-bold text-sky-300 uppercase">
                  Last Recorded Deed Transaction
                </span>
                <div className="flex justify-between border-b border-sky-400/10 pb-2">
                  <span className="text-zinc-400">Recording Date:</span>
                  <span className="font-bold text-white">{property.acris_deed_date || "2018-05-14"}</span>
                </div>
                <div className="flex justify-between border-b border-sky-400/10 pb-2">
                  <span className="text-zinc-400">Transaction Consideration:</span>
                  <span className="font-bold text-emerald-400">
                    {property.acris_deed_amount ? formatCurrency(property.acris_deed_amount) : "Nominal ($10)"}
                  </span>
                </div>
                <div className="flex justify-between border-b border-sky-400/10 pb-2">
                  <span className="text-zinc-400">Recorded Mortgage Lien:</span>
                  <span className="font-bold text-white">
                    {property.acris_mortgage_amount ? formatCurrency(property.acris_mortgage_amount) : "Unencumbered"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Institutional Lender:</span>
                  <span className="font-bold text-sky-300">
                    {property.acris_lender || "Private Lending Group"}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
