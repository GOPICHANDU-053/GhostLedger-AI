import * as Tooltip from "@radix-ui/react-tooltip";
import clsx from "clsx";
import {
  ShieldCheck,
  Search,
  MessageSquare,
  Plus,
  PanelLeftClose,
  PanelLeftOpen,
  X
} from "lucide-react";

export default function Sidebar({
  menuItems,
  settingsItem,
  active,
  onSelect,
  collapsed,
  onToggleCollapse,
  onAutoExpand,
  mobileOpen,
  onCloseMobile,
  searchQuery,
  onSearchChange,
  searchInputRef,
  chatSessions = [],
  activeSessionId,
  onSelectSession,
  onNewChatSession,
  connectionStatus
}) {
  const statusTone =
    connectionStatus === "Connected" ? "bg-emerald-500" : "bg-rose-500";

  const filteredItems = menuItems.filter((item) =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const SettingsIcon = settingsItem?.icon;

  return (
    <Tooltip.Provider delayDuration={150}>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-950/15 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        onMouseEnter={() => onAutoExpand?.(true)}
        onMouseLeave={() => onAutoExpand?.(false)}
        className={clsx(
          "fixed inset-y-0 left-0 z-40 flex h-full shrink-0 flex-col border-r border-slate-200/80 bg-gradient-to-b from-white via-white to-slate-50/70 shadow-sm transition-all duration-200 lg:static",
          collapsed ? "w-16" : "w-64",
          mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Clean Ghost Ledger Logo Header + Collapse Toggle */}
        <div
          className={clsx(
            "flex h-14 shrink-0 items-center border-b border-slate-200/80 px-3",
            collapsed ? "justify-center" : "justify-between"
          )}
        >
          {!collapsed && (
            <div className="flex min-w-0 items-center gap-2.5 pl-1">
              <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-slate-950 text-white shadow-sm">
                <ShieldCheck size={16} strokeWidth={1.75} className="shrink-0" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-bold tracking-tight text-slate-950 leading-none">
                  Ghost Ledger
                </div>
                <div className="mt-1 truncate font-mono text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  Financial Audit
                </div>
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={onToggleCollapse}
            className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-950 lg:inline-flex"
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
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-950 lg:hidden"
            aria-label="Close navigation menu"
          >
            <X size={17} strokeWidth={1.75} />
          </button>
        </div>

        {/* Filter Modules (expanded) */}
        {!collapsed && (
          <div className="p-3 pb-1.5">
            <div className="relative flex items-center">
              <Search
                size={14}
                strokeWidth={1.75}
                className="pointer-events-none absolute left-3 text-slate-400"
              />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Filter modules..."
                aria-label="Filter workspace modules"
                className="w-full rounded-xl border border-slate-200/80 bg-slate-50/70 py-1.5 pr-12 pl-8 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-300 focus:bg-white focus:ring-2 focus:ring-blue-100 focus:outline-none"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => onSearchChange("")}
                  aria-label="Clear filter"
                  className="absolute right-2.5 text-slate-400 hover:text-slate-700"
                >
                  <X size={13} strokeWidth={1.75} />
                </button>
              ) : (
                <span className="pointer-events-none absolute right-2.5 rounded-md border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-400">
                  Ctrl K
                </span>
              )}
            </div>
          </div>
        )}

        {/* Scrollable Middle Area: Workspace + Chat History */}
        <div
          className={clsx(
            "flex-1 overflow-y-auto px-2.5 py-2 space-y-5",
            collapsed && "flex flex-col items-center space-y-1"
          )}
        >
          <div className={collapsed ? "w-full flex flex-col items-center" : ""}>
            {!collapsed && (
              <div className="px-2 pb-1.5 text-[10px] font-semibold tracking-widest text-slate-400">
                WORKSPACE
              </div>
            )}
            <nav
              aria-label="Workspace navigation"
              className={clsx(
                "space-y-1",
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
                      "flex items-center rounded-xl text-xs font-medium transition-all duration-200",
                      collapsed
                        ? "h-9 w-9 justify-center"
                        : "w-full gap-2.5 px-3 py-2 text-left",
                      isActive
                        ? "border border-blue-200/80 bg-gradient-to-r from-blue-50/90 to-sky-50/50 font-semibold text-slate-950 shadow-sm"
                        : "border border-transparent text-slate-600 hover:-translate-y-0.5 hover:bg-white hover:text-slate-950 hover:shadow-sm"
                    )}
                  >
                    <Icon
                      size={16}
                      strokeWidth={1.75}
                      className={isActive ? "text-blue-700" : "text-slate-400"}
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
                        className="z-50 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-900 shadow-sm"
                      >
                        {item.name}
                      </Tooltip.Content>
                    </Tooltip.Portal>
                  </Tooltip.Root>
                );
              })}
            </nav>
          </div>

          {/* Dedicated Chat History Section (expanded) */}
          {!collapsed && (
            <div>
              <div className="flex items-center justify-between px-2 pb-1.5">
                <span className="text-[10px] font-semibold tracking-widest text-slate-400">
                  CHAT HISTORY
                </span>
                <button
                  type="button"
                  onClick={() => {
                    onNewChatSession();
                    onCloseMobile();
                  }}
                  title="New audit session"
                  aria-label="New audit session"
                  className="rounded-md p-0.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-900"
                >
                  <Plus size={13} strokeWidth={2} />
                </button>
              </div>

              {chatSessions.length === 0 ? (
                <p className="px-2.5 py-1.5 text-[11px] text-slate-400">
                  No previous audit sessions
                </p>
              ) : (
                <div className="space-y-1">
                  {chatSessions.slice(0, 8).map((session) => {
                    const isCurrent =
                      active === "AI Agent" && activeSessionId === session.id;
                    return (
                      <button
                        type="button"
                        key={session.id}
                        onClick={() => {
                          onSelectSession(session.id);
                          onCloseMobile();
                        }}
                        className={clsx(
                          "flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs transition-all duration-200",
                          isCurrent
                            ? "border border-blue-200/80 bg-blue-50/70 font-medium text-slate-950 shadow-sm"
                            : "border border-transparent text-slate-600 hover:-translate-y-0.5 hover:bg-white hover:text-slate-950 hover:shadow-sm"
                        )}
                      >
                        <MessageSquare
                          size={13}
                          strokeWidth={1.75}
                          className={
                            isCurrent ? "shrink-0 text-blue-700" : "shrink-0 text-slate-400"
                          }
                        />
                        <span className="truncate">{session.title}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Settings strictly pinned at the very bottom (mt-auto) */}
        <div
          className={clsx(
            "mt-auto shrink-0 border-t border-slate-200/80 p-2.5 space-y-2",
            collapsed && "flex flex-col items-center"
          )}
        >
          {settingsItem && (
            <button
              type="button"
              onClick={() => {
                onSelect(settingsItem.name);
                onCloseMobile();
              }}
              aria-label={settingsItem.name}
              className={clsx(
                "flex items-center rounded-xl text-xs font-medium transition-all duration-200",
                collapsed
                  ? "h-9 w-9 justify-center"
                  : "w-full gap-2.5 px-3 py-2 text-left",
                active === settingsItem.name
                  ? "border border-blue-200/80 bg-gradient-to-r from-blue-50/90 to-sky-50/50 font-semibold text-slate-950 shadow-sm"
                  : "border border-transparent text-slate-600 hover:-translate-y-0.5 hover:bg-white hover:text-slate-950 hover:shadow-sm"
              )}
            >
              {SettingsIcon && (
                <SettingsIcon
                  size={16}
                  strokeWidth={1.75}
                  className={
                    active === settingsItem.name ? "text-blue-700" : "text-slate-400"
                  }
                />
              )}
              {!collapsed && <span>{settingsItem.name}</span>}
            </button>
          )}

          {collapsed ? (
            <span
              className={clsx("h-2 w-2 rounded-full", statusTone)}
              title={connectionStatus}
            />
          ) : (
            <div className="flex items-center justify-between px-3 pt-1 text-[11px] text-slate-500">
              <span className="flex items-center gap-1.5 font-medium text-slate-700">
                <span className={clsx("h-1.5 w-1.5 rounded-full", statusTone)} />
                {connectionStatus}
              </span>
              <span className="font-mono text-[10px] text-slate-400">v1.0</span>
            </div>
          )}
        </div>
      </aside>
    </Tooltip.Provider>
  );
}
