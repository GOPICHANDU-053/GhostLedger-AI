import { useState } from "react";
import { Server, Trash2, CheckCircle2, AlertCircle } from "lucide-react";
import PageHeader from "../components/PageHeader";
import SectionCard from "../components/SectionCard";

export default function Settings({
  apiBaseUrl,
  setApiBaseUrl,
  onTestConnection,
  onClearChat
}) {
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [clearedNotice, setClearedNotice] = useState(false);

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

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Configure backend connectivity and local browser state."
      />

      {/* Section 1: Connection */}
      <SectionCard title="Connection" icon={Server}>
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
            className="inline-flex items-center justify-center rounded-xl bg-slate-950 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-50"
          >
            {testing ? "Testing..." : "Test Connection"}
          </button>
        </div>

        <p className="mt-2.5 text-xs text-slate-500">
          Default is <code className="font-mono text-slate-800">/api</code> (proxied by Vite to{" "}
          <code className="font-mono text-slate-800">http://127.0.0.1:8000</code>).
        </p>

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

      {/* Section 2: State Management */}
      <SectionCard title="State Management" icon={Trash2}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h3 className="text-sm font-medium text-slate-900">
              Local Chat History
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Clear persisted AI Agent conversation messages from this browser.
            </p>
          </div>

          <button
            type="button"
            onClick={handleClearHistory}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50"
          >
            <Trash2 size={14} strokeWidth={1.75} className="text-slate-500" />
            <span>Clear Local Chat History</span>
          </button>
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
      </SectionCard>
    </div>
  );
}
