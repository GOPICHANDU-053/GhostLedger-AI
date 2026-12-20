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

const DEFAULT_CHAT_MESSAGE = [
  {
    role: "assistant",
    text: "Hello! I am GhostLedger AI. Ask me about transactions, fraud analysis, or previous incident memories. Try TXN2003."
  }
];

function loadSavedChat() {
  try {
    const raw = localStorage.getItem("ghostledger_chat_history");
    if (!raw) return DEFAULT_CHAT_MESSAGE;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_CHAT_MESSAGE;
  } catch {
    return DEFAULT_CHAT_MESSAGE;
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
  const [appMode, setAppMode] = useState(
    () => localStorage.getItem("ghostledger_app_mode") || "live"
  );
  const [recallLimit, setRecallLimit] = useState(
    () => Number(localStorage.getItem("ghostledger_recall_limit")) || 8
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

  useEffect(() => {
    localStorage.setItem("ghostledger_app_mode", appMode);
  }, [appMode]);

  useEffect(() => {
    localStorage.setItem("ghostledger_recall_limit", String(recallLimit));
  }, [recallLimit]);

  const checkBackendHealth = useCallback(async () => {
    if (appMode === "demo") {
      setConnectionStatus("Demo Mode");
      return "Demo Mode";
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);

    try {
      const response = await fetch(`${apiBaseUrl}/health`, {
        signal: controller.signal
      });
      const nextStatus = response.ok ? "Connected" : "Offline";
      setConnectionStatus(nextStatus);
      return nextStatus;
    } catch {
      setConnectionStatus("Offline");
      return "Offline";
    } finally {
      clearTimeout(timer);
    }
  }, [apiBaseUrl, appMode]);

  useEffect(() => {
    checkBackendHealth();
  }, [checkBackendHealth]);

  const handleRefreshData = async () => {
    setRefreshing(true);
    await checkBackendHealth();
    setRefreshKey((prev) => prev + 1);
    setRefreshing(false);
  };

  const handleClearChat = () => {
    setChatMessages(DEFAULT_CHAT_MESSAGE);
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
    <div className="flex h-screen w-screen overflow-hidden bg-[#F4F4F5] text-[#3F3F46]">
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
                  appMode={appMode}
                  refreshKey={refreshKey}
                />
              ) : active === "Hindsight Memory" ? (
                <Memory
                  apiBaseUrl={apiBaseUrl}
                  appMode={appMode}
                  recallLimit={recallLimit}
                  refreshKey={refreshKey}
                />
              ) : active === "Memory Insights" ? (
                <MemoryInsights />
              ) : active === "AI Agent" ? (
                <AIAgent
                  apiBaseUrl={apiBaseUrl}
                  appMode={appMode}
                  messages={chatMessages}
                  setMessages={setChatMessages}
                  onClearChat={handleClearChat}
                />
              ) : active === "Evidence Vault" ? (
                <EvidenceVault />
              ) : active === "Integrity Check" ? (
                <IntegrityCheck />
              ) : active === "Audit Trail" ? (
                <AuditTrail />
              ) : active === "Settings" ? (
                <SettingsPage
                  apiBaseUrl={apiBaseUrl}
                  setApiBaseUrl={setApiBaseUrl}
                  appMode={appMode}
                  setAppMode={setAppMode}
                  recallLimit={recallLimit}
                  setRecallLimit={setRecallLimit}
                  onTestConnection={checkBackendHealth}
                  onClearChat={handleClearChat}
                />
              ) : (
                <div className="rounded-lg border border-[#E4E4E7] bg-white p-6">
                  <h1 className="text-lg font-semibold text-[#09090B]">{active}</h1>
                  <p className="mt-1 text-sm text-[#71717A]">
                    This module is being developed.
                  </p>
                </div>
              )}
            </div>

            <footer className="mt-10 border-t border-[#E4E4E7] pt-4 text-xs text-[#71717A]">
              © 2026 GhostLedger AI · Digital Evidence & Audit Trail Platform
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
