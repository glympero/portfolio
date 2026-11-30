import { test } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import AnswerSources from "../../../src/components/chat/AnswerSources.js";

const render = (sources) =>
  renderToStaticMarkup(React.createElement(AnswerSources, { sources }));

test("one source is labelled 'Source:' with the section name", () => {
  const html = render(["Profile"]);
  assert.match(html, /Source:/);
  assert.match(html, />Profile</);
});

test("several sources are labelled 'Sources:' and each is listed", () => {
  const html = render(["Experience", "How I work with AI"]);
  assert.match(html, /Sources:/);
  assert.match(html, />Experience</);
  assert.match(html, />How I work with AI</);
});

test("no sources renders nothing", () => {
  assert.equal(render([]), "");
  assert.equal(render(undefined), "");
});
