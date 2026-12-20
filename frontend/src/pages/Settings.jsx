import { useState } from "react";
import {
  Palette,
  Server,
  Database,
  Sliders,
  Trash2,
  Download,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import PageHeader from "../components/PageHeader";
import SectionCard from "../components/SectionCard";
import StatusBadge from "../components/StatusBadge";
import Switch from "../components/Switch";

const AUDIT_SEED_ENTRIES = [
  {
    id: "AUD-2026-101",
    title: "AUD-2026-101 | Type: Duplicate Invoice",
    details:
      "Flagged duplicate vendor payout of ₹1,45,000 to Apex Logistics (Invoice #AL-8821) processed twice within 48 hours on Dec 10 and Dec 12, 2026. Second payment held for CFO sign-off."
  },
  {
    id: "AUD-2026-102",
    title: "AUD-2026-102 | Type: After-Hours Wire Transfer",
    details:
      "Unusual offshore wire transfer of ₹4,80,000 initiated at 11:42 PM IST on Dec 14, 2026 by account ID 'ops_mgr_04' outside standard approval windows. Missing secondary MFA verification log."
  },
  {
    id: "AUD-2026-103",
    title: "AUD-2026-103 | Type: Policy Threshold Breach",
    details:
      "Petty cash reimbursement of ₹28,500 approved under marketing budget without GST receipt attachment on Dec 16, 2026. Exceeds the ₹15,000 automated approval limit."
  },
  {
    id: "AUD-2026-104",
    title: "AUD-2026-104 | Type: Resolved Reconciliation",
    details:
      "Q4 bank statement mismatch of ₹62,300 traced to a delayed NEFT settlement from client 'Verma Enterprises' on Dec 18, 2026. Cleared and matched against Ledger #GL-409."
  }
];

export default function Settings({
  apiBaseUrl,
  setApiBaseUrl,
  healthDetails,
  onTestConnection,
  onClearChat,
  theme,
  setTheme,
  accent,
  setAccent,
  compactView,
  setCompactView,
  fontSize,
  setFontSize
}) {
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [clearedNotice, setClearedNotice] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [seedNotice, setSeedNotice] = useState(null);

  async function handleTestConnection() {
    setTesting(true);
    setTestResult(null);
    const { status, details } = await onTestConnection();
    const groqState = details?.services?.groq?.status || "unknown";
    const hindsightState = details?.services?.hindsight?.status || "unknown";

    setTestResult(
      status === "Connected"
        ? {
            ok: true,
            text: `Connected to ${apiBaseUrl}/health · Groq: ${groqState} · Hindsight: ${hindsightState}`
          }
        : {
            ok: false,
            text: `Health check failed (${apiBaseUrl}/health) · Groq: ${groqState} · Hindsight: ${hindsightState}`
          }
    );
    setTesting(false);
  }

  function handleClearHistory() {
    onClearChat();
    setClearedNotice(true);
    setTimeout(() => setClearedNotice(false), 3000);
  }

  async function handleSeedData() {
    setSeeding(true);
    setSeedNotice(null);
    try {
      const checkRes = await fetch(
        `${apiBaseUrl}/memory/recall?query=${encodeURIComponent("AUD-2026")}`
      );
      const checkData = checkRes.ok ? await checkRes.json().catch(() => ({})) : {};
      const existingText = (checkData.memories || []).join("\n");
      const missing = AUDIT_SEED_ENTRIES.filter(
        (entry) => !existingText.includes(entry.id)
      );

      if (missing.length === 0) {
        setSeedNotice({
          ok: true,
          text: "All 4 audit incidents (AUD-2026-101 to 104) are already in Hindsight."
        });
        setSeeding(false);
        return;
      }

      for (const entry of missing) {
        const res = await fetch(`${apiBaseUrl}/memory/retain`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: entry.title, details: entry.details })
        });
        if (!res.ok) {
          const err = await res.json().catch(() => ({}));
          throw new Error(err.detail || `Failed retaining ${entry.id}`);
        }
      }

      setSeedNotice({
        ok: true,
        text: `Loaded ${missing.length} audit incident(s) into Hindsight Memory.`
      });
    } catch (err) {
      setSeedNotice({
        ok: false,
        text: err.message || "Failed to load Hindsight audit data."
      });
    } finally {
      setSeeding(false);
    }
  }

  const groqStatus = healthDetails?.services?.groq?.status || "unknown";
  const hindsightStatus = healthDetails?.services?.hindsight?.status || "unknown";
  const dbStatus = healthDetails?.services?.database?.status || "unknown";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Customize appearance, inspect live service health, and manage chat & memory."
      />

      {/* 1. Appearance / Theme */}
      <SectionCard title="Appearance" icon={Palette}>
        <div className="divide-y divide-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4">
            <div>
              <h3 className="text-sm font-medium text-slate-900">Theme</h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Choose Light, Dark, or follow your operating system preference.
              </p>
            </div>
            <div className="inline-flex rounded-xl border border-slate-200/80 bg-slate-50 p-1">
              {["light", "dark", "system"].map((opt) => (
                <button
                  type="button"
                  key={opt}
                  onClick={() => setTheme(opt)}
                  className={`rounded-lg px-3 py-1 text-xs font-medium capitalize transition-colors ${
                    theme === opt
                      ? "bg-slate-950 text-white shadow-xs"
                      : "text-slate-600 hover:text-slate-950"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
            <div>
              <h3 className="text-sm font-medium text-slate-900">Accent Color</h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Subtle highlight color for active indicators and focus states.
              </p>
            </div>
            <div className="flex items-center gap-2">
              {[
                { name: "Slate", value: "#0f172a" },
                { name: "Blue", value: "#2563eb" },
                { name: "Emerald", value: "#059669" },
                { name: "Amber", value: "#d97706" }
              ].map((item) => (
                <button
                  type="button"
                  key={item.name}
                  onClick={() => setAccent(item.value)}
                  aria-label={`${item.name} accent`}
                  title={item.name}
                  className={`h-6 w-6 rounded-full border-2 transition-transform ${
                    accent === item.value
                      ? "scale-110 border-slate-950 ring-2 ring-slate-300"
                      : "border-white shadow-xs"
                  }`}
                  style={{ backgroundColor: item.value }}
                />
              ))}
            </div>
          </div>
        </div>
      </SectionCard>

      {/* 2. API & Connection Status Overview */}
      <SectionCard title="API & Connection Status" icon={Server}>
        <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5">
            <span className="text-xs font-medium text-slate-600">Database</span>
            <StatusBadge
              label={dbStatus === "connected" ? "Connected" : dbStatus}
              tone={dbStatus === "connected" ? "connected" : "offline"}
            />
          </div>
          <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5">
            <span className="text-xs font-medium text-slate-600">Groq LLM</span>
            <StatusBadge
              label={groqStatus === "connected" ? "Connected" : groqStatus}
              tone={groqStatus === "connected" ? "connected" : "offline"}
            />
          </div>
          <div className="flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50/60 px-3.5 py-2.5">
            <span className="text-xs font-medium text-slate-600">Hindsight</span>
            <StatusBadge
              label={hindsightStatus === "connected" ? "Connected" : hindsightStatus}
              tone={hindsightStatus === "connected" ? "connected" : "offline"}
            />
          </div>
        </div>

        <label
          htmlFor="api-base-url"
          className="mb-1.5 block text-xs font-semibold text-slate-800"
        >
          API Base URL
        </label>
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <input
            id="api-base-url"
            type="text"
            value={apiBaseUrl}
            onChange={(e) => setApiBaseUrl(e.target.value)}
            placeholder="/api"
            className="flex-1 rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2 font-mono text-xs text-slate-900 focus:border-blue-300 focus:bg-white focus:ring-2 focus:ring-blue-100 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleTestConnection}
            disabled={testing}
            className="inline-flex items-center justify-center rounded-xl bg-slate-950 px-4 py-2 text-xs font-medium text-white shadow-sm transition-colors hover:bg-slate-800 disabled:opacity-50"
          >
            {testing ? "Testing..." : "Test Connection"}
          </button>
        </div>

        {testResult && (
          <div
            role="status"
            aria-live="polite"
            className={`mt-3 flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
              testResult.ok
                ? "border-emerald-200 bg-emerald-50/80 text-emerald-800"
                : "border-rose-200 bg-rose-50/80 text-rose-800"
            }`}
          >
            {testResult.ok ? (
              <CheckCircle2 size={15} strokeWidth={1.75} />
            ) : (
              <AlertCircle size={15} strokeWidth={1.75} />
            )}
            <span>{testResult.text}</span>
          </div>
        )}
      </SectionCard>

      {/* 3. Chat & Memory Controls */}
      <SectionCard title="Chat & Memory Controls" icon={Database}>
        <div className="divide-y divide-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4">
            <div>
              <h3 className="text-sm font-medium text-slate-900">
                Clear Chat History
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Remove persisted AI Agent messages from browser storage.
              </p>
            </div>
            <button
              type="button"
              onClick={handleClearHistory}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 shadow-2xs transition-colors hover:bg-slate-50"
            >
              <Trash2 size={14} strokeWidth={1.75} className="text-slate-500" />
              <span>Clear Chat History</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4">
            <div>
              <h3 className="text-sm font-medium text-slate-900">
                Load Demo Hindsight Data
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Safely seed the 4 sample audit incidents (AUD-2026-101 to 104) if missing.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSeedData}
              disabled={seeding}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 shadow-2xs transition-colors hover:bg-slate-50 disabled:opacity-50"
            >
              <Download size={14} strokeWidth={1.75} className="text-slate-500" />
              <span>{seeding ? "Seeding..." : "Load Demo Data"}</span>
            </button>
          </div>
        </div>

        {clearedNotice && (
          <div
            role="status"
            aria-live="polite"
            className="mt-3 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2.5 text-xs font-medium text-emerald-800"
          >
            <CheckCircle2 size={15} strokeWidth={1.75} />
            <span>Local chat history cleared.</span>
          </div>
        )}

        {seedNotice && (
          <div
            role="status"
            aria-live="polite"
            className={`mt-3 flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
              seedNotice.ok
                ? "border-emerald-200 bg-emerald-50/80 text-emerald-800"
                : "border-rose-200 bg-rose-50/80 text-rose-800"
            }`}
          >
            {seedNotice.ok ? (
              <CheckCircle2 size={15} strokeWidth={1.75} />
            ) : (
              <AlertCircle size={15} strokeWidth={1.75} />
            )}
            <span>{seedNotice.text}</span>
          </div>
        )}
      </SectionCard>

      {/* 4. General Preferences */}
      <SectionCard title="General Preferences" icon={Sliders}>
        <div className="divide-y divide-slate-100">
          <div className="flex items-center justify-between gap-4 pb-4">
            <div>
              <h3 className="text-sm font-medium text-slate-900">
                Compact View
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Reduce card and list spacing for denser audit tables.
              </p>
            </div>
            <Switch
              checked={compactView}
              onCheckedChange={setCompactView}
              ariaLabel="Toggle Compact View"
            />
          </div>

          <div className="flex items-center justify-between gap-4 pt-4">
            <div>
              <h3 className="text-sm font-medium text-slate-900">Font Size</h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Adjust base UI text scale across workspace views.
              </p>
            </div>
            <select
              aria-label="Font Size"
              value={fontSize}
              onChange={(e) => setFontSize(e.target.value)}
              className="rounded-xl border border-slate-200/90 bg-slate-50/70 px-3 py-1.5 text-xs text-slate-900 focus:border-blue-300 focus:bg-white focus:ring-2 focus:ring-blue-100 focus:outline-none"
            >
              <option value="default">Default (14px)</option>
              <option value="comfortable">Comfortable (16px)</option>
            </select>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
