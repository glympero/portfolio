import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { sectionForFilename } from "../../src/chat/knowledgeSections.mjs";

const knowledgeDir = join(
  dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
  "data",
  "knowledge"
);

test("a cited knowledge filename maps to its readable section name", () => {
  assert.equal(sectionForFilename("01-profile.md"), "Profile");
  assert.equal(sectionForFilename("05-how-i-work-with-ai.md"), "How I work with AI");
  assert.equal(sectionForFilename("09-facts-and-boundaries.md"), "Facts and boundaries");
});

test("a filename with a path prefix still maps", () => {
  assert.equal(sectionForFilename("data/knowledge/04-experience.md"), "Experience");
});

test("an unknown file (e.g. a stale store file) maps to null", () => {
  assert.equal(sectionForFilename("george-linkedin.pdf"), null);
  assert.equal(sectionForFilename(undefined), null);
});

test("every knowledge file maps to the section named in its 'Section:' line", () => {
  for (const name of readdirSync(knowledgeDir).filter((n) => n.endsWith(".md"))) {
    const text = readFileSync(join(knowledgeDir, name), "utf8");
    const [, declared] = text.match(/^Section: (.+?)\. Source:/m) ?? [];
    assert.ok(declared, `${name} declares a section`);
    assert.equal(sectionForFilename(name), declared, name);
  }
});
