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
    connectionStatus === "Connected"
      ? "connected"
      : connectionStatus === "Demo Mode"
      ? "demo"
      : "offline";

  const matchedModules = globalQuery.trim()
    ? menuItems.filter((item) =>
        item.name.toLowerCase().includes(globalQuery.trim().toLowerCase())
      )
    : [];

  return (
    <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-[#E4E4E7] bg-white px-4 lg:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#E4E4E7] bg-white text-[#09090B] hover:bg-[#F4F4F5] lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu size={16} strokeWidth={1.75} />
        </button>

        <div className="flex items-center gap-1.5 text-xs text-[#71717A] truncate">
          <span className="hidden sm:inline">Workspace</span>
          <span className="hidden sm:inline">/</span>
          <span className="font-semibold text-[#09090B] truncate">{active}</span>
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
          className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs font-medium text-[#09090B] transition-colors hover:bg-[#F4F4F5] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={14}
            strokeWidth={1.75}
            className={refreshing ? "animate-spin" : ""}
          />
          <span className="hidden sm:inline">
            {refreshing ? "Syncing..." : "Refresh Data"}
          </span>
        </button>

        <button
          type="button"
          onClick={onResetSession}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs font-medium text-[#09090B] transition-colors hover:bg-[#F4F4F5]"
        >
          <RotateCcw size={14} strokeWidth={1.75} />
          <span className="hidden sm:inline">Reset Session</span>
        </button>

        <div className="relative hidden md:flex items-center">
          <Search
            size={14}
            strokeWidth={1.75}
            className="pointer-events-none absolute left-2.5 text-[#71717A]"
          />
          <input
            type="text"
            value={globalQuery}
            onChange={(e) => onGlobalQueryChange(e.target.value)}
            placeholder="Jump to module..."
            aria-label="Jump to module"
            className="w-44 rounded-md border border-[#E4E4E7] bg-[#F4F4F5]/60 py-1.5 pr-7 pl-8 text-xs text-[#09090B] placeholder:text-[#71717A] focus:border-[#18181B] focus:bg-white focus:outline-none"
          />
          {globalQuery && (
            <button
              type="button"
              onClick={() => onGlobalQueryChange("")}
              aria-label="Clear search"
              className="absolute right-2 text-[#71717A] hover:text-[#09090B]"
            >
              <X size={13} strokeWidth={1.75} />
            </button>
          )}

          {globalQuery.trim() && (
            <div className="absolute top-full right-0 left-0 z-50 mt-1.5 rounded-lg border border-[#E4E4E7] bg-white p-1">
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
                      className="flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs text-[#09090B] hover:bg-[#F4F4F5]"
                    >
                      <span className="flex items-center gap-2">
                        <Icon size={14} strokeWidth={1.75} className="text-[#71717A]" />
                        <span>{item.name}</span>
                      </span>
                      <span className="font-mono text-[10px] text-[#71717A]">Open</span>
                    </button>
                  );
                })
              ) : (
                <div className="px-2.5 py-2 text-xs text-[#71717A]">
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
