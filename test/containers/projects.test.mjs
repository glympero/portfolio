import { test } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Projects from "../../src/containers/projects/projects.js";

const html = renderToStaticMarkup(React.createElement(Projects));

const anchorFor = (url) => {
  const match = html.match(new RegExp(`<a[^>]*href="${url}"[^>]*>`));
  assert.ok(match, `link to ${url} exists`);
  return match[0];
};

test("Projects section has the projects anchor id", () => {
  assert.match(html, /<section[^>]*\bid="projects"/);
});

test("system-graph case study shows a Personal chip and the four labelled parts", () => {
  assert.match(html, />system-graph</);
  assert.match(html, />Personal</);
  for (const label of ["Problem", "What I built", "How I know it works", "Links"]) {
    assert.match(html, new RegExp(`>${label}<`), `has "${label}" label`);
  }
});

test("system-graph links open in a new tab with accessible labels", () => {
  for (const url of [
    "https://glympero.github.io/system-graph/",
    "https://github.com/glympero/system-graph",
  ]) {
    const a = anchorFor(url);
    assert.match(a, /target="_blank"/);
    assert.match(a, /rel="noopener noreferrer"/);
    assert.match(a, /aria-label="[^"]*new tab[^"]*"/);
  }
});

test("Projects section is titled by its heading and keeps its intro", () => {
  assert.match(html, /<section[^>]*aria-labelledby="projects-title"/);
  assert.match(html, /<h3[^>]*id="projects-title"[^>]*>Projects<\/h3>/);
  assert.match(html, /Things I built in public\./);
});

test("emphasis markers never leak into the rendered copy", () => {
  assert.doesNotMatch(html, /\*\*/);
});
