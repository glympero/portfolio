import { test } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import HowThisWorks from "../../../src/components/chat/HowThisWorks.js";

const evalResult = { passed: 20, total: 21, rate: 95, date: "2026-11-24" };

const render = (props = {}) =>
  renderToStaticMarkup(
    React.createElement(HowThisWorks, { evalResult, ...props })
  );

// renderToStaticMarkup escapes apostrophes; compare against decoded text.
const text = (html) => html.replace(/&#x27;/g, "'").replace(/&quot;/g, '"');

test("toggle button starts collapsed and controls the panel", () => {
  const html = render();
  const button = html.match(/<button[^>]*>/)[0];
  assert.match(button, /aria-expanded="false"/);
  const controls = button.match(/aria-controls="([^"]+)"/)[1];
  assert.match(html, new RegExp(`id="${controls}"[^>]*hidden`));
  assert.match(html, /How this works/);
});

test("the toggle's arrow glyph is hidden from screen readers", () => {
  const button = render().match(/<button[^>]*>([\s\S]*?)<\/button>/)[1];
  assert.match(button, /<span aria-hidden="true">▸<\/span>/);
});

test("panel lists every knowledge section as a source", () => {
  const html = render();
  for (const section of [
    "Profile",
    "Projects",
    "Experience",
    "How I work with AI",
    "Facts and boundaries",
  ]) {
    assert.match(html, new RegExp(`>${section}<`));
  }
});

test("panel states the refusal rule with the exact refusal line", () => {
  assert.match(text(render()), /That's not in my notes — ask me directly\./);
});

test("panel shows the latest eval pass rate with a readable date", () => {
  assert.match(
    render(),
    /20\/21 eval questions passed \(95%\) on 24 November 2026/
  );
});

test("panel uses the committed eval result by default", () => {
  const html = renderToStaticMarkup(React.createElement(HowThisWorks));
  assert.match(html, /\d+\/\d+ eval questions passed \(\d+%\) on \d+ \w+ \d{4}/);
});

test("the chat window offers the 'How this works' toggle", async () => {
  const { default: ChatWithGeorge } = await import(
    "../../../src/components/chat/ChatWithGeorge.js"
  );
  const html = renderToStaticMarkup(React.createElement(ChatWithGeorge));
  assert.match(html, /<button[^>]*aria-expanded="false"[^>]*>(?:<span[^>]*>[^<]*<\/span>)?\s*How this works/);
});
