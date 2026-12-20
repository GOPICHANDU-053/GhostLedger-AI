import { Menu, RefreshCw, RotateCcw, Search, X } from "lucide-react";
import StatusBadge from "./StatusBadge";

export default function TopBar({
  active,
  connectionStatus,
  refreshing,
  onRefresh,
  onResetSession,
  onOpenMobileMenu,
  globalQuery,
  onGlobalQueryChange,
  menuItems,
  onSelectModule
}) {
  const statusTone =
    connectionStatus === "Connected" ? "connected" : "offline";

  const matchedModules = globalQuery.trim()
    ? menuItems.filter((item) =>
        item.name.toLowerCase().includes(globalQuery.trim().toLowerCase())
      )
    : [];

  return (
    <header className="flex h-15 shrink-0 items-center justify-between gap-3 border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-800 hover:bg-slate-50 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu size={16} strokeWidth={1.75} />
        </button>

        <div className="flex items-center gap-1.5 truncate text-xs text-slate-500">
          <span className="hidden sm:inline">Workspace</span>
          <span className="hidden sm:inline">/</span>
          <span className="truncate font-semibold text-slate-950">{active}</span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div role="status" aria-live="polite">
          <StatusBadge label={connectionStatus} tone={statusTone} />
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-blue-200 hover:bg-blue-50/40 hover:text-slate-950 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={13}
            strokeWidth={1.75}
            className={refreshing ? "animate-spin text-blue-600" : "text-slate-500"}
          />
          <span className="hidden sm:inline">
            {refreshing ? "Syncing..." : "Refresh Data"}
          </span>
        </button>

        <button
          type="button"
          onClick={onResetSession}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-950"
        >
          <RotateCcw size={13} strokeWidth={1.75} className="text-slate-500" />
          <span className="hidden sm:inline">Reset Session</span>
        </button>

        <div className="relative hidden items-center md:flex">
          <Search
            size={14}
            strokeWidth={1.75}
            className="pointer-events-none absolute left-3 text-slate-400"
          />
          <input
            type="text"
            value={globalQuery}
            onChange={(e) => onGlobalQueryChange(e.target.value)}
            placeholder="Jump to module..."
            aria-label="Jump to module"
            className="w-44 rounded-xl border border-slate-200/80 bg-slate-50/70 py-1.5 pr-7 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-300 focus:bg-white focus:ring-2 focus:ring-blue-100 focus:outline-none"
          />
          {globalQuery && (
            <button
              type="button"
              onClick={() => onGlobalQueryChange("")}
              aria-label="Clear search"
              className="absolute right-2.5 text-slate-400 hover:text-slate-700"
            >
              <X size={13} strokeWidth={1.75} />
            </button>
          )}

          {globalQuery.trim() && (
            <div className="absolute top-full right-0 left-0 z-50 mt-1.5 rounded-xl border border-slate-200/90 bg-white p-1.5">
              {matchedModules.length > 0 ? (
                matchedModules.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      type="button"
                      key={item.name}
                      onClick={() => {
                        onSelectModule(item.name);
                        onGlobalQueryChange("");
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs text-slate-800 hover:bg-blue-50/60"
                    >
                      <span className="flex items-center gap-2">
                        <Icon size={14} strokeWidth={1.75} className="text-slate-400" />
                        <span>{item.name}</span>
                      </span>
                      <span className="font-mono text-[10px] text-slate-400">Open</span>
                    </button>
                  );
                })
              ) : (
                <div className="px-2.5 py-2 text-xs text-slate-500">
                  No matching modules
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
