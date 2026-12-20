import * as Tooltip from "@radix-ui/react-tooltip";
import clsx from "clsx";
import {
  Lock,
  Search,
  PanelLeftClose,
  PanelLeftOpen,
  X
} from "lucide-react";

export default function Sidebar({
  menuItems,
  active,
  onSelect,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  searchQuery,
  onSearchChange,
  searchInputRef,
  connectionStatus
}) {
  const statusTone =
    connectionStatus === "Connected"
      ? "bg-[#10B981]"
      : connectionStatus === "Demo Mode"
      ? "bg-[#D97706]"
      : "bg-[#DC2626]";

  const filteredItems = menuItems.filter((item) =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Tooltip.Provider delayDuration={150}>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-[#09090B]/20 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={clsx(
          "fixed inset-y-0 left-0 z-40 flex h-full shrink-0 flex-col border-r border-[#E4E4E7] bg-white transition-all duration-200 lg:static",
          collapsed ? "w-16" : "w-60",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Brand + Collapse Toggle */}
        <div
          className={clsx(
            "flex h-14 shrink-0 items-center border-b border-[#E4E4E7] px-3",
            collapsed ? "justify-center" : "justify-between"
          )}
        >
          {!collapsed && (
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="grid h-8 w-8 shrink-0 place-items-center rounded-md bg-[#18181B] text-white">
                <Lock size={16} strokeWidth={1.75} />
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold tracking-tight text-[#09090B]">
                  GhostLedger
                </div>
                <div className="truncate font-mono text-[10px] font-medium uppercase tracking-wider text-[#71717A]">
                  Audit AI
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B] lg:inline-flex"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <PanelLeftOpen size={17} strokeWidth={1.75} />
            ) : (
              <PanelLeftClose size={17} strokeWidth={1.75} />
            )}
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#71717A] hover:bg-[#F4F4F5] hover:text-[#09090B] lg:hidden"
            aria-label="Close navigation menu"
          >
            <X size={17} strokeWidth={1.75} />
          </button>
        </div>

        {/* Search Input (expanded mode) */}
        {!collapsed && (
          <div className="p-3 pb-2">
            <div className="relative flex items-center">
              <Search
                size={14}
                strokeWidth={1.75}
                className="pointer-events-none absolute left-2.5 text-[#71717A]"
              />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Filter..."
                aria-label="Filter workspace modules"
                className="w-full rounded-md border border-[#E4E4E7] bg-[#F4F4F5]/60 py-1.5 pr-10 pl-8 text-xs text-[#09090B] placeholder:text-[#71717A] focus:border-[#18181B] focus:bg-white focus:outline-none"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  aria-label="Clear filter"
                  className="absolute right-2 text-[#71717A] hover:text-[#09090B]"
                >
                  <X size={13} strokeWidth={1.75} />
                </button>
              ) : (
                <span className="pointer-events-none absolute right-2 rounded border border-[#E4E4E7] bg-white px-1 py-0.5 font-mono text-[10px] text-[#71717A]">
                  Ctrl K
                </span>
              )}
            </div>
          </div>
        )}

        {/* Navigation Links */}
        {!collapsed && (
          <div className="px-4 pt-2 pb-1 text-[10px] font-semibold tracking-wider text-[#71717A]">
            WORKSPACE
          </div>
        )}

        <nav
          aria-label="Workspace navigation"
          className={clsx(
            "flex-1 space-y-0.5 overflow-y-auto px-2 py-2",
            collapsed && "flex flex-col items-center"
          )}
        >
          {filteredItems.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.name;

            const button = (
              <button
                type="button"
                key={item.name}
                onClick={() => {
                  onSelect(item.name);
                  onCloseMobile();
                }}
                aria-label={item.name}
                className={clsx(
                  "flex items-center rounded-md text-xs font-medium transition-colors",
                  collapsed
                    ? "h-9 w-9 justify-center"
                    : "w-full gap-2.5 px-2.5 py-2 text-left",
                  isActive
                    ? "border border-[#E4E4E7] bg-[#F4F4F5] font-semibold text-[#09090B]"
                    : "border border-transparent text-[#3F3F46] hover:bg-[#F4F4F5]/70 hover:text-[#09090B]"
                )}
              >
                <Icon
                  size={17}
                  strokeWidth={1.75}
                  className={isActive ? "text-[#09090B]" : "text-[#71717A]"}
                />
                {!collapsed && <span className="truncate">{item.name}</span>}
              </button>
            );

            if (!collapsed) return button;

            return (
              <Tooltip.Root key={item.name}>
                <Tooltip.Trigger asChild>{button}</Tooltip.Trigger>
                <Tooltip.Portal>
                  <Tooltip.Content
                    side="right"
                    sideOffset={8}
                    className="z-50 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1 text-xs font-medium text-[#09090B]"
                  >
                    {item.name}
                  </Tooltip.Content>
                </Tooltip.Portal>
              </Tooltip.Root>
            );
          })}
        </nav>

        {/* Bottom Status Footer */}
        <div
          className={clsx(
            "shrink-0 border-t border-[#E4E4E7] p-3",
            collapsed && "flex justify-center"
          )}
        >
          {collapsed ? (
            <span
              className={clsx("h-2 w-2 rounded-full", statusTone)}
              title={connectionStatus}
            />
          ) : (
            <div>
              <div className="flex items-center gap-2 text-[11px] font-medium text-[#09090B]">
                <span className={clsx("h-1.5 w-1.5 rounded-full", statusTone)} />
                <span>{connectionStatus}</span>
              </div>
              <p className="mt-1 font-mono text-[11px] text-[#71717A]">
                GhostLedger v1.0
              </p>
            </div>
          )}
        </div>
      </aside>
    </Tooltip.Provider>
  );
}
