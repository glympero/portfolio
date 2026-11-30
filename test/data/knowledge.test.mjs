// The chatbot's only knowledge source is data/knowledge/*.md, and the repo is
// public. These checks keep claims truthful and public-safe (spec §2, §6).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { privateBannedRules } from "../support/privateBannedTerms.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const knowledgeDir = join(root, "data", "knowledge");

const knowledgeFiles = () =>
  readdirSync(knowledgeDir)
    .filter((name) => name.endsWith(".md"))
    .map((name) => ({ name, text: readFileSync(join(knowledgeDir, name), "utf8") }));

// Each rule: [why it's banned, pattern].
const BANNED = [
  ["freelance work must never be mentioned", /freelanc/i],
  ['old title "Frontend Architect"', /frontend architect\b/i],
  ['tagger is never "shipped"', /\bshipp(ed|ing)\b/i],
  ['tagger is deployable, never "deployed"', /\bdeployed\b/i],
  ["no inflated titles", /\b(principal|staff engineer|ai systems architect)\b/i],
  ["no data scientist claim", /\bI am a data scientist\b|\bas a data scientist\b/i],
  ["no hype verbs", /\b(pioneer|invent|spearhead|revolutioni)/i],
  ["no Gemini accuracy figure", /gemini[^.\n]*\d+(\.\d+)?\s?%/i],
  ["no uncleared team-size numbers", /team size/i],
  ["no internal coverage targets", /coverage targets?/i],
  // Confidential names and the old location live in a gitignored local file.
  ...privateBannedRules(),
];

const findViolations = (files) =>
  files.flatMap(({ name, text }) =>
    BANNED.filter(([, pattern]) => pattern.test(text)).map(([why]) => `${name}: ${why}`)
  );

test("the banned-claims scan catches a bad sample", () => {
  const bad = {
    name: "bad.md",
    text: "As a Frontend Architect I shipped the tagger while freelancing. Gemini scores 91%.",
  };
  assert.equal(findViolations([bad]).length, 4);
});

test("knowledge files exist and the old stale sources are gone", () => {
  assert.ok(knowledgeFiles().length > 0);
  for (const old of ["george-linkedin.pdf", "george-summary.txt", "george-cv.pdf"]) {
    assert.ok(!existsSync(join(root, "data", old)), `data/${old} should be removed`);
  }
});

test("knowledge files contain no banned or confidential claims", () => {
  assert.deepEqual(findViolations(knowledgeFiles()), []);
});

test("each knowledge file opens with one top-level heading naming its section", () => {
  const headings = knowledgeFiles().map(({ name, text }) => {
    const [first] = text.split("\n");
    assert.match(first, /^# \S/, `${name} must start with a "# Section" heading`);
    assert.equal(text.match(/^# /gm).length, 1, `${name} has more than one top-level heading`);
    return first;
  });
  assert.equal(new Set(headings).size, headings.length, "section headings must be unique");
});

test("location is Athens and the notice period is 4 weeks", () => {
  const all = knowledgeFiles().map(({ text }) => text).join("\n");
  assert.match(all, /Athens, Greece/);
  assert.match(all, /notice period is 4 weeks/i);
});

test("ML Specialization is never claimed as complete", () => {
  const all = knowledgeFiles().map(({ text }) => text).join("\n");
  assert.match(all, /specialization[^.\n]*not complete/i);
  assert.doesNotMatch(all, /completed the (machine learning )?specialization/i);
});
