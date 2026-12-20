import { ArrowUp, Plus } from "lucide-react";

const SUGGESTION_PILLS = [
  "List recent transactions",
  "Recall latest incident",
  "Check risk summary"
];

export default function ChatComposer({
  value,
  onChange,
  onSubmit,
  onQuickPrompt,
  onNewChat,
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
    <div className="mx-auto w-full max-w-3xl space-y-2.5">
      {!value.trim() && (
        <div className="flex flex-wrap items-center gap-2">
          {SUGGESTION_PILLS.map((prompt) => (
            <button
              type="button"
              key={prompt}
              disabled={loading}
              onClick={() => onQuickPrompt(prompt)}
              className="rounded-full border border-slate-200/90 bg-white/90 px-3.5 py-1.5 text-xs font-medium text-slate-600 transition-colors hover:border-blue-200 hover:bg-blue-50/50 hover:text-slate-950 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={onSubmit}
        className="flex items-end gap-2 rounded-2xl border border-slate-200/90 bg-white p-2.5 transition-colors focus-within:border-blue-300 focus-within:ring-2 focus-within:ring-blue-100"
      >
        <button
          type="button"
          onClick={onNewChat}
          disabled={loading}
          title="Start new chat"
          aria-label="Start new chat"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-950 disabled:opacity-50"
        >
          <Plus size={17} strokeWidth={1.75} />
        </button>

        <textarea
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about TXN2003, merchant risk, or previous memories..."
          aria-label="Message GhostLedger AI Agent"
          disabled={loading}
          className="max-h-36 min-h-8 flex-1 resize-none bg-transparent py-1.5 text-sm text-slate-950 placeholder:text-slate-400 focus:outline-none"
        />

        <button
          type="submit"
          disabled={loading || !value.trim()}
          aria-label="Send message"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-950 text-white transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ArrowUp size={16} strokeWidth={1.75} />
        </button>
      </form>
    </div>
  );
}
