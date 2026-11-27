import React, { useState, useRef, useEffect, useCallback } from "react";
import { Send, Bot, CheckCircle2, AlertCircle, Loader2 } from "lucide-react";
import ChatMessage from "./ChatMessage";
import routeMap from "../../data/route_map.json";

const DEFAULT_SESSION_LIMIT = 5;
const STORAGE_SESSION_ID = "spirit_bird_session_id";
const STORAGE_MESSAGES = "spirit_bird_messages";
const STORAGE_USED = "spirit_bird_messages_used";
const STORAGE_LIMIT_REACHED = "spirit_bird_limit_reached";

let _msgSeq = 0;
const makeMessageId = () => `msg_${Date.now()}_${++_msgSeq}`;

const getOrCreateSessionId = () => {
  try {
    let sid = sessionStorage.getItem(STORAGE_SESSION_ID);
    if (!sid) {
      sid =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `sb_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      sessionStorage.setItem(STORAGE_SESSION_ID, sid);
    }
    return sid;
  } catch {
    return `sb_${Date.now()}`;
  }
};

const getBackendCandidates = () => {
  const configured =
    import.meta.env.VITE_AICODEX_BACKEND_URL || import.meta.env.VITE_AICODEX_API_URL;
  if (configured) return [configured.replace(/\/+$/, "")];
  const isLocal =
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1");
  const prod = (routeMap.backend_url || "").replace(/\/+$/, "");
  return isLocal ? ["http://localhost:8080", prod].filter(Boolean) : [prod].filter(Boolean);
};

const INITIAL_MESSAGE = {
  id: 1,
  role: "agent",
  text: "Hi! I'm Spirit Bird Assistant. Ask me about Thabang's architecture work, AI systems, or experience.",
};

/**
 * AgentChatSection - Live portfolio assistant backed by AICodex (NVIDIA NIM)
 * with a per-session message limit that hands off to Spirit Bird AICodex Lab.
 */
const AgentChatSection = ({ accentColor, onMessage }) => {
  const [sessionId] = useState(getOrCreateSessionId);
  const [messages, setMessages] = useState(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_MESSAGES);
      return saved ? JSON.parse(saved) : [INITIAL_MESSAGE];
    } catch {
      return [INITIAL_MESSAGE];
    }
  });
  const [messagesUsed, setMessagesUsed] = useState(() => {
    try {
      return parseInt(sessionStorage.getItem(STORAGE_USED) || "0", 10) || 0;
    } catch {
      return 0;
    }
  });
  const [messageLimit, setMessageLimit] = useState(DEFAULT_SESSION_LIMIT);
  const [limitReached, setLimitReached] = useState(() => {
    try {
      return sessionStorage.getItem(STORAGE_LIMIT_REACHED) === "true";
    } catch {
      return false;
    }
  });
  const [labUrl, setLabUrl] = useState(
    routeMap.frontend_url || "https://aicodex-lab-1096425756328.us-central1.run.app"
  );
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [connectionState, setConnectionState] = useState("checking"); // checking | connected | offline
  const [activeBackend, setActiveBackend] = useState(() => getBackendCandidates()[0] || "");
  const bodyRef = useRef(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_MESSAGES, JSON.stringify(messages));
    } catch {
      /* ignore quota errors */
    }
  }, [messages]);

  useEffect(() => {
    try {
      sessionStorage.setItem(STORAGE_USED, String(messagesUsed));
      sessionStorage.setItem(STORAGE_LIMIT_REACHED, String(limitReached));
    } catch {
      /* ignore quota errors */
    }
  }, [messagesUsed, limitReached]);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const probeBackend = useCallback(async () => {
    const candidates = getBackendCandidates();
    for (const base of candidates) {
      try {
        const res = await fetch(
          `${base}/api/chat/portfolio-assistant/status?session_id=${encodeURIComponent(sessionId)}`,
          { signal: AbortSignal.timeout(15000) }
        );
        if (!res.ok) continue;
        const data = await res.json();
        setActiveBackend(base);
        if (typeof data.message_limit === "number") setMessageLimit(data.message_limit);
        if (typeof data.messages_used === "number") setMessagesUsed(data.messages_used);
        if (typeof data.limit_reached === "boolean") setLimitReached(data.limit_reached);
        if (data.lab_url) setLabUrl(data.lab_url);
        setConnectionState(data.online ? "connected" : "offline");
        return base;
      } catch {
        /* try next candidate */
      }
    }
    setConnectionState("offline");
    return null;
  }, [sessionId]);

  useEffect(() => {
    probeBackend();
  }, [probeBackend]);

  const appendLimitMessage = (targetLabUrl, limitVal) => {
    setMessages((prev) => {
      if (prev.some((m) => m.isLimitNotice)) return prev;
      return [
        ...prev,
        {
          id: makeMessageId(),
          role: "agent",
          isLimitNotice: true,
          text: `You've reached the ${limitVal}-message quick chat limit for this session. Continue the conversation in the full Spirit Bird AICodex Lab!`,
          actionUrl: targetLabUrl,
          actionLabel: "Continue on Spirit Bird AICodex Lab",
        },
      ];
    });
  };

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || isTyping) return;

    if (limitReached || messagesUsed >= messageLimit) {
      setLimitReached(true);
      appendLimitMessage(labUrl, messageLimit);
      return;
    }

    const outbound = {
      id: makeMessageId(),
      role: "user",
      text: trimmed,
    };
    const nextHistory = [...messages, outbound]
      .filter((m) => !m.isLimitNotice)
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, outbound]);
    setInput("");
    onMessage?.(outbound);
    setIsTyping(true);

    try {
      let base = activeBackend;
      if (connectionState !== "connected" || !base) {
        base = await probeBackend();
      }
      if (!base) {
        throw new Error("AICodex backend is currently unreachable.");
      }

      const res = await fetch(`${base}/api/chat/portfolio-assistant`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          session_id: sessionId,
          history: nextHistory.slice(0, -1),
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.detail || `Server returned ${res.status}`);
      }

      setConnectionState("connected");
      const usedCount =
        typeof data.messages_used === "number" ? data.messages_used : messagesUsed + 1;
      const limitVal =
        typeof data.message_limit === "number" ? data.message_limit : messageLimit;
      const resolvedLabUrl = data.lab_url || labUrl;

      setMessagesUsed(usedCount);
      setMessageLimit(limitVal);
      if (data.lab_url) setLabUrl(data.lab_url);

      const isNowLimited = Boolean(data.limit_reached) || usedCount >= limitVal;

      // If the backend blocked before calling LLM (already at limit), attach action link directly.
      if (usedCount === messagesUsed && isNowLimited) {
        setLimitReached(true);
        setMessages((prev) => [
          ...prev,
          {
            id: makeMessageId(),
            role: "agent",
            isLimitNotice: true,
            text: data.reply,
            actionUrl: resolvedLabUrl,
            actionLabel: "Continue on Spirit Bird AICodex Lab",
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: makeMessageId(),
            role: "agent",
            text: data.reply,
          },
        ]);
        if (isNowLimited) {
          setLimitReached(true);
          appendLimitMessage(resolvedLabUrl, limitVal);
        }
      }
    } catch (err) {
      setConnectionState("offline");
      setMessages((prev) => [
        ...prev,
        {
          id: makeMessageId(),
          role: "agent",
          text: `Could not reach Spirit Bird AICodex (${err.message}). You can launch the full lab directly below.`,
          actionUrl: labUrl,
          actionLabel: "Open Spirit Bird AICodex Lab",
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const remaining = Math.max(0, messageLimit - messagesUsed);

  return (
    <div className="flex flex-col gap-2">
      {/* Connection & Quota status */}
      <div
        className="flex items-center justify-between text-[10px] font-black uppercase tracking-widest"
        aria-live="polite"
      >
        <span
          className="flex items-center gap-1.5"
          style={{
            color:
              connectionState === "connected"
                ? "#16a34a"
                : connectionState === "checking"
                  ? "#d97706"
                  : "#dc2626",
          }}
        >
          {connectionState === "connected" && <CheckCircle2 size={12} />}
          {connectionState === "checking" && <Loader2 size={12} className="animate-spin" />}
          {connectionState === "offline" && <AlertCircle size={12} />}
          {connectionState === "connected"
            ? "Connected • Nemotron 3.5"
            : connectionState === "checking"
              ? "Connecting..."
              : "Backend Offline"}
        </span>
        <span className="text-low">
          {remaining} / {messageLimit} left
        </span>
      </div>

      {/* Message list */}
      <div
        ref={bodyRef}
        className="max-h-[220px] overflow-y-auto no-scrollbar space-y-2"
        role="log"
        aria-label="Agent chat messages"
      >
        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} accentColor={accentColor} />
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div
              className="flex items-center gap-1 px-3 py-2 rounded-2xl rounded-bl-sm bg-black/10"
              aria-label="Agent is typing"
            >
              {[0, 1, 2].map((dot) => (
                <motion.span
                  key={dot}
                  animate={{ opacity: [0.3, 1, 0.3] }}
                  transition={{ duration: 1, repeat: Infinity, delay: dot * 0.2 }}
                  className="w-1.5 h-1.5 rounded-full bg-neutral-700"
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Input area or Session Limit Notice */}
      {limitReached ? (
        <div
          className="mt-1 w-full py-2 px-3 rounded-xl text-[11px] font-semibold text-center text-low bg-black/5 border"
          style={{ borderColor: "var(--glass-border)" }}
        >
          Session limit reached ({messageLimit}/{messageLimit}). Continue above in AICodex Lab.
        </div>
      ) : (
        <div className="flex items-center gap-2 pt-2">
          <input
            id="spirit-bird-chat-input"
            name="agentMessage"
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSend();
            }}
            placeholder="Ask the agent..."
            aria-label="Agent chat message input"
            disabled={isTyping}
            className="flex-1 px-3 py-2 rounded border bg-black/50 text-white text-sm placeholder:text-white/40 focus:outline-none chat-input disabled:opacity-60"
            style={{ borderColor: "var(--glass-border)" }}
          />
          <button
            type="button"
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            aria-label="Send message"
            className="p-2.5 rounded-lg text-white transition-opacity disabled:opacity-40 hover:opacity-90"
            style={{ backgroundColor: accentColor, color: "var(--on-theme-text, #ffffff)" }}
          >
            <Send size={16} />
          </button>
        </div>
      )}

      <p className="flex items-center gap-1.5 text-[10px] text-low uppercase tracking-widest">
        <Bot size={11} /> Powered by AICodex • NVIDIA NIM
      </p>
    </div>
  );
};

export default AgentChatSection;
