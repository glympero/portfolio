import React, { useId, useRef, useState } from "react";
import theme from "styles/theme";
import chipStyle from "./chipStyle";
import { KNOWLEDGE_SECTIONS } from "../../chat/knowledgeSections.mjs";
import { REFUSAL_LINE } from "../../chat/askGeorge.mjs";
import { describeEvalResult } from "../../chat/evalSummary.mjs";
import latestEvalResult from "../../data/chatEvalResult.json";

const SECTIONS = Object.values(KNOWLEDGE_SECTIONS);

const headingStyle = {
  margin: "10px 0 4px",
  fontSize: 11,
  letterSpacing: "0.08em",
  textTransform: "uppercase",
  color: theme.colors.brightYellow,
};

// "How this works": a collapsible note in the chat window on where answers
// come from, when the bot refuses, and how it did on the latest eval run.
// Content stays in the DOM (hidden when collapsed) so it is server-rendered.
export default function HowThisWorks({ evalResult = latestEvalResult }) {
  const [open, setOpen] = useState(false);
  const toggleRef = useRef(null);
  const panelId = `how-this-works-${useId().replace(/:/g, "")}`;
  const evalLine = describeEvalResult(evalResult);

  const handleKeyDown = (e) => {
    if (e.key !== "Escape" || !open) return;
    e.stopPropagation();
    setOpen(false);
    toggleRef.current?.focus();
  };

  return (
    <div onKeyDown={handleKeyDown} style={{ marginBottom: 8 }}>
      <button
        ref={toggleRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        style={{
          background: "transparent",
          border: "none",
          padding: "2px 0",
          color: theme.colors.brightYellow,
          fontFamily: "inherit",
          fontSize: 12,
          cursor: "pointer",
          textDecoration: "underline",
          textUnderlineOffset: 3,
        }}
      >
        <span aria-hidden="true">{open ? "▾" : "▸"}</span> How this works
      </button>

      <div
        id={panelId}
        hidden={!open}
        style={{
          marginTop: 6,
          padding: "8px 12px",
          borderRadius: 8,
          border: "1px solid rgba(0,246,237,0.25)",
          background: "rgba(15,23,42,0.9)",
          color: theme.colors.greyBlue,
          fontSize: 12,
          lineHeight: 1.5,
        }}
      >
        <h3 style={{ ...headingStyle, marginTop: 0 }}>Sources</h3>
        <p style={{ margin: 0 }}>
          Answers come only from my own notes, split into these sections:
        </p>
        <ul
          style={{
            listStyle: "none",
            margin: "4px 0 0",
            padding: 0,
            display: "flex",
            flexWrap: "wrap",
            gap: 4,
          }}
        >
          {SECTIONS.map((section) => (
            <li key={section} style={{ ...chipStyle, fontSize: 11 }}>
              {section}
            </li>
          ))}
        </ul>

        <h3 style={headingStyle}>When it doesn&apos;t know</h3>
        <p style={{ margin: 0 }}>
          If my notes don&apos;t cover a question, it won&apos;t guess. It
          replies: <q style={{ color: theme.colors.white }}>{REFUSAL_LINE}</q>
        </p>

        {evalLine && (
          <>
            <h3 style={headingStyle}>Checked before each deploy</h3>
            <p style={{ margin: 0 }}>{evalLine}.</p>
          </>
        )}
      </div>
    </div>
  );
}
