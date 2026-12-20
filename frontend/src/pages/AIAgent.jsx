import { useState, useRef, useEffect, useCallback } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Sparkles,
  UserCheck,
  Trash2,
  AlertCircle,
  RefreshCw,
  Database
} from "lucide-react";
import ChatComposer from "../components/ChatComposer";
import StatusBadge from "../components/StatusBadge";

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
  const reconnectTimerRef = useRef(null);
  const retryCountRef = useRef(0);
  const mountedRef = useRef(true);
  const messagesEndRef = useRef(null);
  const messagesRef = useRef(messages);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const connectWebSocket = useCallback(
    function openSocket() {
      if (!mountedRef.current) return;

      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }

      if (wsRef.current) {
        wsRef.current.onclose = null;
        wsRef.current.onerror = null;
        wsRef.current.close();
        wsRef.current = null;
      }

      const socket = new WebSocket(buildWebSocketUrl(apiBaseUrl));
      wsRef.current = socket;

      socket.onopen = () => {
        if (!mountedRef.current) return;
        retryCountRef.current = 0;
        setWsStatus("Hindsight Connected");
        setWsError("");
      };

      socket.onmessage = (event) => {
        if (!mountedRef.current) return;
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
              {
                role: "assistant",
                text: data.answer,
                memoriesFound: data.memories_found || 0
              }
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
        if (!mountedRef.current) return;
        setLoading(false);
      };

      socket.onclose = () => {
        if (!mountedRef.current) return;
        setLoading(false);
        if (retryCountRef.current < 4) {
          const delay = Math.min(1000 * 2 ** retryCountRef.current, 8000);
          retryCountRef.current += 1;
          setWsStatus("Reconnecting...");
          reconnectTimerRef.current = setTimeout(openSocket, delay);
        } else {
          setWsStatus("Offline");
          setWsError("WebSocket disconnected. Verify FastAPI is running on port 8000.");
        }
      };
    },
    [apiBaseUrl, setMessages]
  );

  useEffect(() => {
    mountedRef.current = true;
    const initTimer = setTimeout(() => {
      connectWebSocket();
    }, 0);

    return () => {
      mountedRef.current = false;
      clearTimeout(initTimer);
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
      }
      if (wsRef.current) {
        wsRef.current.onclose = null;
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [connectWebSocket]);

  function handleClearAndRefresh() {
    onClearChat();
    retryCountRef.current = 0;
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

  const hasConversationStarted = messages.some((m) => m.role === "user");

  return (
    <div className="flex h-full flex-col overflow-hidden">
      {/* Single Minimal Header */}
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200/60 bg-transparent px-4 py-2.5 lg:px-8">
        <div className="flex items-center gap-2.5">
          <h1 className="text-sm font-semibold tracking-tight text-slate-950">
            Audit Assistant
          </h1>
          <StatusBadge
            label={wsStatus}
            tone={
              wsStatus === "Hindsight Connected"
                ? "connected"
                : wsStatus === "Reconnecting..." || wsStatus === "Connecting..."
                ? "pending"
                : "offline"
            }
          />
        </div>

        <div className="flex items-center gap-1.5">
          {wsStatus !== "Hindsight Connected" && (
            <button
              type="button"
              onClick={() => {
                retryCountRef.current = 0;
                connectWebSocket();
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200/80 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 hover:text-slate-950"
            >
              <RefreshCw size={12} strokeWidth={1.75} />
              <span>Reconnect</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleClearAndRefresh}
            disabled={loading}
            title="Clear Session"
            aria-label="Clear Session"
            className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200/80 bg-white text-slate-500 shadow-2xs transition-colors hover:bg-slate-50 hover:text-rose-600 disabled:opacity-50"
          >
            <Trash2 size={13} strokeWidth={1.75} />
          </button>
        </div>
      </div>

      {wsError && (
        <div
          role="alert"
          className="mx-auto mt-2 flex w-full max-w-3xl shrink-0 items-center gap-2 rounded-xl border border-rose-200/80 bg-rose-50/80 px-3.5 py-2 text-xs font-medium text-rose-800"
        >
          <AlertCircle size={14} strokeWidth={1.75} />
          <span>{wsError}</span>
        </div>
      )}

      {/* Scrollable Message List */}
      <div
        className="flex-1 overflow-y-auto px-4 py-3 lg:px-8"
        aria-live="polite"
      >
        <div className="mx-auto w-full max-w-3xl space-y-3.5">
          {messages.map((message, index) => {
            const isUser = message.role === "user";
            return (
              <div
                key={index}
                className={`animate-message-in flex items-start gap-2.5 ${
                  isUser ? "flex-row-reverse" : ""
                }`}
              >
                <div
                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg shadow-sm ${
                    isUser
                      ? "bg-slate-950 text-white"
                      : "border border-blue-100 bg-gradient-to-br from-blue-50 to-white text-blue-700"
                  }`}
                >
                  {isUser ? (
                    <UserCheck size={14} strokeWidth={1.75} />
                  ) : (
                    <Sparkles size={14} strokeWidth={1.75} />
                  )}
                </div>

                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed shadow-sm ${
                    isUser
                      ? "bg-slate-950 text-white"
                      : "border border-slate-200/70 bg-white text-slate-700"
                  }`}
                >
                  {isUser ? (
                    <p className="whitespace-pre-wrap">{message.text}</p>
                  ) : (
                    <>
                      <div className="chat-markdown">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {message.text}
                        </ReactMarkdown>
                      </div>
                      {message.memoriesFound > 0 && (
                        <div className="mt-2 flex items-center gap-1.5 border-t border-slate-100 pt-1.5 font-mono text-[11px] text-slate-400">
                          <Database size={11} strokeWidth={1.75} className="text-blue-600" />
                          <span>
                            Recalled {message.memoriesFound} Hindsight{" "}
                            {message.memoriesFound === 1 ? "memory" : "memories"}
                          </span>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="animate-message-in flex items-start gap-2.5">
              <div className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-blue-100 bg-gradient-to-br from-blue-50 to-white text-blue-700 shadow-sm">
                <Sparkles size={14} strokeWidth={1.75} className="animate-pulse" />
              </div>
              <div className="flex items-center gap-2 rounded-2xl border border-slate-200/70 bg-white px-4 py-2.5 text-xs text-slate-500 shadow-sm">
                <span className="flex gap-1">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-600" />
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-600 [animation-delay:150ms]" />
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-blue-600 [animation-delay:300ms]" />
                </span>
                <span className="font-mono text-[11px]">
                  Querying Hindsight & Groq...
                </span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Compact Pinned Bottom Composer */}
      <div className="shrink-0 bg-transparent px-4 py-3 lg:px-8">
        <ChatComposer
          value={question}
          onChange={setQuestion}
          onSubmit={sendMessage}
          onQuickPrompt={submitQuestion}
          onNewChat={handleClearAndRefresh}
          showSuggestions={!hasConversationStarted}
          loading={loading}
        />
      </div>
    </div>
  );
}
