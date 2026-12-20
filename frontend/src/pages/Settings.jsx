import { useState } from "react";
import { Server, Brain, Trash2, CheckCircle2, AlertCircle } from "lucide-react";
import Switch from "../components/Switch";
import StatusBadge from "../components/StatusBadge";

export default function Settings({
  apiBaseUrl,
  setApiBaseUrl,
  appMode,
  setAppMode,
  recallLimit,
  setRecallLimit,
  onTestConnection,
  onClearChat
}) {
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [clearedNotice, setClearedNotice] = useState(false);

  async function handleTestConnection() {
    setTesting(true);
    setTestResult(null);
    const status = await onTestConnection();
    setTestResult(
      status === "Connected"
        ? { ok: true, text: `Connected to ${apiBaseUrl}/health` }
        : status === "Demo Mode"
        ? { ok: true, text: "Demo Mode active — live API checks paused." }
        : { ok: false, text: `Unable to reach ${apiBaseUrl}/health (Offline)` }
    );
    setTesting(false);
  }

  function handleClearHistory() {
    onClearChat();
    setClearedNotice(true);
    setTimeout(() => setClearedNotice(false), 3000);
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-[#E4E4E7] pb-4">
        <h1 className="text-2xl font-bold tracking-tight text-[#09090B]">
          Settings
        </h1>
        <p className="mt-1 text-sm text-[#71717A]">
          Configure backend connectivity, memory recall limits, and local state.
        </p>
      </div>

      {/* Section 1: Connection */}
      <section className="rounded-lg border border-[#E4E4E7] bg-white p-6">
        <div className="mb-4 flex items-center gap-2 border-b border-[#E4E4E7] pb-3">
          <Server size={17} strokeWidth={1.75} className="text-[#71717A]" />
          <h2 className="text-sm font-semibold text-[#09090B]">Connection</h2>
        </div>

        <label
          htmlFor="api-base-url"
          className="mb-1.5 block text-xs font-semibold text-[#09090B]"
        >
          API Base URL
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id="api-base-url"
            type="text"
            value={apiBaseUrl}
            onChange={(e) => setApiBaseUrl(e.target.value)}
            placeholder="/api"
            className="flex-1 rounded-md border border-[#E4E4E7] bg-[#F4F4F5]/50 px-3 py-2 font-mono text-xs text-[#09090B] focus:border-[#18181B] focus:bg-white focus:outline-none"
          />
          <button
            type="button"
            onClick={handleTestConnection}
            disabled={testing}
            className="inline-flex items-center justify-center rounded-md bg-[#18181B] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#27272A] disabled:opacity-50"
          >
            {testing ? "Testing..." : "Test Connection"}
          </button>
        </div>

        <p className="mt-2 text-xs text-[#71717A]">
          Default is <code className="font-mono text-[#09090B]">/api</code> (proxied by Vite to{" "}
          <code className="font-mono text-[#09090B]">http://127.0.0.1:8000</code>).
        </p>

        {testResult && (
          <div
            role="status"
            aria-live="polite"
            className={`mt-3 flex items-center gap-2 rounded-md border px-3 py-2 text-xs font-medium ${
              testResult.ok
                ? "border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]"
                : "border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]"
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
      </section>

      {/* Section 2: Agent & Memory */}
      <section className="rounded-lg border border-[#E4E4E7] bg-white p-6">
        <div className="mb-2 flex items-center justify-between border-b border-[#E4E4E7] pb-3">
          <div className="flex items-center gap-2">
            <Brain size={17} strokeWidth={1.75} className="text-[#71717A]" />
            <h2 className="text-sm font-semibold text-[#09090B]">
              Agent & Memory
            </h2>
          </div>
          <StatusBadge
            label={appMode === "live" ? "Live API" : "Demo Mode"}
            tone={appMode === "live" ? "live" : "demo"}
          />
        </div>

        <div className="divide-y divide-[#E4E4E7]">
          <div className="flex items-center justify-between gap-4 py-4">
            <div>
              <h3 className="text-sm font-medium text-[#09090B]">
                Live API Mode
              </h3>
              <p className="mt-0.5 text-xs text-[#71717A]">
                Toggle between live FastAPI calls and offline Demo Session mode.
              </p>
            </div>
            <Switch
              checked={appMode === "live"}
              onCheckedChange={(checked) => setAppMode(checked ? "live" : "demo")}
              ariaLabel="Toggle Live API Mode"
            />
          </div>

          <div className="flex items-center justify-between gap-4 pt-4">
            <div>
              <h3 className="text-sm font-medium text-[#09090B]">
                Recall Limit
              </h3>
              <p className="mt-0.5 text-xs text-[#71717A]">
                Maximum number of memory records displayed per recall query.
              </p>
            </div>
            <select
              aria-label="Recall Limit"
              value={recallLimit}
              onChange={(e) => setRecallLimit(Number(e.target.value))}
              className="rounded-md border border-[#E4E4E7] bg-[#F4F4F5]/50 px-3 py-1.5 font-mono text-xs text-[#09090B] focus:border-[#18181B] focus:bg-white focus:outline-none"
            >
              <option value={4}>4 records</option>
              <option value={8}>8 records</option>
              <option value={10}>10 records</option>
            </select>
          </div>
        </div>
      </section>

      {/* Section 3: State Management */}
      <section className="rounded-lg border border-[#E4E4E7] bg-white p-6">
        <div className="mb-4 flex items-center gap-2 border-b border-[#E4E4E7] pb-3">
          <Trash2 size={17} strokeWidth={1.75} className="text-[#71717A]" />
          <h2 className="text-sm font-semibold text-[#09090B]">
            State Management
          </h2>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-medium text-[#09090B]">
              Local Chat History
            </h3>
            <p className="mt-0.5 text-xs text-[#71717A]">
              Clear persisted AI Agent conversation messages from this browser.
            </p>
          </div>

          <button
            type="button"
            onClick={handleClearHistory}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-3 py-2 text-xs font-medium text-[#09090B] transition-colors hover:bg-[#F4F4F5]"
          >
            <Trash2 size={14} strokeWidth={1.75} />
            <span>Clear Local Chat History</span>
          </button>
        </div>

        {clearedNotice && (
          <div
            role="status"
            aria-live="polite"
            className="mt-3 flex items-center gap-2 rounded-md border border-[#A7F3D0] bg-[#ECFDF5] px-3 py-2 text-xs font-medium text-[#065F46]"
          >
            <CheckCircle2 size={15} strokeWidth={1.75} />
            <span>Local chat history cleared.</span>
          </div>
        )}
      </section>
    </div>
  );
}
