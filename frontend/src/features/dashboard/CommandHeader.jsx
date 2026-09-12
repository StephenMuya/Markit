import { useState, useEffect, useRef } from "react";
import { boroughs } from "../../data/siteContent";
import { mockPropertiesCatalog } from "../../data/mockDashboardData";

export default function CommandHeader({
  selectedBorough,
  onBoroughSelect,
  onSelectProperty,
  onOpenNewDealModal,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const searchRef = useRef(null);

  // Filter matching parcels for instant omni-search dropdown
  const filteredSuggestions = searchQuery.trim()
    ? mockPropertiesCatalog.filter(
        (p) =>
          p.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.bbl.includes(searchQuery.trim()) ||
          (p.ownername && p.ownername.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    : [];

  // Keyboard shortcut: Ctrl + K or / to focus search
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === "Escape") {
        setIsOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-sky-400/20 bg-[#060e22]/90 px-6 backdrop-blur-xl">
      {/* Omni-search bar */}
      <div className="relative w-full max-w-lg">
        <div className="relative flex items-center">
          <svg
            className="pointer-events-none absolute left-3.5 h-4 w-4 text-sky-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            ref={searchRef}
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setIsOpen(true);
            }}
            onFocus={() => setIsOpen(true)}
            placeholder="Omni-Search by BBL, Address, or Owner (e.g., 383 Madison, 1012830001)..."
            className="w-full rounded-2xl border border-sky-400/25 bg-[#050e24] py-2.5 pr-14 pl-10 text-xs text-white placeholder-zinc-500 outline-none transition focus:border-sky-400 focus:ring-1 focus:ring-sky-400/40"
          />
          <span className="pointer-events-none absolute right-3 rounded border border-sky-400/20 bg-[#071536] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
            Ctrl+K
          </span>
        </div>

        {/* Omni-search Auto-Complete Dropdown */}
        {isOpen && filteredSuggestions.length > 0 && (
          <div className="absolute top-full left-0 mt-2 w-full overflow-hidden rounded-2xl border border-sky-400/30 bg-[#07132e] shadow-2xl shadow-sky-950/80 backdrop-blur-xl">
            <div className="border-b border-sky-400/15 px-3.5 py-2 font-mono text-[10px] font-bold text-sky-400 uppercase tracking-wider">
              Matching NYC Tax Lots ({filteredSuggestions.length})
            </div>
            <div className="max-h-72 overflow-y-auto divide-y divide-sky-400/10">
              {filteredSuggestions.map((prop) => (
                <button
                  key={prop.bbl}
                  type="button"
                  onClick={() => {
                    onSelectProperty(prop);
                    setIsOpen(false);
                    setSearchQuery("");
                  }}
                  className="flex w-full items-center justify-between px-3.5 py-2.5 text-left transition hover:bg-sky-400/10"
                >
                  <div>
                    <p className="text-xs font-bold text-white">{prop.address}</p>
                    <p className="font-mono text-[10px] text-zinc-400">
                      BBL {prop.bbl} • {prop.borough} • Built FAR {prop.builtfar}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-bold text-sky-300">
                    ${(prop.assesstot / 1000000).toFixed(1)}M
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 5-Borough Quick Switcher Pills */}
      <div className="hidden items-center gap-1.5 rounded-2xl border border-sky-400/25 bg-[#050e24] p-1.5 lg:flex">
        <button
          type="button"
          onClick={() => onBoroughSelect("")}
          className={`rounded-xl px-3 py-1 text-xs font-bold transition ${
            selectedBorough === ""
              ? "bg-gradient-to-r from-sky-400 to-blue-500 text-zinc-950 shadow-sm"
              : "text-zinc-400 hover:text-white"
          }`}
        >
          All 5 Boroughs
        </button>
        {boroughs.map((b) => (
          <button
            key={b.code}
            type="button"
            onClick={() => onBoroughSelect(b.code)}
            className={`rounded-xl px-3 py-1 text-xs font-bold transition ${
              selectedBorough === b.code
                ? "bg-gradient-to-r from-sky-400 to-blue-500 text-zinc-950 shadow-sm"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            {b.name} ({b.code})
          </button>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenNewDealModal}
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-sky-400 to-blue-500 px-4 py-2 text-xs font-extrabold text-zinc-950 shadow-md shadow-sky-500/20 transition hover:from-sky-300 hover:to-blue-400"
        >
          <span>+</span>
          <span>New Deal Dossier</span>
        </button>
      </div>
    </header>
  );
}
