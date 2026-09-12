import { useState, useEffect } from "react";
import { useOutletContext } from "react-router-dom";
import { boroughs, landUseCategories } from "../../data/siteContent";
import { searchProperties } from "../../services/mockDataService";

export default function ParcelExplorer({
  initialBorough = "",
  initialFilters = {},
  onSelectProperty,
}) {
  const context = useOutletContext() || {};
  const handleSelectProp = onSelectProperty || context.onSelectProperty;

  const [properties, setProperties] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState("split"); // "split" | "table" | "grid"
  const [hoveredBbl, setHoveredBbl] = useState(null);

  // Filters State
  const [selectedBorough, setSelectedBorough] = useState(
    initialBorough || context.selectedBorough || ""
  );
  const [selectedLandUse, setSelectedLandUse] = useState(
    initialFilters.landuse || context.activeFilters?.landuse || ""
  );
  const [addressQuery, setAddressQuery] = useState(
    initialFilters.address || context.activeFilters?.address || ""
  );
  const [minAssessed, setMinAssessed] = useState(
    initialFilters.assesstot_min || context.activeFilters?.assesstot_min || ""
  );
  const [maxFar, setMaxFar] = useState(
    initialFilters.builtfar_max || context.activeFilters?.builtfar_max || ""
  );
  const [sortBy, setSortBy] = useState(
    initialFilters.sortBy || context.activeFilters?.sortBy || "assesstot"
  );
  const [sortOrder, setSortOrder] = useState(
    initialFilters.sortOrder || context.activeFilters?.sortOrder || "desc"
  );

  // Pagination State
  const [cursor, setCursor] = useState(null);
  const [cursorHistory, setCursorHistory] = useState([]);

  // Execute Search via mockDataService
  useEffect(() => {
    let isMounted = true;

    searchProperties({
      borough: selectedBorough,
      landuse: selectedLandUse,
      address: addressQuery,
      assesstot_min: minAssessed,
      builtfar_max: maxFar,
      sort_by: sortBy,
      sort_order: sortOrder,
      cursor: cursor,
      page_size: 10,
    }).then((res) => {
      if (!isMounted) return;
      setProperties(res.items);
      setTotalCount(res.total);
      setLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, [selectedBorough, selectedLandUse, addressQuery, minAssessed, maxFar, sortBy, sortOrder, cursor]);

  const handleResetFilters = () => {
    setSelectedBorough("");
    setSelectedLandUse("");
    setAddressQuery("");
    setMinAssessed("");
    setMaxFar("");
    setSortBy("assesstot");
    setSortOrder("desc");
    setCursor(null);
    setCursorHistory([]);
    setLoading(true);
  };

  const handleNextPage = () => {
    const nextOffset = (cursor ? parseInt(cursor, 10) : 0) + 10;
    if (nextOffset < totalCount) {
      setCursorHistory((prev) => [...prev, cursor]);
      setCursor(String(nextOffset));
    }
  };

  const handlePrevPage = () => {
    if (cursorHistory.length > 0) {
      const prevCursor = cursorHistory[cursorHistory.length - 1];
      setCursorHistory((prev) => prev.slice(0, -1));
      setCursor(prevCursor);
    }
  };

  const formatCurrency = (val) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(val || 0);

  const formatNumber = (val) => new Intl.NumberFormat("en-US").format(val || 0);

  return (
    <div className="space-y-6 text-white">
      {/* Title & View Switcher Bar */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl">
            Parcel Intelligence Explorer
          </h1>
          <p className="text-xs text-zinc-300">
            Query 857,000+ NYC MapPLUTO tax lots with zoning and valuation filters.
          </p>
        </div>

        {/* View Mode Switcher */}
        <div className="flex items-center gap-1.5 rounded-2xl border border-sky-400/25 bg-[#050e24] p-1.5 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setViewMode("split")}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              viewMode === "split"
                ? "bg-gradient-to-r from-sky-400 to-blue-500 text-zinc-950 shadow-sm"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <span>◫</span>
            <span>Split View</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("table")}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              viewMode === "table"
                ? "bg-gradient-to-r from-sky-400 to-blue-500 text-zinc-950 shadow-sm"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <span>☰</span>
            <span>Table Only</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition ${
              viewMode === "grid"
                ? "bg-gradient-to-r from-sky-400 to-blue-500 text-zinc-950 shadow-sm"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <span>☷</span>
            <span>Card Grid</span>
          </button>
        </div>
      </div>

      {/* Advanced Filter Toolbar */}
      <section className="rounded-2xl border border-sky-400/25 bg-[#07132e] p-5 shadow-lg shadow-sky-950/40">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {/* Borough Filter */}
          <div>
            <label htmlFor="borough-select" className="block font-mono text-[10px] font-bold text-sky-400 uppercase">
              Borough
            </label>
            <select
              id="borough-select"
              value={selectedBorough}
              onChange={(e) => {
                setSelectedBorough(e.target.value);
                setCursor(null);
              }}
              className="mt-1.5 w-full rounded-xl border border-sky-400/20 bg-[#050e24] px-3 py-2 text-xs text-white outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400/40"
            >
              <option value="">All 5 Boroughs</option>
              {boroughs.map((b) => (
                <option key={b.code} value={b.code}>
                  {b.name} ({b.code})
                </option>
              ))}
            </select>
          </div>

          {/* Land Use Category Filter */}
          <div>
            <label htmlFor="landuse-select" className="block font-mono text-[10px] font-bold text-sky-400 uppercase">
              Land Use
            </label>
            <select
              id="landuse-select"
              value={selectedLandUse}
              onChange={(e) => {
                setSelectedLandUse(e.target.value);
                setCursor(null);
              }}
              className="mt-1.5 w-full rounded-xl border border-sky-400/20 bg-[#050e24] px-3 py-2 text-xs text-white outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400/40"
            >
              <option value="">All Land Uses (01-11)</option>
              {Object.entries(landUseCategories).map(([code, label]) => (
                <option key={code} value={code}>
                  {code} - {label}
                </option>
              ))}
            </select>
          </div>

          {/* Street Address / BBL Substring Search */}
          <div>
            <label htmlFor="address-query" className="block font-mono text-[10px] font-bold text-sky-400 uppercase">
              Address / BBL / Owner
            </label>
            <input
              id="address-query"
              type="text"
              placeholder="e.g. Madison, Wall St, 101283"
              value={addressQuery}
              onChange={(e) => {
                setAddressQuery(e.target.value);
                setCursor(null);
              }}
              className="mt-1.5 w-full rounded-xl border border-sky-400/20 bg-[#050e24] px-3 py-2 text-xs text-white placeholder-zinc-500 outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400/40"
            />
          </div>

          {/* Min Assessed Value */}
          <div>
            <label htmlFor="min-assessed" className="block font-mono text-[10px] font-bold text-sky-400 uppercase">
              Min Assessed Value
            </label>
            <select
              id="min-assessed"
              value={minAssessed}
              onChange={(e) => {
                setMinAssessed(e.target.value);
                setCursor(null);
              }}
              className="mt-1.5 w-full rounded-xl border border-sky-400/20 bg-[#050e24] px-3 py-2 text-xs text-white outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400/40"
            >
              <option value="">Any Valuation</option>
              <option value="10000000">$10,000,000+</option>
              <option value="25000000">$25,000,000+</option>
              <option value="50000000">$50,000,000+</option>
              <option value="100000000">$100,000,000+</option>
            </select>
          </div>

          {/* Sort By & Order */}
          <div>
            <label htmlFor="sort-by-select" className="block font-mono text-[10px] font-bold text-sky-400 uppercase">
              Sort Attribute
            </label>
            <div className="mt-1.5 flex gap-1">
              <select
                id="sort-by-select"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setCursor(null);
                }}
                className="w-full rounded-xl border border-sky-400/20 bg-[#050e24] px-3 py-2 text-xs text-white outline-none focus:border-sky-400 focus:ring-1 focus:ring-sky-400/40"
              >
                <option value="assesstot">Assessed Valuation</option>
                <option value="bldgarea">Building Area</option>
                <option value="builtfar">Built FAR</option>
                <option value="yearbuilt">Year Built</option>
              </select>
              <button
                type="button"
                onClick={() => setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"))}
                className="rounded-xl border border-sky-400/20 bg-[#050e24] px-3 py-2 text-xs font-bold text-sky-300 hover:border-sky-400"
                title="Toggle sort direction"
              >
                {sortOrder === "desc" ? "↓" : "↑"}
              </button>
            </div>
          </div>
        </div>

        {/* Filter reset button */}
        {(selectedBorough || selectedLandUse || addressQuery || minAssessed || maxFar) && (
          <div className="mt-4 flex items-center justify-between border-t border-sky-400/15 pt-3">
            <span className="text-xs text-zinc-400">
              Active filters applied • Showing {properties.length} of {totalCount} matching lots
            </span>
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs font-bold text-sky-400 hover:text-sky-300 underline"
            >
              Reset Filters
            </button>
          </div>
        )}
      </section>

      {/* Explorer Body: Split vs Table vs Grid */}
      <div className={viewMode === "split" ? "grid grid-cols-1 gap-6 lg:grid-cols-12" : ""}>
        {/* SPATIAL MAP PREVIEW (Shown in Split View) */}
        {viewMode === "split" && (
          <div className="lg:col-span-5">
            <div className="sticky top-28 rounded-2xl border border-sky-400/25 bg-[#07132e] p-4 shadow-xl shadow-sky-950/40">
              <div className="flex items-center justify-between border-b border-sky-400/15 pb-3">
                <div className="flex items-center gap-2 font-mono text-xs font-bold text-sky-400">
                  <span className="h-2 w-2 animate-pulse rounded-full bg-sky-400" />
                  <span>Interactive Map Preview</span>
                </div>
                <span className="font-mono text-[10px] text-zinc-400">
                  {properties.length} Geo-Pins
                </span>
              </div>

              {/* Stylized Vector NYC Map Canvas */}
              <div className="relative mt-3 h-96 w-full overflow-hidden rounded-xl border border-sky-400/20 bg-[#040816]">
                {/* Subtle grid background */}
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#0ea5e908_1px,transparent_1px),linear-gradient(to_bottom,#0ea5e908_1px,transparent_1px)] bg-[size:2rem_2rem]" />
                
                {/* SVG Silhouette representation of NYC borough coastline */}
                <svg
                  className="pointer-events-none absolute inset-0 h-full w-full opacity-40"
                  viewBox="0 0 500 500"
                  fill="none"
                  stroke="#0ea5e9"
                  strokeWidth="1.5"
                >
                  {/* Manhattan outline */}
                  <path d="M 230 130 L 260 210 L 240 310 L 210 370 L 195 385 L 180 370 L 205 260 L 215 160 Z" />
                  {/* Brooklyn outline */}
                  <path d="M 200 390 L 260 380 L 320 410 L 290 480 L 210 460 Z" />
                  {/* Queens outline */}
                  <path d="M 270 210 L 390 230 L 410 320 L 320 370 L 260 320 Z" />
                  {/* Bronx outline */}
                  <path d="M 240 90 L 340 100 L 320 180 L 240 130 Z" />
                  {/* Staten Island outline */}
                  <path d="M 110 400 L 170 410 L 160 480 L 100 460 Z" />
                </svg>

                {/* Interactive Property Map Pins */}
                {properties.map((prop, idx) => {
                  // Map coordinates proportionally across canvas
                  const xPct = 25 + (idx % 4) * 18 + (idx * 3) % 15;
                  const yPct = 20 + Math.floor(idx / 2) * 14 + (idx * 2) % 10;
                  const isHovered = hoveredBbl === prop.bbl;

                  return (
                    <button
                      key={prop.bbl}
                      type="button"
                      onClick={() => handleSelectProp?.(prop)}
                      onMouseEnter={() => setHoveredBbl(prop.bbl)}
                      onMouseLeave={() => setHoveredBbl(null)}
                      style={{ top: `${yPct}%`, left: `${xPct}%` }}
                      className={`group absolute -translate-x-1/2 -translate-y-1/2 transition-transform duration-200 ${
                        isHovered ? "z-30 scale-125" : "z-10"
                      }`}
                      title={`${prop.address} (BBL: ${prop.bbl})`}
                    >
                      <div
                        className={`flex h-7 w-7 items-center justify-center rounded-full border shadow-lg font-mono text-[10px] font-black transition ${
                          isHovered
                            ? "border-sky-300 bg-sky-400 text-zinc-950 shadow-sky-400/50"
                            : "border-sky-400/60 bg-[#071536] text-sky-300 hover:border-sky-300"
                        }`}
                      >
                        {idx + 1}
                      </div>

                      {/* Tooltip on hover */}
                      {isHovered && (
                        <div className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg border border-sky-400/40 bg-[#07132e] px-2.5 py-1 text-[11px] font-bold text-white shadow-xl">
                          <div>{prop.address}</div>
                          <div className="font-mono text-[10px] text-sky-400">
                            FAR {prop.builtfar} • ${(prop.assesstot / 1000000).toFixed(1)}M
                          </div>
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-3 flex items-center justify-between text-[11px] text-zinc-400 font-mono">
                <span>Click any pin to inspect tax lot</span>
                <span>CRS: EPSG 2263 NY Long Island</span>
              </div>
            </div>
          </div>
        )}

        {/* RESULTS TABLE / GRID CONTAINER */}
        <div className={viewMode === "split" ? "lg:col-span-7" : "w-full"}>
          {viewMode === "grid" ? (
            /* CARD GRID VIEW */
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {properties.map((prop) => (
                <div
                  key={prop.bbl}
                  onClick={() => handleSelectProp?.(prop)}
                  className="flex flex-col justify-between rounded-2xl border border-sky-400/25 bg-[#07132e] p-4 text-left transition hover:border-sky-400 hover:bg-[#08183e] cursor-pointer shadow-md shadow-sky-950/40"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] font-bold text-sky-400">
                        BBL {prop.bbl}
                      </span>
                      <span className="rounded bg-sky-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-sky-300">
                        {prop.borough}
                      </span>
                    </div>
                    <h3 className="mt-2 text-sm font-bold text-white truncate">{prop.address}</h3>
                    <p className="mt-0.5 font-mono text-[11px] text-zinc-400">
                      {landUseCategories[prop.landuse] || "Mixed Commercial"}
                    </p>
                  </div>

                  <div className="mt-4 space-y-1.5 border-t border-sky-400/15 pt-3 font-mono text-xs">
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Assessed Value:</span>
                      <span className="font-bold text-emerald-400">{formatCurrency(prop.assesstot)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Built FAR:</span>
                      <span className="font-bold text-sky-300">{prop.builtfar || "0.00"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-zinc-400">Building Area:</span>
                      <span className="font-bold text-white">{formatNumber(prop.bldgarea)} sqft</span>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs font-bold text-sky-400 pt-1">
                    <span>Inspect Dossier</span>
                    <span>→</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* RESULTS TABLE */
            <div className="overflow-hidden rounded-2xl border border-sky-400/25 bg-[#07132e] shadow-xl shadow-sky-950/50">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-sky-400/20 bg-[#061230] font-mono text-[10px] font-bold tracking-wider text-sky-400 uppercase">
                    <tr>
                      <th className="px-4 py-3.5">BBL</th>
                      <th className="px-4 py-3.5">Address</th>
                      <th className="px-4 py-3.5">Borough</th>
                      <th className="px-4 py-3.5">Assessed Value</th>
                      <th className="px-4 py-3.5">Built FAR</th>
                      <th className="px-4 py-3.5">Building Area</th>
                      <th className="px-4 py-3.5 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sky-400/10">
                    {loading ? (
                      <tr>
                        <td colSpan="7" className="p-8 text-center text-zinc-400">
                          <div className="flex items-center justify-center gap-2 font-mono">
                            <span className="h-4 w-4 animate-spin rounded-full border-2 border-sky-400 border-t-transparent" />
                            <span>Querying MapPLUTO partitioned catalog...</span>
                          </div>
                        </td>
                      </tr>
                    ) : properties.length === 0 ? (
                      <tr>
                        <td colSpan="7" className="p-8 text-center text-zinc-400">
                          No tax lots match the selected filter criteria. Try adjusting your parameters.
                        </td>
                      </tr>
                    ) : (
                      properties.map((prop, idx) => (
                        <tr
                          key={prop.bbl}
                          onClick={() => handleSelectProp?.(prop)}
                          onMouseEnter={() => setHoveredBbl(prop.bbl)}
                          onMouseLeave={() => setHoveredBbl(null)}
                          className={`cursor-pointer transition ${
                            hoveredBbl === prop.bbl
                              ? "bg-sky-400/15"
                              : "hover:bg-[#081b42]"
                          }`}
                        >
                          <td className="px-4 py-3 font-mono font-bold text-sky-300">
                            {viewMode === "split" && <span className="mr-1 text-zinc-500">[{idx + 1}]</span>}
                            {prop.bbl}
                          </td>
                          <td className="px-4 py-3 font-bold text-white max-w-[180px] truncate">
                            {prop.address}
                          </td>
                          <td className="px-4 py-3">
                            <span className="rounded bg-[#0b214d] px-2 py-0.5 font-mono text-[10px] font-bold text-zinc-300">
                              {prop.borough}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-mono font-bold text-emerald-400">
                            {formatCurrency(prop.assesstot)}
                          </td>
                          <td className="px-4 py-3 font-mono font-bold text-sky-300">
                            {prop.builtfar || "0.00"}
                          </td>
                          <td className="px-4 py-3 font-mono text-zinc-300">
                            {formatNumber(prop.bldgarea)} sqft
                          </td>
                          <td className="px-4 py-3 text-right">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleSelectProp?.(prop);
                              }}
                              className="rounded-lg border border-sky-400/30 bg-[#061230] px-2.5 py-1 font-mono text-[10px] font-bold text-sky-300 transition hover:bg-sky-400 hover:text-zinc-950"
                            >
                              Inspect →
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {/* Keyset Pagination Bar */}
              <div className="flex flex-col items-center justify-between gap-3 border-t border-sky-400/15 bg-[#061230] px-4 py-3 sm:flex-row text-xs">
                <div className="font-mono text-zinc-400">
                  Showing <span className="font-bold text-white">{properties.length}</span> of{" "}
                  <span className="font-bold text-sky-400">{formatNumber(totalCount)}</span> tax lots
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={cursorHistory.length === 0 || loading}
                    onClick={handlePrevPage}
                    className="rounded-lg border border-sky-400/30 bg-[#050e24] px-3 py-1.5 font-mono text-xs font-bold text-white transition hover:bg-sky-400/20 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    ← Prev
                  </button>
                  <button
                    type="button"
                    disabled={(cursor ? parseInt(cursor, 10) : 0) + 10 >= totalCount || loading}
                    onClick={handleNextPage}
                    className="rounded-lg bg-gradient-to-r from-sky-400 to-blue-500 px-3 py-1.5 font-mono text-xs font-bold text-zinc-950 transition hover:from-sky-300 hover:to-blue-400 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next (Keyset) →
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
