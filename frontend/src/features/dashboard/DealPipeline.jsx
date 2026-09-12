import { useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  getPipelineDeals,
  savePipelineDeal,
  updateDealStage,
  removePipelineDeal,
} from "../../services/mockDataService";

const STAGES = [
  { id: "lead", title: "Identified Leads", color: "sky" },
  { id: "diligence", title: "Due Diligence", color: "purple" },
  { id: "underwriting", title: "Underwriting & Modeling", color: "amber" },
  { id: "in_contract", title: "In Contract / Acquired", color: "emerald" },
];

export default function DealPipeline({ isNewDealModalOpen, onCloseNewDealModal }) {
  const context = useOutletContext() || {};
  const effectiveModalOpen =
    isNewDealModalOpen !== undefined ? isNewDealModalOpen : context.isNewDealModalOpen;
  const effectiveCloseModal = onCloseNewDealModal || context.onCloseNewDealModal;

  const [deals, setDeals] = useState(() => getPipelineDeals());
  const [showAddModal, setShowAddModal] = useState(false);

  const isModalVisible = showAddModal || Boolean(effectiveModalOpen);
  const closeModal = () => {
    setShowAddModal(false);
    effectiveCloseModal?.();
  };

  // New Deal Form State
  const [newBbl, setNewBbl] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [newBorough, setNewBorough] = useState("MN");
  const [newStage, setNewStage] = useState("lead");
  const [newPrice, setNewPrice] = useState("");
  const [newGfa, setNewGfa] = useState("");
  const [newThesis, setNewThesis] = useState("");

  const refreshDeals = () => {
    setDeals(getPipelineDeals());
  };

  const handleStageChange = (bbl, currentStage, direction) => {
    const stageIds = STAGES.map((s) => s.id);
    const currentIndex = stageIds.indexOf(currentStage);
    const newIndex = direction === "forward" ? currentIndex + 1 : currentIndex - 1;

    if (newIndex >= 0 && newIndex < stageIds.length) {
      updateDealStage(bbl, stageIds[newIndex]);
      refreshDeals();
    }
  };

  const handleDelete = (bbl) => {
    removePipelineDeal(bbl);
    refreshDeals();
  };

  const handleAddSubmit = (e) => {
    e.preventDefault();
    if (!newAddress || !newBbl) return;

    savePipelineDeal({
      bbl: newBbl.trim(),
      address: newAddress.trim(),
      borough: newBorough,
      stage: newStage,
      targetPrice: parseFloat(newPrice) || 25000000,
      projectedGfa: parseFloat(newGfa) || 85000,
      thesis: newThesis || "High-priority development site identified via MapPLUTO.",
      analystNotes: "Initial underwriting lead logged by acquisitions team.",
    });

    // Reset form
    setNewBbl("");
    setNewAddress("");
    setNewPrice("");
    setNewGfa("");
    setNewThesis("");
    setShowAddModal(false);
    effectiveCloseModal?.();
    refreshDeals();
  };

  const formatCurrency = (val) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(val || 0);

  const formatNumber = (val) => new Intl.NumberFormat("en-US").format(val || 0);

  // Aggregate Metrics
  const totalTargetVolume = deals.reduce((sum, d) => sum + (d.targetPrice || 0), 0);
  const totalProjectedGfa = deals.reduce((sum, d) => sum + (d.projectedGfa || 0), 0);

  return (
    <div className="space-y-6 text-white">
      {/* Header & Metrics */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
            Underwriting Deal Pipeline
          </h1>
          <p className="text-xs text-zinc-300">
            Track active acquisition opportunities, zoning due diligence, and financial underwriting stages.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 px-4 py-2.5 text-xs font-extrabold text-zinc-950 shadow-md shadow-sky-500/25 transition hover:from-sky-300 hover:to-blue-400 self-start sm:self-auto"
        >
          <span>+</span>
          <span>Add Acquisition Opportunity</span>
        </button>
      </div>

      {/* Aggregate Pipeline Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-sky-400/25 bg-[#07132e] p-4 shadow-md shadow-sky-950/30">
          <span className="font-mono text-[10px] font-bold text-sky-400 uppercase tracking-wider">
            Active Deals in Pipeline
          </span>
          <div className="mt-1 font-mono text-2xl font-black text-white">
            {deals.length} Parcels
          </div>
          <p className="mt-0.5 text-[11px] text-zinc-400">Across 4 investment committee stages</p>
        </div>

        <div className="rounded-2xl border border-sky-400/25 bg-[#07132e] p-4 shadow-md shadow-sky-950/30">
          <span className="font-mono text-[10px] font-bold text-sky-400 uppercase tracking-wider">
            Aggregate Target Volume
          </span>
          <div className="mt-1 font-mono text-2xl font-black text-emerald-400">
            {formatCurrency(totalTargetVolume)}
          </div>
          <p className="mt-0.5 text-[11px] text-zinc-400">Projected acquisition consideration</p>
        </div>

        <div className="rounded-2xl border border-sky-400/25 bg-[#07132e] p-4 shadow-md shadow-sky-950/30">
          <span className="font-mono text-[10px] font-bold text-sky-400 uppercase tracking-wider">
            Total Potential GFA
          </span>
          <div className="mt-1 font-mono text-2xl font-black text-purple-300">
            {formatNumber(totalProjectedGfa)} <span className="text-sm font-normal text-zinc-400">sqft</span>
          </div>
          <p className="mt-0.5 text-[11px] text-zinc-400">Combined buildable development ceiling</p>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4">
        {STAGES.map((stage) => {
          const stageDeals = deals.filter((d) => d.stage === stage.id);
          const stageTotal = stageDeals.reduce((sum, d) => sum + (d.targetPrice || 0), 0);

          return (
            <div
              key={stage.id}
              className="flex flex-col rounded-2xl border border-sky-400/20 bg-[#061230] p-4 shadow-lg shadow-sky-950/40"
            >
              {/* Column Header */}
              <div className="border-b border-sky-400/15 pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${
                        stage.color === "sky"
                          ? "bg-sky-400"
                          : stage.color === "purple"
                            ? "bg-purple-400"
                            : stage.color === "amber"
                              ? "bg-amber-400"
                              : "bg-emerald-400"
                      }`}
                    />
                    <h2 className="text-xs font-bold text-white uppercase tracking-wider">
                      {stage.title}
                    </h2>
                  </div>
                  <span className="rounded-full bg-[#050e24] px-2 py-0.5 font-mono text-xs font-bold text-sky-300">
                    {stageDeals.length}
                  </span>
                </div>
                <div className="mt-1 font-mono text-[11px] text-zinc-400">
                  {formatCurrency(stageTotal)}
                </div>
              </div>

              {/* Deal Cards Container */}
              <div className="mt-3 flex-1 space-y-3 min-h-[350px]">
                {stageDeals.length === 0 ? (
                  <div className="flex h-36 items-center justify-center rounded-xl border border-dashed border-sky-400/20 text-center text-xs text-zinc-500 font-mono">
                    No deals in {stage.title}
                  </div>
                ) : (
                  stageDeals.map((deal) => (
                    <div
                      key={deal.bbl}
                      className="group rounded-xl border border-sky-400/20 bg-[#071536] p-3.5 transition hover:border-sky-400/60 hover:shadow-md hover:shadow-sky-950/50"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-1.5 font-mono text-[10px]">
                            <span className="font-bold text-sky-400">BBL {deal.bbl}</span>
                            <span className="rounded bg-[#0b214d] px-1.5 py-0.2 text-zinc-300">
                              {deal.borough}
                            </span>
                          </div>
                          <h4 className="mt-1 text-xs font-bold text-white leading-tight">
                            {deal.address}
                          </h4>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDelete(deal.bbl)}
                          className="text-zinc-500 transition hover:text-red-400 text-xs"
                          title="Remove from pipeline"
                        >
                          ✕
                        </button>
                      </div>

                      <p className="mt-2 text-[11px] text-zinc-300 line-clamp-2 leading-relaxed">
                        {deal.thesis}
                      </p>

                      <div className="mt-3 flex items-center justify-between border-t border-sky-400/10 pt-2 font-mono text-[10px]">
                        <div>
                          <span className="text-zinc-500">Target: </span>
                          <span className="font-bold text-emerald-400">
                            ${(deal.targetPrice / 1000000).toFixed(1)}M
                          </span>
                        </div>
                        <div>
                          <span className="text-zinc-500">GFA: </span>
                          <span className="font-bold text-purple-300">
                            {formatNumber(deal.projectedGfa)} sqft
                          </span>
                        </div>
                      </div>

                      {/* Stage Advancement Controls */}
                      <div className="mt-3 flex items-center justify-between border-t border-sky-400/10 pt-2 text-[10px] font-mono">
                        <button
                          type="button"
                          disabled={stage.id === "lead"}
                          onClick={() => handleStageChange(deal.bbl, stage.id, "backward")}
                          className="rounded border border-sky-400/20 bg-[#050e24] px-2 py-0.5 text-zinc-400 transition hover:bg-sky-400/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-20"
                        >
                          ← Prev
                        </button>
                        <span className="text-zinc-500">{deal.updatedAt || "Active"}</span>
                        <button
                          type="button"
                          disabled={stage.id === "in_contract"}
                          onClick={() => handleStageChange(deal.bbl, stage.id, "forward")}
                          className="rounded border border-sky-400/20 bg-[#050e24] px-2 py-0.5 text-sky-300 transition hover:bg-sky-400/20 hover:text-white disabled:cursor-not-allowed disabled:opacity-20 font-bold"
                        >
                          Next →
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Deal Modal */}
      {isModalVisible && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={closeModal}
          />

          <div className="relative z-10 w-full max-w-lg rounded-2xl border border-sky-400/30 bg-[#07132e] p-6 shadow-2xl text-white">
            <div className="flex items-center justify-between border-b border-sky-400/20 pb-3">
              <h3 className="text-lg font-bold text-white">Add New Deal Opportunity</h3>
              <button
                type="button"
                onClick={closeModal}
                className="text-zinc-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="mt-4 space-y-3.5 text-xs">
              <div>
                <label className="block font-mono text-[10px] text-sky-400 uppercase">
                  Street Address
                </label>
                <input
                  type="text"
                  required
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  placeholder="e.g. 500 Park Avenue"
                  className="mt-1 w-full rounded-xl border border-sky-400/20 bg-[#050e24] px-3 py-2 text-white outline-none focus:border-sky-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[10px] text-sky-400 uppercase">
                    10-Digit BBL
                  </label>
                  <input
                    type="text"
                    required
                    value={newBbl}
                    onChange={(e) => setNewBbl(e.target.value)}
                    placeholder="e.g. 1012830020"
                    className="mt-1 w-full rounded-xl border border-sky-400/20 bg-[#050e24] px-3 py-2 text-white outline-none focus:border-sky-400"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] text-sky-400 uppercase">
                    Borough
                  </label>
                  <select
                    value={newBorough}
                    onChange={(e) => setNewBorough(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-sky-400/20 bg-[#050e24] px-3 py-2 text-white outline-none focus:border-sky-400"
                  >
                    <option value="MN">Manhattan (MN)</option>
                    <option value="BK">Brooklyn (BK)</option>
                    <option value="QN">Queens (QN)</option>
                    <option value="BX">Bronx (BX)</option>
                    <option value="SI">Staten Island (SI)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-mono text-[10px] text-sky-400 uppercase">
                    Target Acquisition Price ($)
                  </label>
                  <input
                    type="number"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    placeholder="e.g. 45000000"
                    className="mt-1 w-full rounded-xl border border-sky-400/20 bg-[#050e24] px-3 py-2 text-white outline-none focus:border-sky-400"
                  />
                </div>

                <div>
                  <label className="block font-mono text-[10px] text-sky-400 uppercase">
                    Projected GFA (sqft)
                  </label>
                  <input
                    type="number"
                    value={newGfa}
                    onChange={(e) => setNewGfa(e.target.value)}
                    placeholder="e.g. 120000"
                    className="mt-1 w-full rounded-xl border border-sky-400/20 bg-[#050e24] px-3 py-2 text-white outline-none focus:border-sky-400"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-[10px] text-sky-400 uppercase">
                  Deal Stage
                </label>
                <select
                  value={newStage}
                  onChange={(e) => setNewStage(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-sky-400/20 bg-[#050e24] px-3 py-2 text-white outline-none focus:border-sky-400"
                >
                  <option value="lead">Identified Leads</option>
                  <option value="diligence">Due Diligence</option>
                  <option value="underwriting">Underwriting & Modeling</option>
                  <option value="in_contract">In Contract / Acquired</option>
                </select>
              </div>

              <div>
                <label className="block font-mono text-[10px] text-sky-400 uppercase">
                  Investment Thesis & Notes
                </label>
                <textarea
                  rows={3}
                  value={newThesis}
                  onChange={(e) => setNewThesis(e.target.value)}
                  placeholder="Underbuilt commercial asset with 65k sqft air rights transfer potential..."
                  className="mt-1 w-full rounded-xl border border-sky-400/20 bg-[#050e24] px-3 py-2 text-white outline-none focus:border-sky-400"
                />
              </div>

              <div className="mt-5 flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-xl border border-sky-400/20 bg-[#061230] px-4 py-2 font-bold text-zinc-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 px-5 py-2 font-extrabold text-zinc-950 transition hover:from-sky-300 hover:to-blue-400 shadow-md"
                >
                  Add to Pipeline
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
