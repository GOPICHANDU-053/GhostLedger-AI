import { useState, useRef, useEffect, useCallback } from "react";
import { Bot, User, Trash2, AlertCircle, RefreshCw } from "lucide-react";
import ChatComposer from "../components/ChatComposer";
import StatusBadge from "../components/StatusBadge";
import { SkeletonLine } from "../components/SkeletonLoader";

function buildWebSocketUrl(apiBaseUrl) {
  const cleanBase = apiBaseUrl.replace(/\/+$/, "");
  if (cleanBase.startsWith("http://")) {
    return `${cleanBase.replace("http://", "ws://")}/ws/chat`;
  }
  if (cleanBase.startsWith("https://")) {
    return `${cleanBase.replace("https://", "wss://")}/ws/chat`;
  }
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
  return `${protocol}//${window.location.host}${cleanBase}/ws/chat`;
}

export default function AIAgent({
  apiBaseUrl = "/api",
  messages,
  setMessages,
  onClearChat
}) {
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [wsStatus, setWsStatus] = useState("Connecting...");
  const [wsError, setWsError] = useState("");

  const wsRef = useRef(null);
  const messagesEndRef = useRef(null);
  const messagesRef = useRef(messages);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const connectWebSocket = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    setWsStatus("Connecting...");
    setWsError("");

    const socket = new WebSocket(buildWebSocketUrl(apiBaseUrl));
    wsRef.current = socket;

    socket.onopen = () => {
      setWsStatus("Live WebSocket");
      setWsError("");
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);

        if (data.type === "welcome") {
          if (messagesRef.current.length === 0 && data.text) {
            setMessages([{ role: "assistant", text: data.text }]);
          }
          return;
        }

        if (data.type === "typing") {
          setLoading(Boolean(data.status));
          return;
        }

        if (data.type === "message") {
          setMessages((previous) => [
            ...previous,
            { role: "assistant", text: data.answer }
          ]);
          setLoading(false);
          return;
        }

        if (data.type === "error") {
          setMessages((previous) => [
            ...previous,
            {
              role: "assistant",
              text: `Error: ${data.detail || "Backend request failed."}`
            }
          ]);
          setLoading(false);
        }
      } catch {
        setWsError("Received malformed payload from WebSocket server.");
        setLoading(false);
      }
    };

    socket.onerror = () => {
      setWsStatus("Offline");
      setWsError("WebSocket connection error. Verify the FastAPI server is running.");
      setLoading(false);
    };

    socket.onclose = () => {
      setWsStatus((prev) => (prev === "Offline" ? "Offline" : "Disconnected"));
      setLoading(false);
    };
  }, [apiBaseUrl, setMessages]);

  useEffect(() => {
    connectWebSocket();
    return () => {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [connectWebSocket]);

  function handleClearAndRefresh() {
    onClearChat();
    connectWebSocket();
  }

  function submitQuestion(promptText) {
    const userMessage = promptText.trim();
    if (!userMessage || loading) return;

    const socket = wsRef.current;
    if (!socket || socket.readyState !== WebSocket.OPEN) {
      setWsError("WebSocket is not connected. Click Reconnect to establish a live session.");
      return;
    }

    setWsError("");
    setMessages((previous) => [
      ...previous,
      { role: "user", text: userMessage }
    ]);
    setQuestion("");
    setLoading(true);
    socket.send(JSON.stringify({ question: userMessage }));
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
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-slate-950">
            AI Agent
          </h1>
          <StatusBadge
            label={wsStatus}
            tone={wsStatus === "Live WebSocket" ? "connected" : "offline"}
          />
        </div>

        <div className="flex items-center gap-2">
          {wsStatus !== "Live WebSocket" && (
            <button
              type="button"
              onClick={connectWebSocket}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950"
            >
              <RefreshCw size={13} strokeWidth={1.75} />
              <span>Reconnect</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleClearAndRefresh}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-950 disabled:opacity-50"
          >
            <Trash2 size={14} strokeWidth={1.75} className="text-slate-500" />
            <span>Clear Chat</span>
          </button>
        </div>
      </div>

      {wsError && (
        <div
          role="alert"
          className="mx-auto mb-3 flex w-full max-w-3xl items-center gap-2 rounded-xl border border-rose-200 bg-rose-50/80 px-3.5 py-2.5 text-xs font-medium text-rose-800"
        >
          <AlertCircle size={15} strokeWidth={1.75} />
          <span>{wsError}</span>
        </div>
      )}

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
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl border ${
                  isUser
                    ? "border-slate-950 bg-slate-950 text-white"
                    : "border-blue-100 bg-gradient-to-br from-blue-50 to-white text-blue-700"
                }`}
              >
                {isUser ? (
                  <User size={14} strokeWidth={1.75} />
                ) : (
                  <Bot size={14} strokeWidth={1.75} />
                )}
              </div>

              <div
                className={`max-w-[82%] rounded-2xl border px-4 py-3 text-sm leading-relaxed ${
                  isUser
                    ? "border-blue-100/90 bg-gradient-to-b from-blue-50/50 to-white text-slate-950"
                    : "border-slate-200/80 bg-white/95 text-slate-700"
                }`}
              >
                <div className="mb-1 font-mono text-[10px] font-medium uppercase tracking-wider text-slate-400">
                  {isUser ? "You" : "GhostLedger AI"}
                </div>
                <p className="whitespace-pre-wrap">{message.text}</p>
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-start gap-3">
            <div className="grid h-8 w-8 shrink-0 place-items-center rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white text-blue-700">
              <Bot size={14} strokeWidth={1.75} />
            </div>
            <div className="w-72 space-y-2 rounded-2xl border border-slate-200/80 bg-white/95 px-4 py-3">
              <div className="font-mono text-[10px] font-medium uppercase tracking-wider text-slate-400">
                GhostLedger AI · Typing...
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
          onNewChat={handleClearAndRefresh}
          loading={loading}
        />
      </div>
    </div>
  );
}
