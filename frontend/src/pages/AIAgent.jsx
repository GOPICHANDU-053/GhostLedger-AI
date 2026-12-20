import { useState, useRef, useEffect } from "react";
import { Bot, User, Trash2 } from "lucide-react";
import ChatComposer from "../components/ChatComposer";
import StatusBadge from "../components/StatusBadge";
import { SkeletonLine } from "../components/SkeletonLoader";

export default function AIAgent({
  apiBaseUrl = "/api",
  appMode = "live",
  messages,
  setMessages,
  onClearChat
}) {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function submitQuestion(promptText) {
    const userMessage = promptText.trim();
    if (!userMessage || loading) return;

    setMessages((previous) => [
      ...previous,
      { role: "user", text: userMessage }
    ]);

    setQuestion("");
    setLoading(true);

    if (appMode === "demo") {
      setTimeout(() => {
        setMessages((previous) => [
          ...previous,
          {
            role: "assistant",
            text: `[Demo Session] Received query: "${userMessage}". Switch to Live API mode in Settings to query FastAPI (/chat) and Hindsight.`
          }
        ]);
        setLoading(false);
      }, 250);
      return;
    }

    try {
      const response = await fetch(`${apiBaseUrl}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: userMessage })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Chat service unavailable.");
      }

      setMessages((previous) => [
        ...previous,
        { role: "assistant", text: data.answer }
      ]);
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          text: `Unable to process your question: ${error.message}`
        }
      ]);
    } finally {
      setLoading(false);
    }
  }

  function sendMessage(e) {
    e.preventDefault();
    submitQuestion(question);
  }

  return (
    <div className="flex h-[calc(100vh-11rem)] min-h-[500px] flex-col">
      {/* Minimal Top Strip */}
      <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 pb-4">
        <div className="flex items-center gap-2.5">
          <h1 className="text-lg font-semibold tracking-tight text-[#09090B]">
            AI Agent
          </h1>
          <StatusBadge
            label={appMode === "live" ? "Live API" : "Demo Mode"}
            tone={appMode === "live" ? "live" : "demo"}
          />
        </div>

        <button
          type="button"
          onClick={onClearChat}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#E4E4E7] bg-white px-2.5 py-1.5 text-xs font-medium text-[#3F3F46] transition-colors hover:bg-[#F4F4F5] hover:text-[#09090B] disabled:opacity-50"
        >
          <Trash2 size={14} strokeWidth={1.75} />
          <span>Clear Chat</span>
        </button>
      </div>

      {/* Centered Scrollable Message Area */}
      <div
        className="mx-auto w-full max-w-3xl flex-1 space-y-4 overflow-y-auto pr-1 pb-6"
        aria-live="polite"
      >
        {messages.map((message, index) => {
          const isUser = message.role === "user";
          return (
            <div
              key={index}
              className={`flex items-start gap-3 ${
                isUser ? "flex-row-reverse" : ""
              }`}
            >
              <div
                className={`grid h-7 w-7 shrink-0 place-items-center rounded-md border ${
                  isUser
                    ? "border-[#18181B] bg-[#18181B] text-white"
                    : "border-[#E4E4E7] bg-white text-[#09090B]"
                }`}
              >
                {isUser ? (
                  <User size={14} strokeWidth={1.75} />
                ) : (
                  <Bot size={14} strokeWidth={1.75} />
                )}
              </div>

              <div
                className={`max-w-[82%] rounded-lg border px-4 py-3 text-sm leading-relaxed ${
                  isUser
                    ? "border-[#E4E4E7] bg-white text-[#09090B]"
                    : "border-[#E4E4E7] bg-white text-[#3F3F46]"
                }`}
              >
                <div className="mb-1 font-mono text-[10px] font-medium uppercase tracking-wider text-[#71717A]">
                  {isUser ? "You" : "GhostLedger AI"}
                </div>
                <p className="whitespace-pre-wrap">{message.text}</p>
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-start gap-3">
            <div className="grid h-7 w-7 shrink-0 place-items-center rounded-md border border-[#E4E4E7] bg-white text-[#09090B]">
              <Bot size={14} strokeWidth={1.75} />
            </div>
            <div className="w-72 space-y-2 rounded-lg border border-[#E4E4E7] bg-white px-4 py-3">
              <div className="font-mono text-[10px] font-medium uppercase tracking-wider text-[#71717A]">
                GhostLedger AI
              </div>
              <SkeletonLine className="h-3.5 w-full" />
              <SkeletonLine className="h-3.5 w-2/3" />
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Single Clean Bottom Composer */}
      <div className="pt-3">
        <ChatComposer
          value={question}
          onChange={setQuestion}
          onSubmit={sendMessage}
          onQuickPrompt={submitQuestion}
          onNewChat={onClearChat}
          loading={loading}
        />
      </div>
    </div>
  );
}
