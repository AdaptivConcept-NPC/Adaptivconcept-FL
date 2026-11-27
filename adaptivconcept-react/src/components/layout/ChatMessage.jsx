import React from "react";
import { ExternalLink } from "lucide-react";

/**
 * ChatMessage - A single message bubble in the Mini-Chat agent UI
 * @param {Object} message - { id, role: "user"|"agent", text, actionUrl?, actionLabel? }
 * @param {string} accentColor - Theme color for agent bubbles
 */
const ChatMessage = ({ message, accentColor }) => {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[85%] px-3 py-2 rounded-2xl text-sm shadow ${
          isUser ? "rounded-br-sm" : "rounded-bl-sm"
        }`}
        style={
          isUser
            ? {
                backgroundColor: accentColor,
                color: "var(--on-theme-text, #ffffff)",
              }
            : { backgroundColor: "rgba(10,10,10,0.06)", color: "#0a0a0a" }
        }
      >
        <p className="whitespace-pre-wrap break-words leading-relaxed m-0">
          {message.text}
        </p>
        {message.actionUrl && (
          <a
            href={message.actionUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-opacity hover:opacity-90"
            style={{
              backgroundColor: accentColor,
              color: "var(--on-theme-text, #ffffff)",
            }}
          >
            <span>{message.actionLabel || "Continue on Spirit Bird AICodex Lab"}</span>
            <ExternalLink size={12} />
          </a>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;
