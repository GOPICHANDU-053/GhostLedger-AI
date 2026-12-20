import { useState, useEffect, useCallback } from "react";
import {
  Database,
  Search,
  Clock,
  Plus,
  ShieldCheck,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import StatusBadge from "../components/StatusBadge";
import { SkeletonList } from "../components/SkeletonLoader";

export default function Memory({
  apiBaseUrl = "/api",
  appMode = "live",
  recallLimit = 8,
  refreshKey = 0
}) {
  const [memories, setMemories] = useState([]);
  const [liveMemories, setLiveMemories] = useState([]);
  const [liveError, setLiveError] = useState("");
  const [liveLoading, setLiveLoading] = useState(false);

  const [title, setTitle] = useState("");
  const [details, setDetails] = useState("");
  const [search, setSearch] = useState("");
  const [feedback, setFeedback] = useState(null);

  const fetchLiveMemories = useCallback(
    async (queryText) => {
      if (appMode === "demo") {
        setLiveMemories([]);
        setLiveError("");
        return;
      }

      setLiveLoading(true);
      setLiveError("");

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 6000);

      try {
        const q = encodeURIComponent(queryText.trim() || "GhostLedger");
        const response = await fetch(`${apiBaseUrl}/memory/recall?query=${q}`, {
          signal: controller.signal
        });

        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          throw new Error(data.detail || `Backend returned HTTP ${response.status}`);
        }

        const data = await response.json();
        const items = Array.isArray(data.memories)
          ? data.memories.slice(0, recallLimit)
          : [];
        setLiveMemories(items);
      } catch (err) {
        setLiveMemories([]);
        setLiveError(err.message || "Live recall unavailable.");
      } finally {
        clearTimeout(timer);
        setLiveLoading(false);
      }
    },
    [apiBaseUrl, appMode, recallLimit]
  );

  useEffect(() => {
    fetchLiveMemories(search);
  }, [fetchLiveMemories, refreshKey]);

  function retainMemory(e) {
    e.preventDefault();

    if (!title.trim() || !details.trim()) {
      setFeedback({
        type: "error",
        text: "Please enter both an incident title and details before submitting."
      });
      return;
    }

    const newMemory = {
      id: Date.now(),
      title: title.trim(),
      details: details.trim(),
      date: new Date().toLocaleString()
    };

    setMemories((previous) => [newMemory, ...previous]);
    setTitle("");
    setDetails("");
    setFeedback({
      type: "success",
      text: `Recorded "${newMemory.title}" in Demo Session memory.`
    });
  }

  const filteredDemoMemories = memories
    .filter((memory) =>
      `${memory.title} ${memory.details}`
        .toLowerCase()
        .includes(search.toLowerCase())
    )
    .slice(0, recallLimit);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4E4E7] pb-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#09090B]">
            Hindsight Memory
          </h1>
          <p className="mt-1 text-sm text-[#71717A]">
            Retain session observations and recall backend incident records.
          </p>
        </div>
        <StatusBadge
          label={appMode === "live" ? "Live API + Demo Session" : "Demo Mode"}
          tone={appMode === "live" ? "live" : "demo"}
        />
      </div>

      {/* Retain New Memory Form Card */}
      <section className="rounded-lg border border-[#E4E4E7] bg-white p-6">
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-[#09090B]">
              <Plus size={18} strokeWidth={1.75} className="text-[#71717A]" />
              <span>Retain New Memory</span>
            </h2>
            <p className="mt-1 text-xs text-[#71717A]">
              Log an incident note or observation for this session.
            </p>
          </div>
          <StatusBadge label="Demo Session" tone="demo" />
        </div>

        <form className="space-y-4" onSubmit={retainMemory}>
          <div>
            <label
              htmlFor="memory-title"
              className="mb-1.5 block text-xs font-semibold text-[#09090B]"
            >
              Incident Title
            </label>
            <input
              id="memory-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Unusual high-value UPI transfer at off-peak hours"
              className="w-full rounded-md border border-[#E4E4E7] bg-[#F4F4F5]/50 px-3 py-2 text-sm text-[#09090B] placeholder:text-[#71717A] focus:border-[#18181B] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="memory-details"
              className="mb-1.5 block text-xs font-semibold text-[#09090B]"
            >
              Incident Details
            </label>
            <textarea
              id="memory-details"
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Summarize the transaction ID, merchant, risk indicators, and investigator notes..."
              rows={4}
              className="w-full rounded-md border border-[#E4E4E7] bg-[#F4F4F5]/50 px-3 py-2 text-sm text-[#09090B] placeholder:text-[#71717A] focus:border-[#18181B] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-md bg-[#18181B] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#27272A]"
          >
            <Database size={15} strokeWidth={1.75} />
            <span>Retain Memory</span>
          </button>

          {feedback && (
            <div
              role="status"
              aria-live="polite"
              className={`flex items-center gap-2 rounded-md border px-3 py-2 text-xs font-medium ${
                feedback.type === "error"
                  ? "border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]"
                  : "border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]"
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
      </section>

      {/* Recall Panel */}
      <section className="rounded-lg border border-[#E4E4E7] bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 text-base font-semibold text-[#09090B]">
              <Search size={18} strokeWidth={1.75} className="text-[#71717A]" />
              <span>Recall Memory</span>
            </h2>
            <p className="mt-1 text-xs text-[#71717A]">
              Filter local demo events or query live Hindsight backend records (limit:{" "}
              <span className="font-mono tabular-nums">{recallLimit}</span>).
            </p>
          </div>
          {appMode === "live" && (
            <button
              type="button"
              onClick={() => fetchLiveMemories(search)}
              disabled={liveLoading}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-medium text-[#09090B] hover:bg-[#F4F4F5] disabled:opacity-50"
            >
              {liveLoading ? "Recalling..." : "Query Backend"}
            </button>
          )}
        </div>

        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search demo memories or enter a backend query (e.g., TXN2003)..."
          aria-label="Search memories"
          className="w-full rounded-md border border-[#E4E4E7] bg-[#F4F4F5]/50 px-3 py-2 text-sm text-[#09090B] placeholder:text-[#71717A] focus:border-[#18181B] focus:bg-white focus:outline-none"
        />

        {/* Live Backend Records */}
        {appMode === "live" && (
          <div className="space-y-3 border-t border-[#E4E4E7] pt-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
                Live Backend Records
              </h3>
              <StatusBadge label="Live Backend" tone="live" />
            </div>

            {liveLoading ? (
              <SkeletonList rows={2} />
            ) : liveError ? (
              <p className="text-xs text-[#71717A]">
                Backend recall unavailable: {liveError}
              </p>
            ) : liveMemories.length === 0 ? (
              <p className="text-xs text-[#71717A]">
                No live backend records returned for this query.
              </p>
            ) : (
              <div className="space-y-2.5">
                {liveMemories.map((item, idx) => (
                  <div
                    key={`live-${idx}`}
                    className="flex items-start gap-3 rounded-lg border border-[#E4E4E7] bg-[#F4F4F5]/40 p-3.5"
                  >
                    <div className="grid h-8 w-8 shrink-0 place-items-center rounded-md border border-[#E4E4E7] bg-white text-[#09090B]">
                      <Database size={15} strokeWidth={1.75} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-semibold text-[#09090B]">
                          Hindsight Record #{idx + 1}
                        </span>
                        <StatusBadge label="Live Backend" tone="live" />
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[#3F3F46]">
                        {item}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Demo Session Events */}
        <div className="space-y-3 border-t border-[#E4E4E7] pt-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
              Demo Session Events
            </h3>
            <StatusBadge label="Demo Session" tone="demo" />
          </div>

          {filteredDemoMemories.length === 0 ? (
            <p className="text-xs text-[#71717A]">
              No matching demo session events yet. Use the form above to add one.
            </p>
          ) : (
            <div className="space-y-2.5">
              {filteredDemoMemories.map((memory) => (
                <div
                  key={memory.id}
                  className="flex items-start gap-3 rounded-lg border border-[#E4E4E7] bg-[#F4F4F5]/40 p-3.5"
                >
                  <div className="grid h-8 w-8 shrink-0 place-items-center rounded-md border border-[#E4E4E7] bg-white text-[#09090B]">
                    <ShieldCheck size={15} strokeWidth={1.75} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-xs font-semibold text-[#09090B]">
                        {memory.title}
                      </h4>
                      <StatusBadge label="Demo Session" tone="demo" />
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#3F3F46]">
                      {memory.details}
                    </p>
                    <div className="mt-2 flex items-center gap-1 font-mono text-[11px] text-[#71717A]">
                      <Clock size={12} strokeWidth={1.75} />
                      <span>{memory.date}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
