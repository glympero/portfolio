import { test } from "node:test";
import assert from "node:assert/strict";
import { splitEmphasis } from "../../../src/components/caseStudy/emphasis.mjs";

test("plain text is one non-emphasised segment", () => {
  assert.deepEqual(splitEmphasis("just text"), [
    { text: "just text", emphasis: false },
  ]);
});

test("**marked** phrases become emphasised segments", () => {
  assert.deepEqual(splitEmphasis("A **rules engine** with **8 rules**."), [
    { text: "A ", emphasis: false },
    { text: "rules engine", emphasis: true },
    { text: " with ", emphasis: false },
    { text: "8 rules", emphasis: true },
    { text: ".", emphasis: false },
  ]);
});

test("an unclosed marker is left as literal text", () => {
  assert.deepEqual(splitEmphasis("2 ** 3"), [
    { text: "2 ** 3", emphasis: false },
  ]);
});
