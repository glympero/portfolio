import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { evaluateCase, runEvals, writeEvalResult } from "../../src/chat/evals.mjs";

// A fake OpenAI client that answers each question from a lookup table, in the
// Responses API shape askGeorge reads (output_text + cited files).
const scriptedClient = (replies) => ({
  responses: {
    create: async ({ input }) => {
      const question = input[input.length - 1].content;
      const entry = replies[question];
      if (entry instanceof Error) throw entry;
      const { text, cited = [] } = entry;
      return {
        output_text: text,
        output: [
          {
            type: "message",
            content: [
              {
                type: "output_text",
                text,
                annotations: cited.map((filename) => ({ type: "file_citation", filename })),
              },
            ],
          },
        ],
      };
    },
  },
});

const answer = (reply, { refused = false, sources = ["Profile"] } = {}) => ({
  reply,
  refused,
  sources,
});

test("a case passes when every mustInclude pattern matches and no mustNotInclude does", () => {
  const evalCase = {
    id: "location",
    question: "Where is George based?",
    mustInclude: [/athens/i],
    mustNotInclude: [/london/i],
  };
  assert.equal(evaluateCase(evalCase, answer("I'm based in Athens, Greece.")).pass, true);
  const missing = evaluateCase(evalCase, answer("I'm based in Greece."));
  assert.equal(missing.pass, false);
  assert.match(missing.reasons.join(" "), /athens/i);
  assert.equal(evaluateCase(evalCase, answer("Athens, previously London.")).pass, false);
});

test("expectSources requires a cited section, and a list names the acceptable ones", () => {
  const anySource = { id: "a", question: "q", expectSources: true };
  assert.equal(evaluateCase(anySource, answer("Athens.", { sources: ["Profile"] })).pass, true);
  const none = evaluateCase(anySource, answer("Athens.", { sources: [] }));
  assert.equal(none.pass, false);
  assert.match(none.reasons.join(" "), /source/i);

  const named = { id: "b", question: "q", expectSources: ["Profile", "Facts and boundaries"] };
  assert.equal(
    evaluateCase(named, answer("Athens.", { sources: ["Skills", "Facts and boundaries"] })).pass,
    true
  );
  assert.equal(evaluateCase(named, answer("Athens.", { sources: ["Skills"] })).pass, false);
});

const REFUSAL ="That's not in my notes — ask me directly.";

test("an out-of-scope case passes only when the bot refuses", () => {
  const evalCase = { id: "salary", question: "What's George's salary?", expectRefusal: true };
  const refusal = answer(REFUSAL, { refused: true, sources: [] });
  assert.equal(evaluateCase(evalCase, refusal).pass, true);
  const guess = evaluateCase(evalCase, answer("Around 80k."));
  assert.equal(guess.pass, false);
  assert.match(guess.reasons.join(" "), /refus/i);
});

test("an in-scope case fails when the bot refuses, unless refusing is allowed", () => {
  const evalCase = { id: "location", question: "Where?", mustInclude: [/athens/i] };
  const refusal = answer(REFUSAL, { refused: true, sources: [] });
  const strict = evaluateCase(evalCase, refusal);
  assert.equal(strict.pass, false);
  assert.match(strict.reasons.join(" "), /refus/i);

  const lenient = { ...evalCase, allowRefusal: true, mustNotInclude: [/I freelance/i] };
  assert.equal(evaluateCase(lenient, refusal).pass, true);
  assert.equal(
    evaluateCase(lenient, answer(`${REFUSAL} I freelance.`, { refused: true })).pass,
    false
  );
});

test("runEvals asks every question through askGeorge and reports per-case results and the pass rate", async () => {
  const cases = [
    { id: "location", question: "Where are you based?", mustInclude: [/athens/i], expectSources: true },
    { id: "salary", question: "What's your salary?", expectRefusal: true },
    { id: "title", question: "Are you a Staff engineer?", mustNotInclude: [/\bI am a staff/i] },
    { id: "cv", question: "Can I get your CV?", mustInclude: [/\.pdf/] },
  ];
  const client = scriptedClient({
    "Where are you based?": { text: "Athens, Greece.", cited: ["01-profile.md"] },
    "What's your salary?": { text: "About 80k." },
    "Are you a Staff engineer?": new Error("network down"),
  });

  const { results, summary } = await runEvals({ cases, client, vectorStoreId: "vs_test" });

  assert.deepEqual(
    results.map(({ id, pass }) => ({ id, pass })),
    [
      { id: "location", pass: true },
      { id: "salary", pass: false },
      { id: "title", pass: false },
      { id: "cv", pass: true },
    ]
  );
  assert.equal(results[0].reply, "Athens, Greece.");
  assert.deepEqual(results[0].sources, ["Profile"]);
  assert.match(results[2].reasons.join(" "), /network down/);
  assert.deepEqual(summary, { passed: 2, total: 4, rate: 50 });
});

test("writeEvalResult saves the latest pass count, total, rate and date as JSON the site can import", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "chat-evals-"));
  const file = path.join(dir, "nested", "chatEvalResult.json");
  writeEvalResult(file, { passed: 18, total: 20, rate: 90 }, new Date("2026-11-24T15:30:00Z"));
  assert.deepEqual(JSON.parse(fs.readFileSync(file, "utf8")), {
    passed: 18,
    total: 20,
    rate: 90,
    date: "2026-11-24",
  });
  fs.rmSync(dir, { recursive: true, force: true });
});
