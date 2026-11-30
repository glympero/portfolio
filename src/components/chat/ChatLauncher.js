import React, { useState, useEffect } from "react";
import ChatWithGeorge from "./ChatWithGeorge";

const monoFont =
  'Menlo, Monaco, "SF Mono", "Fira Code", ui-monospace, SFMono-Regular, monospace';

export const OPEN_CHAT_EVENT = "george-chat:open";

export const openChat = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(OPEN_CHAT_EVENT));
  }
};

export default function ChatLauncher() {
  const [open, setOpen] = useState(false);

  // Lets other parts of the page (e.g. the hero "Chat with me" CTA) open the chat.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const openChat = () => setOpen(true);
    window.addEventListener(OPEN_CHAT_EVENT, openChat);
    return () => window.removeEventListener(OPEN_CHAT_EVENT, openChat);
  }, []);

  useEffect(() => {
    if (typeof document === "undefined") return;

    const prevOverflow = document.body.style.overflow;

    if (open) {
      document.body.style.overflow = "hidden";

      // focus the chat input (we'll add this id next)
      setTimeout(() => {
        const input = document.getElementById("george-chat-input");
        if (input) input.focus();
      }, 0);
    } else {
      document.body.style.overflow = prevOverflow || "";
    }

    return () => {
      document.body.style.overflow = prevOverflow || "";
    };
  }, [open]);

  return (
    <>
      {/* Floating launcher (hidden when open) */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          style={{
            position: "fixed",
            right: "24px",
            bottom: "24px",
            borderRadius: 999,
            padding: "10px 20px",
            border: "1px solid #00f6ed",
            background: "rgba(15,23,42,0.85)",
            color: "#00f6ed",
            fontFamily: monoFont,
            fontSize: 13,
            letterSpacing: 1,
            textTransform: "uppercase",
            cursor: "pointer",
            backdropFilter: "blur(6px)",
            zIndex: 9999,
            display: "flex",
            alignItems: "center",
            gap: 10,
            boxShadow: "0 0 8px #00f6ed55",
          }}
        >
          <span style={{ fontSize: 14 }}>{" >_ "}</span>
          <span>Ask&nbsp;George</span>
        </button>
      )}

      {/* Full-screen close button (click outside panel) */}
      <button
        type="button"
        aria-label="Close chat overlay"
        onClick={open ? () => setOpen(false) : undefined}
        tabIndex={open ? 0 : -1}
        style={{
          position: "fixed",
          inset: 0,
          border: "none",
          padding: 0,
          margin: 0,
          background: open ? "rgba(15,23,42,0.7)" : "transparent",
          cursor: open ? "pointer" : "default",
          pointerEvents: open ? "auto" : "none",
          transition: "background 0.2s ease",
          zIndex: 9998,
        }}
      />

      {/* Panel with chat – always mounted so state persists */}
      <div
        style={{
          position: "fixed",
          right: 0,
          bottom: 0,
          margin: 16,
          transform: open ? "translateY(0)" : "translateY(10px)",
          opacity: open ? 1 : 0,
          transition: "opacity 0.2s ease, transform 0.2s ease",
          pointerEvents: open ? "auto" : "none",
          zIndex: 9999,
        }}
      >
        <div
          style={{
            width: 420,
            maxWidth: "100vw",
            background: "#0c1222",
            borderRadius: 16,
            border: "1px solid rgba(34,211,238,0.25)",
            boxShadow:
              "0 20px 50px rgba(0,0,0,0.6), 0 0 30px rgba(34,211,238,0.15) inset",
            padding: 18,
            color: "#e5e7eb",
            fontFamily: monoFont,
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 8,
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 11,
                  textTransform: "uppercase",
                  letterSpacing: 1.5,
                  color: "#22d3ee",
                }}
              >
                Portfolio Assistant
              </div>
              <div
                style={{
                  fontSize: 16,
                  marginTop: 2,
                  color: "#e5e7eb",
                }}
              >
                Ask me about my experience
              </div>
            </div>

            <button
              type="button"
              onClick={() => setOpen(false)}
              style={{
                border: "none",
                background: "transparent",
                color: "#6b7280",
                fontSize: 20,
                cursor: "pointer",
              }}
              aria-label="Close chat"
            >
              ×
            </button>
          </div>

          <ChatWithGeorge />
        </div>
      </div>
    </>
  );
}
