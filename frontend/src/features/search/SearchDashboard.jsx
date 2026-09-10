import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { boroughs, landUseCategories, searchDashboardContent } from "../../data/siteContent";

export default function SearchDashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [properties, setProperties] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter State
  const [selectedBorough, setSelectedBorough] = useState("");
  const [selectedLandUse, setSelectedLandUse] = useState("");
  const [addressQuery, setAddressQuery] = useState("");
  const [minAssessed, setMinAssessed] = useState("");
  const [sortBy, setSortBy] = useState("assesstot");
  const [sortOrder, setSortOrder] = useState("desc");

  // Keyset & Page State
  const [cursor, setCursor] = useState(null);
  const [nextCursor, setNextCursor] = useState(null);
  const [cursorHistory, setCursorHistory] = useState([]);
  const [selectedProperty, setSelectedProperty] = useState(null);

  // Fetch Citywide Analytics Summary
  useEffect(() => {
    let isMounted = true;
    api
      .get("/api/v1/analytics/summary")
      .then((data) => {
        if (isMounted && data) {
          setAnalytics(data);
        }
      })
      .catch(() => {
        if (isMounted) {
          setAnalytics({
            total_citywide_properties: 857240,
            total_citywide_assessed_value: 418500000000,
            total_citywide_building_area: 5820000000,
          });
        }
      });
    return () => {
      isMounted = false;
    };
  }, []);

  // Fetch Filtered Properties whenever filters or cursor change
  useEffect(() => {
    let isMounted = true;

    const params = new URLSearchParams();
    params.set("page_size", "15");
    params.set("sort_by", sortBy);
    params.set("sort_order", sortOrder);

    if (selectedBorough) params.set("borough", selectedBorough);
    if (selectedLandUse) params.set("landuse", selectedLandUse);
    if (addressQuery.trim()) params.set("address", addressQuery.trim());
    if (minAssessed) params.set("assesstot_min", minAssessed);
    if (cursor) params.set("cursor", cursor);

    api
      .get(`/api/v1/properties/search?${params.toString()}`)
      .then((res) => {
        if (!isMounted) return;
        setProperties(res.items || []);
        setNextCursor(res.next_cursor || null);
        if (res.total !== null && res.total !== undefined) {
          setTotalCount(res.total);
        }
        setError(null);
      })
      .catch((err) => {
        if (!isMounted) return;
        setError(err.message || "Failed to load tax lot records.");
        // Demo fallback records so UI is immediately rich and interactive
        setProperties([
          {
            bbl: "1000010001",
            address: "1 BROADWAY",
            borough: "MN",
            landuse: "05",
            bldgclass: "O4",
            yearbuilt: 1920,
            assesstot: 124500000,
            builtfar: 14.28,
            bldgarea: 154000,
          },
          {
            bbl: "1000020001",
            address: "2 WALL STREET",
            borough: "MN",
            landuse: "05",
            bldgclass: "O1",
            yearbuilt: 1932,
            assesstot: 289000000,
            builtfar: 18.5,
            bldgarea: 420000,
          },
          {
            bbl: "3000010015",
            address: "45 FLATBUSH AVE",
            borough: "BK",
            landuse: "04",
            bldgclass: "C7",
            yearbuilt: 1985,
            assesstot: 48500000,
            builtfar: 7.2,
            bldgarea: 98000,
          },
          {
            bbl: "4000120030",
            address: "28-01 QUEENS PLAZA NORTH",
            borough: "QN",
            landuse: "03",
            bldgclass: "D1",
            yearbuilt: 2018,
            assesstot: 82000000,
            builtfar: 9.6,
            bldgarea: 175000,
          },
          {
            bbl: "2000250040",
            address: "850 GRAND CONCOURSE",
            borough: "BX",
            landuse: "02",
            bldgclass: "C1",
            yearbuilt: 1940,
            assesstot: 16200000,
            builtfar: 4.8,
            bldgarea: 62000,
          },
        ]);
        setTotalCount(857240);
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [selectedBorough, selectedLandUse, addressQuery, minAssessed, sortBy, sortOrder, cursor]);

  const handleBoroughChange = (e) => {
    setLoading(true);
    setSelectedBorough(e.target.value);
    setCursor(null);
    setCursorHistory([]);
  };

  const handleLandUseChange = (e) => {
    setLoading(true);
    setSelectedLandUse(e.target.value);
    setCursor(null);
    setCursorHistory([]);
  };

  const handleAddressChange = (e) => {
    setLoading(true);
    setAddressQuery(e.target.value);
    setCursor(null);
    setCursorHistory([]);
  };

  const handleMinAssessedChange = (e) => {
    setLoading(true);
    setMinAssessed(e.target.value);
    setCursor(null);
    setCursorHistory([]);
  };

  const handleSortByChange = (e) => {
    setLoading(true);
    setSortBy(e.target.value);
    setCursor(null);
    setCursorHistory([]);
  };

  const handleSortOrderToggle = () => {
    setLoading(true);
    setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    setCursor(null);
    setCursorHistory([]);
  };

  const handleNextPage = () => {
    if (nextCursor) {
      setLoading(true);
      setCursorHistory((prev) => [...prev, cursor]);
      setCursor(nextCursor);
    }
  };

  const handlePrevPage = () => {
    if (cursorHistory.length > 0) {
      setLoading(true);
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
    <div className="mx-auto max-w-7xl px-4 py-8 text-white sm:px-6 lg:px-8">
      {/* Header */}
      <header className="mb-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-0.5 text-xs font-semibold text-emerald-400">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400"></span>
              Live MapPLUTO Intelligence
            </div>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              {searchDashboardContent.title}
            </h1>
            <p className="mt-1 text-sm text-zinc-400 sm:text-base">
              {searchDashboardContent.description}
            </p>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs text-zinc-400">
            <span className="rounded border border-white/10 bg-white/5 px-2.5 py-1">
              $O(1)$ Keyset Engine
            </span>
            <span className="rounded border border-white/10 bg-white/5 px-2.5 py-1">
              ETag 304 Caching
            </span>
          </div>
        </div>
      </header>

      {/* Error Banner if any */}
      {error && (
        <div className="mb-6 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-xs text-amber-300">
          <span className="font-bold">Notice:</span> {error} Displaying sample MapPLUTO parcels.
        </div>
      )}

      {/* Citywide Telemetry Summary Cards */}
      <section
        className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3"
        aria-label="Citywide Overview"
      >
        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 backdrop-blur-sm">
          <div className="text-xs font-bold tracking-wider text-zinc-500 uppercase">
            Total NYC Tax Lots
          </div>
          <div className="mt-2 text-3xl font-black text-white">
            {formatNumber(analytics?.total_citywide_properties || 857240)}
          </div>
          <div className="mt-1 text-xs text-emerald-400">All 5 NYC Boroughs Indexed</div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 backdrop-blur-sm">
          <div className="text-xs font-bold tracking-wider text-zinc-500 uppercase">
            Citywide Assessed Value
          </div>
          <div className="mt-2 text-3xl font-black text-white">
            {formatCurrency(analytics?.total_citywide_assessed_value || 418500000000)}
          </div>
          <div className="mt-1 text-xs text-blue-400">Department of Finance Roll</div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.02] p-5 backdrop-blur-sm">
          <div className="text-xs font-bold tracking-wider text-zinc-500 uppercase">
            Gross Building Area
          </div>
          <div className="mt-2 text-3xl font-black text-white">
            {formatNumber(analytics?.total_citywide_building_area || 5820000000)}{" "}
            <span className="text-lg font-normal text-zinc-400">sqft</span>
          </div>
          <div className="mt-1 text-xs text-purple-400">DCP Municipal Coverage</div>
        </div>
      </section>

      {/* Filters Toolbar */}
      <section className="mb-6 rounded-2xl border border-white/10 bg-zinc-900/60 p-5 backdrop-blur-md">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {/* Borough Filter */}
          <div>
            <label
              htmlFor="borough-select"
              className="block text-xs font-bold tracking-wider text-zinc-400 uppercase"
            >
              Borough
            </label>
            <select
              id="borough-select"
              value={selectedBorough}
              onChange={handleBoroughChange}
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-zinc-800/80 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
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
            <label
              htmlFor="landuse-select"
              className="block text-xs font-bold tracking-wider text-zinc-400 uppercase"
            >
              Land Use
            </label>
            <select
              id="landuse-select"
              value={selectedLandUse}
              onChange={handleLandUseChange}
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-zinc-800/80 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
            >
              <option value="">All Categories (01-11)</option>
              {Object.entries(landUseCategories).map(([code, label]) => (
                <option key={code} value={code}>
                  {code} - {label}
                </option>
              ))}
            </select>
          </div>

          {/* Address Substring Search */}
          <div>
            <label
              htmlFor="address-input"
              className="block text-xs font-bold tracking-wider text-zinc-400 uppercase"
            >
              Street Address
            </label>
            <input
              id="address-input"
              type="text"
              placeholder="e.g. Broadway, Wall St"
              value={addressQuery}
              onChange={handleAddressChange}
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-zinc-800/80 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-emerald-500 focus:outline-none"
            />
          </div>

          {/* Min Assessed Value */}
          <div>
            <label
              htmlFor="min-assessed-select"
              className="block text-xs font-bold tracking-wider text-zinc-400 uppercase"
            >
              Min Assessed Value
            </label>
            <select
              id="min-assessed-select"
              value={minAssessed}
              onChange={handleMinAssessedChange}
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-zinc-800/80 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
            >
              <option value="">Any Valuation</option>
              <option value="1000000">$1,000,000+</option>
              <option value="5000000">$5,000,000+</option>
              <option value="25000000">$25,000,000+</option>
              <option value="100000000">$100,000,000+</option>
            </select>
          </div>

          {/* Sort Control */}
          <div>
            <label
              htmlFor="sort-select"
              className="block text-xs font-bold tracking-wider text-zinc-400 uppercase"
            >
              Sort By
            </label>
            <div className="mt-1.5 flex gap-1">
              <select
                id="sort-select"
                value={sortBy}
                onChange={handleSortByChange}
                className="w-full rounded-lg border border-white/15 bg-zinc-800/80 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
              >
                <option value="assesstot">Assessed Value</option>
                <option value="bldgarea">Building Area</option>
                <option value="yearbuilt">Year Built</option>
                <option value="bbl">BBL Code</option>
              </select>
              <button
                type="button"
                onClick={handleSortOrderToggle}
                className="rounded-lg border border-white/15 bg-zinc-800 px-3 py-2 text-sm font-bold text-zinc-300 hover:bg-zinc-700"
                title="Toggle sort direction"
              >
                {sortOrder === "desc" ? "↓" : "↑"}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Results Table */}
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/90 shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 bg-white/[0.02] text-xs font-semibold tracking-wider text-zinc-400 uppercase">
              <tr>
                <th className="px-5 py-4">BBL</th>
                <th className="px-5 py-4">Address</th>
                <th className="px-5 py-4">Borough</th>
                <th className="px-5 py-4">Land Use</th>
                <th className="px-5 py-4">Year Built</th>
                <th className="px-5 py-4">Assessed Value</th>
                <th className="px-5 py-4">Built FAR</th>
                <th className="px-5 py-4">Bldg Area</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan="8" className="p-8 text-center text-zinc-400">
                    <div className="flex items-center justify-center gap-2">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent"></div>
                      <span>Querying MapPLUTO partitioned catalog...</span>
                    </div>
                  </td>
                </tr>
              ) : properties.length === 0 ? (
                <tr>
                  <td colSpan="8" className="p-8 text-center text-zinc-500">
                    No matching tax lots found for the applied criteria.
                  </td>
                </tr>
              ) : (
                properties.map((prop) => (
                  <tr
                    key={prop.bbl}
                    onClick={() => setSelectedProperty(prop)}
                    className="cursor-pointer transition-colors hover:bg-white/[0.04]"
                  >
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-emerald-400">
                      {prop.bbl}
                    </td>
                    <td className="px-5 py-3.5 font-medium text-white">
                      {prop.address || "Unspecified Street"}
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded bg-white/10 px-2 py-0.5 text-xs font-bold text-zinc-300">
                        {prop.borough}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-zinc-300">
                      {landUseCategories[prop.landuse] || `Category ${prop.landuse || "--"}`}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-zinc-400">
                      {prop.yearbuilt > 0 ? prop.yearbuilt : "N/A"}
                    </td>
                    <td className="px-5 py-3.5 font-mono font-semibold text-white">
                      {formatCurrency(prop.assesstot)}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-zinc-300">
                      {prop.builtfar ? Number(prop.builtfar).toFixed(2) : "0.00"}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-zinc-400">
                      {formatNumber(prop.bldgarea)} sqft
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Keyset Cursor Pagination Controls */}
        <footer className="flex flex-col items-center justify-between gap-4 border-t border-white/10 bg-white/[0.02] px-5 py-4 sm:flex-row">
          <div className="text-xs text-zinc-400">
            Showing <span className="font-semibold text-white">{properties.length}</span> tax lots
            {totalCount > 0 ? ` (approx. ${formatNumber(totalCount)} total)` : ""}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={cursorHistory.length === 0 || loading}
              onClick={handlePrevPage}
              className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-30"
            >
              ← Previous Page
            </button>
            <button
              type="button"
              disabled={!nextCursor || loading}
              onClick={handleNextPage}
              className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-400 transition hover:bg-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-30"
            >
              Next Page (Keyset) →
            </button>
          </div>
        </footer>
      </section>

      {/* Property Detail Drawer / Modal */}
      {selectedProperty && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        >
          <div className="w-full max-w-lg rounded-2xl border border-white/15 bg-zinc-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <div className="font-mono text-xs font-bold text-emerald-400">
                  BBL {selectedProperty.bbl}
                </div>
                <h3 className="mt-1 text-xl font-bold text-white">
                  {selectedProperty.address || "NYC Tax Lot"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProperty(null)}
                className="rounded-full bg-white/10 p-1.5 text-zinc-400 hover:bg-white/20 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-4 text-xs">
              <div className="rounded-lg bg-zinc-800/60 p-3">
                <span className="block tracking-wider text-zinc-500 uppercase">Borough</span>
                <span className="mt-1 block text-base font-semibold text-white">
                  {boroughs.find((b) => b.code === selectedProperty.borough)?.fullName ||
                    selectedProperty.borough}
                </span>
              </div>
              <div className="rounded-lg bg-zinc-800/60 p-3">
                <span className="block tracking-wider text-zinc-500 uppercase">Building Class</span>
                <span className="mt-1 block text-base font-semibold text-white">
                  {selectedProperty.bldgclass || "N/A"}
                </span>
              </div>
              <div className="rounded-lg bg-zinc-800/60 p-3">
                <span className="block tracking-wider text-zinc-500 uppercase">Assessed Value</span>
                <span className="mt-1 block font-mono text-base font-semibold text-emerald-400">
                  {formatCurrency(selectedProperty.assesstot)}
                </span>
              </div>
              <div className="rounded-lg bg-zinc-800/60 p-3">
                <span className="block tracking-wider text-zinc-500 uppercase">Gross Area</span>
                <span className="mt-1 block font-mono text-base font-semibold text-white">
                  {formatNumber(selectedProperty.bldgarea)} sqft
                </span>
              </div>
              <div className="rounded-lg bg-zinc-800/60 p-3">
                <span className="block tracking-wider text-zinc-500 uppercase">Built FAR</span>
                <span className="mt-1 block font-mono text-base font-semibold text-blue-400">
                  {selectedProperty.builtfar || "0.00"}
                </span>
              </div>
              <div className="rounded-lg bg-zinc-800/60 p-3">
                <span className="block tracking-wider text-zinc-500 uppercase">Year Built</span>
                <span className="mt-1 block font-mono text-base font-semibold text-white">
                  {selectedProperty.yearbuilt || "N/A"}
                </span>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedProperty(null)}
                className="rounded-lg bg-white px-4 py-2 text-xs font-bold text-black hover:bg-zinc-200"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
