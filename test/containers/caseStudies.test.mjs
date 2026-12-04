import { test } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import CaseStudies from "../../src/containers/caseStudies/caseStudies.js";

const html = renderToStaticMarkup(React.createElement(CaseStudies));

const cardFor = (slug) => {
  const match = html.match(
    new RegExp(
      `<article[^>]*aria-labelledby="case-study-${slug}-title"[^>]*>[\\s\\S]*?</article>`
    )
  );
  assert.ok(match, `card for ${slug} exists`);
  return match[0];
};

test("Professional case studies section has the case-studies anchor id", () => {
  assert.match(html, /<section[^>]*\bid="case-studies"/);
});

test("EUIPO and Software Factory cards both show a Professional chip", () => {
  for (const slug of ["euipo-modernisation", "software-factory"]) {
    const card = cardFor(slug);
    assert.match(card, />Professional</, `${slug} has Professional chip`);
    assert.doesNotMatch(card, />Personal</, `${slug} has no Personal chip`);
  }
});

test("EUIPO card links to the public site in a new tab", () => {
  const card = cardFor("euipo-modernisation");
  const a = card.match(/<a[^>]*href="https:\/\/www\.euipo\.europa\.eu\/en"[^>]*>/);
  assert.ok(a, "EUIPO link exists");
  assert.match(a[0], /target="_blank"/);
  assert.match(a[0], /rel="noopener noreferrer"/);
  assert.match(a[0], /aria-label="[^"]*new tab[^"]*"/);
});

test("Software Factory has no public link, so its card shows no Links part", () => {
  const card = cardFor("software-factory");
  assert.doesNotMatch(card, /<a\b/);
  assert.doesNotMatch(card, />Links</);
  for (const label of ["Problem", "What I built", "How I know it works"]) {
    assert.match(card, new RegExp(`>${label}<`), `has "${label}" label`);
  }
});

test("case studies section is titled by its heading and keeps its intro", () => {
  assert.match(html, /<section[^>]*aria-labelledby="case-studies-title"/);
  assert.match(html, /<h3[^>]*id="case-studies-title"[^>]*>At work<\/h3>/);
  assert.match(html, /Work I led at Netcompany\./);
});

test("emphasis markers never leak into the rendered copy", () => {
  assert.doesNotMatch(html, /\*\*/);
});
