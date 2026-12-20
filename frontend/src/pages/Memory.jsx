import { useState, useEffect, useCallback } from "react";
import {
  Database,
  Search,
  Plus,
  CheckCircle2,
  AlertCircle,
  Download
} from "lucide-react";
import PageHeader from "../components/PageHeader";
import SectionCard from "../components/SectionCard";
import StatusBadge from "../components/StatusBadge";
import { SkeletonList } from "../components/SkeletonLoader";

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

export default function Memory({
  apiBaseUrl = "/api",
  refreshKey = 0
}) {
  const [liveMemories, setLiveMemories] = useState([]);
  const [liveError, setLiveError] = useState("");
  const [liveLoading, setLiveLoading] = useState(true);

  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [search, setSearch] = useState("");
  const [feedback, setFeedback] = useState(null);

  const fetchLiveMemories = useCallback(
    async (queryText, signal) => {
      setLiveLoading(true);
      setLiveError("");

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const activeSignal = signal || controller.signal;

      try {
        const q = encodeURIComponent(queryText.trim() || "GhostLedger");
        const response = await fetch(`${apiBaseUrl}/memory/recall?query=${q}`, {
          signal: activeSignal
        });

        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          throw new Error(data.detail || `Backend returned HTTP ${response.status}`);
        }

        const data = await response.json();
        const items = Array.isArray(data.memories) ? data.memories : [];
        setLiveMemories(items);
      } catch (err) {
        if (err.name === "AbortError") return;
        setLiveMemories([]);
        setLiveError(err.message || "Live recall unavailable.");
      } finally {
        clearTimeout(timer);
        setLiveLoading(false);
      }
    },
    [apiBaseUrl]
  );

  useEffect(() => {
    const controller = new AbortController();
    const debounce = setTimeout(() => {
      fetchLiveMemories(search, controller.signal);
    }, 300);

    return () => {
      clearTimeout(debounce);
      controller.abort();
    };
  }, [fetchLiveMemories, search, refreshKey]);

  async function retainMemory(e) {
    e.preventDefault();

    if (!title.trim() || !details.trim()) {
      setFeedback({
        type: "error",
        text: "Please enter both an incident title and details before submitting."
      });
      return;
    }

    setSubmitting(true);
    setFeedback(null);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10000);

    try {
      const response = await fetch(`${apiBaseUrl}/memory/retain`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          details: details.trim()
        }),
        signal: controller.signal
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.detail || `Backend returned HTTP ${response.status}`);
      }

      const savedTitle = title.trim();
      setTitle("");
      setDetails("");
      setFeedback({
        type: "success",
        text: `Retained "${savedTitle}" in Hindsight backend.`
      });
      fetchLiveMemories(search);
    } catch (err) {
      setFeedback({
        type: "error",
        text:
          err.name === "AbortError"
            ? "Request timed out while contacting Hindsight."
            : err.message || "Failed to retain memory."
      });
    } finally {
      clearTimeout(timer);
      setSubmitting(false);
    }
  }

  async function seedAuditIncidents() {
    setSeeding(true);
    setFeedback(null);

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
        setFeedback({
          type: "success",
          text: "All 4 audit incidents (AUD-2026-101 to 104) are already present in Hindsight."
        });
        setSeeding(false);
        return;
      }

      for (const entry of missing) {
        const res = await fetch(`${apiBaseUrl}/memory/retain`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: entry.title,
            details: entry.details
          })
        });
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.detail || `Failed retaining ${entry.id}`);
        }
      }

      setFeedback({
        type: "success",
        text: `Seeded ${missing.length} audit incident(s) into Hindsight Memory.`
      });
      setSearch("AUD-2026");
      fetchLiveMemories("AUD-2026");
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "Failed to seed Hindsight audit records."
      });
    } finally {
      setSeeding(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Hindsight Memory"
        description="Retain incident observations and recall live Hindsight backend records."
        badge={<StatusBadge label="Hindsight Connected" tone="live" />}
        action={
          <button
            type="button"
            onClick={seedAuditIncidents}
            disabled={seeding}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-blue-200 hover:text-slate-950 disabled:opacity-50"
          >
            <Download size={13} strokeWidth={1.75} />
            <span>{seeding ? "Seeding..." : "Load Demo Data"}</span>
          </button>
        }
      />

      {/* Retain New Memory Form Card */}
      <SectionCard
        title="Retain New Memory"
        subtitle="Store an incident note or observation directly in Hindsight."
        icon={Plus}
        headerRight={<StatusBadge label="Live Backend" tone="live" />}
      >
        <form className="space-y-4" onSubmit={retainMemory}>
          <div>
            <label
              htmlFor="memory-title"
              className="mb-1.5 block text-xs font-semibold text-slate-800"
            >
              Incident Title
            </label>
            <input
              id="memory-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={submitting}
              placeholder="e.g., AUD-2026-105 | Type: Duplicate Vendor Invoice"
              className="w-full rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-300 focus:bg-white focus:ring-2 focus:ring-blue-100 focus:outline-none disabled:opacity-60"
            />
          </div>

          <div>
            <label
              htmlFor="memory-details"
              className="mb-1.5 block text-xs font-semibold text-slate-800"
            >
              Incident Details
            </label>
            <textarea
              id="memory-details"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              disabled={submitting}
              placeholder="Summarize the transaction ID, merchant, risk indicators, and investigator notes..."
              rows={4}
              className="w-full rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-300 focus:bg-white focus:ring-2 focus:ring-blue-100 focus:outline-none disabled:opacity-60"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-medium text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-slate-800 disabled:opacity-50"
          >
            <Database size={15} strokeWidth={1.75} />
            <span>{submitting ? "Retaining..." : "Retain Memory"}</span>
          </button>

          {feedback && (
            <div
              role="status"
              aria-live="polite"
              className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                feedback.type === "error"
                  ? "border-rose-200 bg-rose-50/80 text-rose-800"
                  : "border-emerald-200 bg-emerald-50/80 text-emerald-800"
              }`}
            >
              {feedback.type === "error" ? (
                <AlertCircle size={15} strokeWidth={1.75} />
              ) : (
                <CheckCircle2 size={15} strokeWidth={1.75} />
              )}
              <span>{feedback.text}</span>
            </div>
          )}
        </form>
      </SectionCard>

      {/* Recall Panel */}
      <SectionCard
        title="Recall Memory"
        subtitle="Query live Hindsight backend records."
        icon={Search}
        headerRight={
          <button
            type="button"
            onClick={() => fetchLiveMemories(search)}
            disabled={liveLoading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 shadow-2xs transition-colors hover:border-blue-200 hover:bg-blue-50/40 disabled:opacity-50"
          >
            {liveLoading ? "Recalling..." : "Query Backend"}
          </button>
        }
      >
        <div className="space-y-5">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Enter a Hindsight recall query (e.g., AUD-2026, Apex Logistics, Verma Enterprises)..."
            aria-label="Search memories"
            className="w-full rounded-xl border border-slate-200/90 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-300 focus:bg-white focus:ring-2 focus:ring-blue-100 focus:outline-none"
          />

          <div className="space-y-3 border-t border-slate-100 pt-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Live Backend Records
              </h3>
              <StatusBadge label="Live Backend" tone="live" />
            </div>

            {liveLoading ? (
              <SkeletonList rows={2} />
            ) : liveError ? (
              <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50/80 px-3.5 py-2.5 text-xs font-medium text-rose-800">
                <AlertCircle size={15} strokeWidth={1.75} />
                <span>Backend recall unavailable: {liveError}</span>
              </div>
            ) : liveMemories.length === 0 ? (
              <p className="text-xs text-slate-500">
                No live backend records returned for this query.
              </p>
            ) : (
              <div className="space-y-2.5">
                {liveMemories.map((item, idx) => (
                  <div
                    key={`live-${idx}`}
                    className="flex items-start gap-3 rounded-xl border border-slate-200/70 bg-white p-4 shadow-sm"
                  >
                    <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-blue-100 bg-blue-50/70 text-blue-700">
                      <Database size={15} strokeWidth={1.75} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-slate-900">
                          Hindsight Record #{idx + 1}
                        </span>
                        <StatusBadge label="Live Backend" tone="live" />
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-slate-600">
                        {item}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
