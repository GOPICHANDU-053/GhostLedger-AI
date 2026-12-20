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
        <div className="flex flex-wrap items-center gap-1.5">
          {SUGGESTION_PILLS.map((prompt) => (
            <button
              type="button"
              key={prompt}
              disabled={loading}
              onClick={() => onQuickPrompt(prompt)}
              className="rounded-full bg-white px-3 py-1 text-xs font-medium text-[#3F3F46] ring-1 ring-[#E4E4E7] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={onSubmit}
        className="flex items-end gap-2 rounded-xl border border-[#E4E4E7] bg-white p-2 focus-within:border-[#18181B]"
      >
        <button
          type="button"
          onClick={onNewChat}
          disabled={loading}
          title="Start new chat"
          aria-label="Start new chat"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#71717A] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B] disabled:opacity-50"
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
          className="max-h-36 min-h-8 flex-1 resize-none bg-transparent py-1.5 text-sm text-[#09090B] placeholder:text-[#71717A] focus:outline-none"
        />

        <button
          type="submit"
          disabled={loading || !value.trim()}
          aria-label="Send message"
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#18181B] text-white transition-colors hover:bg-[#27272A] disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ArrowUp size={16} strokeWidth={1.75} />
        </button>
      </form>
    </div>
  );
}
