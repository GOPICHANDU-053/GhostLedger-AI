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

function loadSavedSessions() {
  try {
    const raw = localStorage.getItem("ghostledger_chat_sessions");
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
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 1100
  );
  const [sidebarManualOverride, setSidebarManualOverride] = useState(false);

  const [apiBaseUrl, setApiBaseUrl] = useState(
    () => localStorage.getItem("ghostledger_api_base") || "/api"
  );
  const [theme, setTheme] = useState(
    () => localStorage.getItem("ghostledger_theme") || "light"
  );
  const [accent, setAccent] = useState(
    () => localStorage.getItem("ghostledger_accent") || "#0f172a"
  );
  const [compactView, setCompactView] = useState(
    () => localStorage.getItem("ghostledger_compact") === "true"
  );
  const [fontSize, setFontSize] = useState(
    () => localStorage.getItem("ghostledger_font_size") || "default"
  );

  const [connectionStatus, setConnectionStatus] = useState("Checking...");
  const [healthDetails, setHealthDetails] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const [chatMessages, setChatMessages] = useState(loadSavedChat);
  const [chatSessions, setChatSessions] = useState(loadSavedSessions);
  const [activeSessionId, setActiveSessionId] = useState(() => `session-${Date.now()}`);

  const searchInputRef = useRef(null);

  useEffect(() => {
    localStorage.setItem("ghostledger_theme", theme);
    const root = document.documentElement;
    const media = window.matchMedia("(prefers-color-scheme: dark)");

    const applyTheme = () => {
      if (theme === "dark") {
        root.classList.add("dark");
      } else if (theme === "light") {
        root.classList.remove("dark");
      } else {
        root.classList.toggle("dark", media.matches);
      }
    };

    applyTheme();
    media.addEventListener("change", applyTheme);
    return () => media.removeEventListener("change", applyTheme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("ghostledger_accent", accent);
    document.documentElement.style.setProperty("--accent-color", accent);
  }, [accent]);

  useEffect(() => {
    localStorage.setItem("ghostledger_compact", String(compactView));
  }, [compactView]);

  useEffect(() => {
    localStorage.setItem("ghostledger_font_size", fontSize);
    document.documentElement.style.fontSize =
      fontSize === "comfortable" ? "17px" : "";
  }, [fontSize]);

  useEffect(() => {
    try {
      localStorage.setItem("ghostledger_chat_history", JSON.stringify(chatMessages));
    } catch {
      // Ignore storage quota errors
    }
  }, [chatMessages]);

  useEffect(() => {
    try {
      localStorage.setItem("ghostledger_chat_sessions", JSON.stringify(chatSessions));
    } catch {
      // Ignore storage quota errors
    }
  }, [chatSessions]);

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
      setHealthDetails(data);
      return { status: nextStatus, details: data };
    } catch {
      setConnectionStatus("Offline");
      setHealthDetails(null);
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
          setHealthDetails(data);
        }
      })
      .catch(() => {
        if (activeEffect) {
          setConnectionStatus("Offline");
          setHealthDetails(null);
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

  const archiveCurrentSession = useCallback(() => {
    const firstUserMsg = chatMessages.find((m) => m.role === "user");
    if (!firstUserMsg) return;

    const title =
      firstUserMsg.text.length > 34
        ? `${firstUserMsg.text.slice(0, 34)}...`
        : firstUserMsg.text;

    setChatSessions((prev) => {
      const filtered = prev.filter((s) => s.id !== activeSessionId);
      return [
        {
          id: activeSessionId,
          title,
          messages: chatMessages,
          updatedAt: new Date().toLocaleTimeString()
        },
        ...filtered
      ].slice(0, 12);
    });
  }, [activeSessionId, chatMessages]);

  const handleRefreshData = async () => {
    setRefreshing(true);
    await checkBackendHealth();
    setRefreshKey((prev) => prev + 1);
    setRefreshing(false);
  };

  const handleClearChat = () => {
    archiveCurrentSession();
    setActiveSessionId(`session-${Date.now()}`);
    setChatMessages([]);
    try {
      localStorage.removeItem("ghostledger_chat_history");
    } catch {
      // Ignore storage errors
    }
  };

  const handleSelectSession = (sessionId) => {
    const found = chatSessions.find((s) => s.id === sessionId);
    if (!found) return;
    archiveCurrentSession();
    setActiveSessionId(found.id);
    setChatMessages(found.messages || []);
    setActive("AI Agent");
  };

  const handleNewChatSession = () => {
    handleClearChat();
    setActive("AI Agent");
  };

  const handleResetSession = () => {
    handleClearChat();
    setSearchQuery("");
    setGlobalQuery("");
    setRefreshKey((prev) => prev + 1);
    checkBackendHealth();
  };

  useEffect(() => {
    const handleResize = () => {
      if (sidebarManualOverride) return;
      setSidebarCollapsed(window.innerWidth < 1100);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [sidebarManualOverride]);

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
    { name: "Audit Trail", icon: Activity }
  ];

  const settingsItem = { name: "Settings", icon: Settings };
  const allSearchableItems = [...menuItems, settingsItem];

  return (
    <div className="ambient-canvas flex h-screen w-screen overflow-hidden text-slate-700">
      <Sidebar
        menuItems={menuItems}
        settingsItem={settingsItem}
        active={active}
        onSelect={setActive}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => {
          setSidebarManualOverride(true);
          setSidebarCollapsed((c) => !c);
        }}
        onAutoExpand={(expand) => {
          if (!sidebarManualOverride && window.innerWidth < 1100) {
            setSidebarCollapsed(!expand);
          }
        }}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchInputRef={searchInputRef}
        chatSessions={chatSessions}
        activeSessionId={activeSessionId}
        onSelectSession={handleSelectSession}
        onNewChatSession={handleNewChatSession}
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
          menuItems={allSearchableItems}
          onSelectModule={setActive}
        />

        {active === "AI Agent" ? (
          <main className="flex-1 overflow-hidden">
            <AIAgent
              apiBaseUrl={apiBaseUrl}
              messages={chatMessages}
              setMessages={setChatMessages}
              onClearChat={handleClearChat}
            />
          </main>
        ) : (
          <main className="flex-1 overflow-y-auto">
            <div
              className={`flex min-h-full w-full flex-col ${
                compactView ? "px-4 py-4 lg:px-6 lg:py-5" : "px-5 py-6 lg:px-8 lg:py-7"
              }`}
            >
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
                    healthDetails={healthDetails}
                    onTestConnection={checkBackendHealth}
                    onClearChat={handleClearChat}
                    theme={theme}
                    setTheme={setTheme}
                    accent={accent}
                    setAccent={setAccent}
                    compactView={compactView}
                    setCompactView={setCompactView}
                    fontSize={fontSize}
                    setFontSize={setFontSize}
                  />
                ) : (
                  <div className="rounded-2xl border border-slate-200/80 bg-white/95 p-6 shadow-sm">
                    <h1 className="text-lg font-semibold text-slate-900">{active}</h1>
                    <p className="mt-1 text-sm text-slate-500">
                      This module is being developed.
                    </p>
                  </div>
                )}
              </div>

              <footer className="mt-10 border-t border-slate-200/80 pt-4 text-xs text-slate-500">
                © 2026 Ghost Ledger · Digital Evidence & Financial Audit Platform
              </footer>
            </div>
          </main>
        )}
      </div>
    </div>
  );
}

export default App;
