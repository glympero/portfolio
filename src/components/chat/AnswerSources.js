import React from "react";
import theme from "styles/theme";
import chipStyle from "./chipStyle";

// The knowledge sections a chatbot answer came from, shown under the answer.
export default function AnswerSources({ sources }) {
  if (!Array.isArray(sources) || sources.length === 0) return null;

  return (
    <div
      style={{
        marginTop: 6,
        paddingTop: 6,
        borderTop: "1px solid rgba(148,163,184,0.15)",
        fontSize: 11,
        color: theme.colors.greyBlue,
        whiteSpace: "normal",
      }}
    >
      <span>{sources.length === 1 ? "Source:" : "Sources:"}</span>
      <ul
        style={{
          display: "inline",
          listStyle: "none",
          margin: 0,
          padding: 0,
        }}
      >
        {sources.map((section) => (
          <li
            key={section}
            style={{ ...chipStyle, display: "inline-block", marginLeft: 6 }}
          >
            {section}
          </li>
        ))}
      </ul>
    </div>
  );
}
