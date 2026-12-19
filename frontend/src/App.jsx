import { useState, useEffect, useRef } from "react";
import {
  LayoutDashboard,
  FolderLock,
  ShieldCheck,
  Activity,
  Settings,
  Brain,
  Lightbulb,
  Lock,
  Bell,
  Search,
  Network
} from "lucide-react";

import Dashboard from "./pages/Dashboard";
import Memory from "./pages/Memory";
import AIAgent from "./pages/AIAgent";
import EvidenceVault from "./pages/EvidenceVault";
import IntegrityCheck from "./pages/IntegrityCheck";
import AuditTrail from "./pages/AuditTrail";
import MemoryInsights from "./pages/MemoryInsights";
import SettingsPage from "./pages/Settings";
import "./App.css";

function App() {
  const [active, setActive] = useState("Dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [globalQuery, setGlobalQuery] = useState("");
  const searchInputRef = useRef(null);

  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
      if (event.key === "Escape") {
        setSearchQuery("");
        searchInputRef.current?.blur();
      }
    };

    window.addEventListener("keydown", handleShortcut);
    return () => window.removeEventListener("keydown", handleShortcut);
  }, []);

  const menuItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "AI Agent", icon: Brain },
    { name: "Hindsight Memory", icon: Network },
    { name: "Memory Insights", icon: Lightbulb },
    { name: "Evidence Vault", icon: FolderLock },
    { name: "Integrity Check", icon: ShieldCheck },
    { name: "Audit Trail", icon: Activity },
    { name: "Settings", icon: Settings }
  ];

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">
            <Lock size={22} />
          </div>
          <div>
            <h2>GhostLedger</h2>
            <span>AI SECURITY PLATFORM</span>
          </div>
        </div>

        <div className="sidebar-search">
          <Search size={17} className="sidebar-search-icon" />
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search workspace..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search workspace modules"
          />
          {searchQuery ? (
            <button
              className="search-clear"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
            >
              ×
            </button>
          ) : (
            <span className="search-shortcut">⌘ K</span>
          )}
        </div>

        <p className="menu-label">WORKSPACE</p>

        <nav>
          {menuItems.filter((item) => item.name.toLowerCase().includes(searchQuery.toLowerCase())).map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.name}
                className={active === item.name ? "nav-item active" : "nav-item"}
                onClick={() => setActive(item.name)}
              >
                <Icon size={19} />
                {item.name}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="secure-status">
            <span className="status-dot"></span>
            SYSTEM STATUS
          </div>
          <p>GhostLedger AI v1.0</p>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace / <strong>{active}</strong>
          </div>

          <div className="top-actions">
            <div className="global-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search across GhostLedger..."
                value={globalQuery}
                onChange={(e) => setGlobalQuery(e.target.value)}
                aria-label="Global search"
              />

              {globalQuery.trim() && (
                <div className="global-search-results">
                  {menuItems.filter((item) =>
                    item.name.toLowerCase().includes(globalQuery.trim().toLowerCase())
                  ).length > 0 ? (
                    menuItems
                      .filter((item) =>
                        item.name.toLowerCase().includes(globalQuery.trim().toLowerCase())
                      )
                      .map((item) => {
                        const ResultIcon = item.icon;
                        return (
                          <button
                            key={item.name}
                            className="global-search-result"
                            onClick={() => {
                              setActive(item.name);
                              setGlobalQuery("");
                            }}
                          >
                            <ResultIcon size={17} />
                            <span>{item.name}</span>
                            <span className="result-open">Open</span>
                          </button>
                        );
                      })
                  ) : (
                    <div className="global-search-empty">
                      No matching modules found
                    </div>
                  )}
                </div>
              )}

              {globalQuery && (
                <button
                  className="global-search-clear"
                  onClick={() => setGlobalQuery("")}
                  aria-label="Clear global search"
                >
                  ×
                </button>
              )}
            </div>
            <button className="icon-button" aria-label="Notifications">
              <Bell size={19} />
            </button>
            <div className="avatar">G</div>
          </div>
        </header>

        <section className="content">
          {active === "Dashboard" ? (
            <Dashboard />
          ) : active === "Hindsight Memory" ? (
            <Memory />
          ) : active === "Memory Insights" ? (
            <MemoryInsights />
          ) : active === "AI Agent" ? (
            <AIAgent />
          ) : active === "Evidence Vault" ? (
            <EvidenceVault />
          ) : active === "Integrity Check" ? (
            <IntegrityCheck />
          ) : active === "Audit Trail" ? (
            <AuditTrail />
          ) : active === "Settings" ? (
            <SettingsPage />
          ) : (
            <div className="welcome">
              <div>
                <p className="eyebrow">GHOSTLEDGER AI WORKSPACE</p>
                <h1>{active}</h1>
                <p className="subtitle">
                  This module is being developed.
                </p>
              </div>
            </div>
          )}

          <footer>
            © 2026 GhostLedger AI · Secure Digital Evidence Intelligence
          </footer>
        </section>
      </main>
    </div>
  );
}

export default App;