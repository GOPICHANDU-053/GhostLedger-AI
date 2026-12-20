import { useState, useEffect, useRef, useCallback } from "react";
import {
  LayoutDashboard,
  FolderLock,
  ShieldCheck,
  Activity,
  Settings,
  Brain,
  Lightbulb,
  Network
} from "lucide-react";

import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import Dashboard from "./pages/Dashboard";
import Memory from "./pages/Memory";
import AIAgent from "./pages/AIAgent";
import EvidenceVault from "./pages/EvidenceVault";
import IntegrityCheck from "./pages/IntegrityCheck";
import AuditTrail from "./pages/AuditTrail";
import MemoryInsights from "./pages/MemoryInsights";
import SettingsPage from "./pages/Settings";

function loadSavedChat() {
  try {
    const raw = localStorage.getItem("ghostledger_chat_history");
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function App() {
  const [active, setActive] = useState("Dashboard");
  const [searchQuery, setSearchQuery] = useState("");
  const [globalQuery, setGlobalQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [apiBaseUrl, setApiBaseUrl] = useState(
    () => localStorage.getItem("ghostledger_api_base") || "/api"
  );

  const [connectionStatus, setConnectionStatus] = useState("Checking...");
  const [refreshing, setRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [chatMessages, setChatMessages] = useState(loadSavedChat);

  const searchInputRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem("ghostledger_chat_history", JSON.stringify(chatMessages));
    } catch {
      // Ignore storage quota errors
    }
  }, [chatMessages]);

  useEffect(() => {
    localStorage.setItem("ghostledger_api_base", apiBaseUrl);
  }, [apiBaseUrl]);

  const checkBackendHealth = useCallback(async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    try {
      const response = await fetch(`${apiBaseUrl}/health`, {
        signal: controller.signal
      });
      const data = await response.json().catch(() => ({}));
      const nextStatus =
        response.ok && data.status === "healthy" ? "Connected" : "Offline";
      setConnectionStatus(nextStatus);
      return { status: nextStatus, details: data };
    } catch {
      setConnectionStatus("Offline");
      return { status: "Offline", details: null };
    } finally {
      clearTimeout(timer);
    }
  }, [apiBaseUrl]);

  useEffect(() => {
    let activeEffect = true;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    fetch(`${apiBaseUrl}/health`, { signal: controller.signal })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (activeEffect) {
          setConnectionStatus(
            res.ok && data.status === "healthy" ? "Connected" : "Offline"
          );
        }
      })
      .catch(() => {
        if (activeEffect) {
          setConnectionStatus("Offline");
        }
      })
      .finally(() => {
        clearTimeout(timer);
      });

    return () => {
      activeEffect = false;
      controller.abort();
      clearTimeout(timer);
    };
  }, [apiBaseUrl]);

  const handleRefreshData = async () => {
    setRefreshing(true);
    await checkBackendHealth();
    setRefreshKey((prev) => prev + 1);
    setRefreshing(false);
  };

  const handleClearChat = () => {
    setChatMessages([]);
    try {
      localStorage.removeItem("ghostledger_chat_history");
    } catch {
      // Ignore storage errors
    }
  };

  const handleResetSession = () => {
    handleClearChat();
    setSearchQuery("");
    setGlobalQuery("");
    setRefreshKey((prev) => prev + 1);
    checkBackendHealth();
  };

  useEffect(() => {
    const handleShortcut = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSidebarCollapsed(false);
        setTimeout(() => searchInputRef.current?.focus(), 0);
      }
      if (event.key === "Escape") {
        setSearchQuery("");
        setGlobalQuery("");
        setMobileMenuOpen(false);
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
    <div className="ambient-canvas flex h-screen w-screen overflow-hidden text-slate-700">
      <Sidebar
        menuItems={menuItems}
        active={active}
        onSelect={setActive}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchInputRef={searchInputRef}
        connectionStatus={connectionStatus}
      />

      <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        <TopBar
          active={active}
          connectionStatus={connectionStatus}
          refreshing={refreshing}
          onRefresh={handleRefreshData}
          onResetSession={handleResetSession}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          globalQuery={globalQuery}
          onGlobalQueryChange={setGlobalQuery}
          menuItems={menuItems}
          onSelectModule={setActive}
        />

        <main className="flex-1 overflow-y-auto">
          <div className="mx-auto flex min-h-full w-full max-w-6xl flex-col px-4 py-6 lg:px-8 lg:py-8">
            <div className="flex-1">
              {active === "Dashboard" ? (
                <Dashboard
                  apiBaseUrl={apiBaseUrl}
                  refreshKey={refreshKey}
                />
              ) : active === "Hindsight Memory" ? (
                <Memory
                  apiBaseUrl={apiBaseUrl}
                  refreshKey={refreshKey}
                />
              ) : active === "Memory Insights" ? (
                <MemoryInsights />
              ) : active === "AI Agent" ? (
                <AIAgent
                  apiBaseUrl={apiBaseUrl}
                  messages={chatMessages}
                  setMessages={setChatMessages}
                  onClearChat={handleClearChat}
                />
              ) : active === "Evidence Vault" ? (
                <EvidenceVault />
              ) : active === "Integrity Check" ? (
                <IntegrityCheck />
              ) : active === "Audit Trail" ? (
                <AuditTrail
                  apiBaseUrl={apiBaseUrl}
                  refreshKey={refreshKey}
                />
              ) : active === "Settings" ? (
                <SettingsPage
                  apiBaseUrl={apiBaseUrl}
                  setApiBaseUrl={setApiBaseUrl}
                  onTestConnection={checkBackendHealth}
                  onClearChat={handleClearChat}
                />
              ) : (
                <div className="rounded-2xl border border-slate-200/80 bg-white/95 p-6 shadow-xs">
                  <h1 className="text-lg font-semibold text-slate-900">{active}</h1>
                  <p className="mt-1 text-sm text-slate-500">
                    This module is being developed.
                  </p>
                </div>
              )}
            </div>

            <footer className="mt-10 border-t border-slate-200/80 pt-4 text-xs text-slate-500">
              © 2026 GhostLedger AI · Digital Evidence & Audit Trail Platform
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
