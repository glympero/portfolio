import { test, mock } from "node:test";
import assert from "node:assert/strict";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

// Layout only renders the page after a client-side loading intro, and
// `gatsby` / image-backed project tiles need the Gatsby runtime; stub them so
// the page's own sections render.
mock.module("components/layout", {
  defaultExport: ({ children }) => React.createElement("main", null, children),
});
mock.module("components/project/project", { defaultExport: () => null });
mock.module("gatsby", { namedExports: { graphql: () => null } });

const { default: IndexPage } = await import("../../src/pages/index.js");
const { default: Header } = await import(
  "../../src/containers/header/header.js"
);
const { navLinks } = await import("../../src/containers/header/navLinks.js");
const html = renderToStaticMarkup(React.createElement(IndexPage));
const sectionIds = [...html.matchAll(/<section[^>]*\bid="([^"]+)"/g)].map(
  (m) => m[1]
);

test("Projects section comes straight after the hero", () => {
  assert.equal(sectionIds[sectionIds.indexOf("hero") + 1], "projects");
});

test("hero Download CV links the published CV file", async () => {
  const { CV_PATH } = await import("../../src/data/cv.mjs");
  const cvLink = html.match(/<a[^>]*href="([^"]*)"[^>]*>Download CV<\/a>/);
  assert.ok(cvLink, "Download CV link missing");
  assert.equal(cvLink[1], CV_PATH);
});

test("Professional case studies come straight after Projects", () => {
  assert.equal(sectionIds[sectionIds.indexOf("projects") + 1], "case-studies");
});

test("sections follow the agreed page order", () => {
  assert.deepEqual(sectionIds, [
    "hero",
    "projects",
    "case-studies",
    "workExperience",
    "how-i-work",
    "work",
    "education",
    "contact",
  ]);
});

// The mobile sidebar only mounts when opened, so the shared nav list (used by
// both desktop and mobile) is checked directly; the desktop nav as rendered.
const sectionAnchors = (hrefs) => hrefs.filter((href) => href.startsWith("#"));

test("every nav link targets a section rendered on the page", () => {
  const anchors = sectionAnchors(navLinks.map(({ href }) => href));
  assert.ok(anchors.length > 0, "nav has section links");
  for (const href of anchors) {
    assert.ok(sectionIds.includes(href.slice(1)), `${href} has no section`);
  }
});

test("desktop nav links every section in page order", () => {
  const headerHtml = renderToStaticMarkup(React.createElement(Header));
  const hrefs = sectionAnchors(
    [...headerHtml.matchAll(/<a[^>]*href="([^"]+)"/g)].map((m) => m[1])
  );
  assert.deepEqual(
    hrefs,
    sectionIds.filter((id) => id !== "hero").map((id) => `#${id}`)
  );
});

test("none of the old AI Experience cards remain", () => {
  for (const title of [
    "Detractor Category Tagger",
    "MCP-Augmented Delivery",
    "Custom Agents &amp; Skills",
    "AI Code Review Agent",
    "MCP Jira Assistant",
    "AI Documentation Workflow",
  ]) {
    assert.ok(!html.includes(title), `"${title}" still on the page`);
  }
});
