import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const config = require("../../config/index.js");

test("site title carries the headline identity", () => {
  assert.equal(
    config.title,
    "Georgios Lymperopoulos | Lead Engineer · Full-stack & Applied AI"
  );
});

test("description states the new positioning and keeps Athens", () => {
  assert.match(config.description, /Lead Engineer/);
  assert.match(config.description, /applied AI/i);
  assert.match(config.description, /Athens, Greece/);
  assert.doesNotMatch(config.description, /Frontend Architect/i);
});

test("description and keywords drop legacy terms", () => {
  for (const legacy of ["PHP", "WordPress", "Drupal", "Angular"]) {
    const re = new RegExp(`\\b${legacy}\\b`, "i");
    assert.doesNotMatch(config.keywords, re);
    assert.doesNotMatch(config.description, re);
  }
});

test("keywords cover the new positioning", () => {
  const keywords = config.keywords.toLowerCase().split(/,\s*/);
  for (const kw of ["applied AI", "LLM", "MCP", "Python", "Java", "GCP", "full-stack"]) {
    assert.ok(keywords.includes(kw.toLowerCase()), `missing keyword: ${kw}`);
  }
});
