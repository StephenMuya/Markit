import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../auth/useAuth";

export default function Sidebar({ isCollapsed, onToggleCollapse }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/");
    } catch (err) {
      console.error("Logout failed:", err);
      navigate("/");
    }
  };

  const navLinks = [
    {
      to: "/dashboard",
      end: true,
      label: "Market Pulse",
      badge: "Live",
      badgeColor: "emerald",
      icon: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
      ),
    },
    {
      to: "/dashboard/explorer",
      label: "Parcel Explorer",
      badge: "857k",
      badgeColor: "sky",
      icon: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      ),
    },
    {
      to: "/dashboard/pipeline",
      label: "Deal Pipeline",
      badge: "Deals",
      badgeColor: "purple",
      icon: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
        </svg>
      ),
    },
    {
      to: "/dashboard/assemblage",
      label: "Assemblage Studio",
      badge: "TDR",
      badgeColor: "amber",
      icon: (
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
        </svg>
      ),
    },
  ];

  return (
    <aside
      className={`relative z-30 flex flex-col justify-between border-r border-sky-400/20 bg-gradient-to-b from-[#07132e] via-[#050e24] to-[#040816] text-white transition-all duration-300 ${
        isCollapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Brand & Market Header */}
      <div>
        <div className="flex h-20 items-center justify-between border-b border-sky-400/15 px-4">
          <NavLink to="/dashboard" className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-sky-500 to-blue-600 font-black text-zinc-950 shadow-md shadow-sky-500/25">
              M
            </div>
            {!isCollapsed && (
              <div>
                <span className="font-display block text-lg font-black tracking-tight text-white">
                  Markit
                </span>
                <span className="block font-mono text-[10px] font-semibold text-sky-400 uppercase tracking-wider">
                  NYC Real Estate AI
                </span>
              </div>
            )}
          </NavLink>

          <button
            type="button"
            onClick={onToggleCollapse}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-sky-400/20 bg-[#061230] text-zinc-400 transition hover:border-sky-400/50 hover:text-white"
            title={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {isCollapsed ? "→" : "←"}
          </button>
        </div>

        {/* Live Municipal Engine Pill */}
        {!isCollapsed && (
          <div className="mx-4 my-4 rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-2.5">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              <span className="font-mono text-[11px] font-bold text-emerald-300">
                MapPLUTO 24v1 Live
              </span>
            </div>
            <p className="mt-1 text-[10px] text-zinc-400">
              857,240 tax lots indexed across all 5 boroughs.
            </p>
          </div>
        )}

        {/* Navigation items */}
        <nav className="mt-4 space-y-1.5 px-3">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? "border border-sky-400/40 bg-gradient-to-r from-sky-500/20 via-sky-400/10 to-transparent text-white shadow-sm shadow-sky-500/10"
                    : "border border-transparent text-zinc-400 hover:border-sky-400/20 hover:bg-[#07163a]/70 hover:text-zinc-200"
                }`
              }
            >
              <div className="shrink-0 text-sky-400 transition group-hover:scale-110">
                {link.icon}
              </div>
              {!isCollapsed && (
                <div className="flex flex-1 items-center justify-between">
                  <span>{link.label}</span>
                  {link.badge && (
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                        link.badgeColor === "emerald"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : link.badgeColor === "sky"
                            ? "bg-sky-500/20 text-sky-300"
                            : link.badgeColor === "purple"
                              ? "bg-purple-500/20 text-purple-300"
                              : "bg-amber-500/20 text-amber-300"
                      }`}
                    >
                      {link.badge}
                    </span>
                  )}
                </div>
              )}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* User Session Card & Logout */}
      <div className="border-t border-sky-400/15 p-3">
        {!isCollapsed && (
          <div className="mb-2.5 rounded-xl border border-sky-400/20 bg-[#061230] p-2.5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-400/20 font-mono text-xs font-bold text-sky-300">
                {user?.name ? user.name.slice(0, 2).toUpperCase() : "MK"}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-white">
                  {user?.name || "Institutional User"}
                </p>
                <p className="truncate font-mono text-[10px] text-zinc-400">
                  {user?.email || "dealmaker@markit.nyc"}
                </p>
              </div>
            </div>
            <div className="mt-2 flex items-center justify-between border-t border-sky-400/10 pt-2 text-[10px] text-sky-300 font-mono">
              <span>Enterprise Tier</span>
              <span className="rounded bg-sky-400/15 px-1.5 py-0.5 text-sky-300">Active</span>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-sky-400/20 bg-[#050e24] px-3 py-2 text-xs font-bold text-zinc-300 transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-300"
          title="Sign out of Markit"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
          </svg>
          {!isCollapsed && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
}
