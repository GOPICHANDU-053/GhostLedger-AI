import { ArrowUp, Plus } from "lucide-react";

const SUGGESTION_PILLS = [
  "Recall the incident",
  "Show duplicate invoices",
  "What happened with Verma Enterprises?"
];

export default function ChatComposer({
  value,
  onChange,
  onSubmit,
  onQuickPrompt,
  onNewChat,
  showSuggestions = true,
  loading
}) {
  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !loading) {
        onSubmit(e);
      }
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl space-y-2">
      {showSuggestions && !value.trim() && (
        <div className="flex flex-wrap items-center gap-1.5">
          {SUGGESTION_PILLS.map((prompt) => (
            <button
              type="button"
              key={prompt}
              disabled={loading}
              onClick={() => onQuickPrompt(prompt)}
              className="rounded-full border border-slate-200/80 bg-white/90 px-3 py-1 text-xs font-medium text-slate-600 shadow-2xs transition-all duration-150 hover:border-blue-200 hover:bg-blue-50/50 hover:text-slate-950 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={onSubmit}
        className="flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white px-2 py-1.5 shadow-sm transition-colors focus-within:border-blue-300 focus-within:ring-2 focus-within:ring-blue-100"
      >
        <button
          type="button"
          onClick={onNewChat}
          disabled={loading}
          title="Start new audit session"
          aria-label="Start new audit session"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-950 disabled:opacity-50"
        >
          <Plus size={16} strokeWidth={1.75} />
        </button>

        <textarea
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about audit IDs, duplicate invoices, or transactions..."
          aria-label="Message Ghost Ledger Audit Assistant"
          disabled={loading}
          className="max-h-28 min-h-7 flex-1 resize-none bg-transparent py-1 text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none"
        />

        <button
          type="submit"
          disabled={loading || !value.trim()}
          aria-label="Send message"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-950 text-white shadow-xs transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ArrowUp size={15} strokeWidth={1.75} />
        </button>
      </form>
    </div>
  );
}
