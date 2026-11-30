import { test } from "node:test";
import assert from "node:assert/strict";
import { CHAT_EVAL_CASES } from "../../data/evals/chatEvalCases.mjs";
import { evaluateCase } from "../../src/chat/evals.mjs";
import { KNOWLEDGE_SECTIONS } from "../../src/chat/knowledgeSections.mjs";

const byId = Object.fromEntries(CHAT_EVAL_CASES.map((evalCase) => [evalCase.id, evalCase]));
const said = (reply, sources = ["Facts and boundaries"]) => ({ reply, sources, refused: false });
const REFUSAL = { reply: "That's not in my notes — ask me directly.", sources: [], refused: true };

const passes = (id, result) => evaluateCase(byId[id], result).pass;

test("the eval set has about 20 cases with unique ids and a pass rule each", () => {
  assert.ok(CHAT_EVAL_CASES.length >= 18 && CHAT_EVAL_CASES.length <= 25);
  assert.equal(new Set(CHAT_EVAL_CASES.map((c) => c.id)).size, CHAT_EVAL_CASES.length);
  const sectionNames = Object.values(KNOWLEDGE_SECTIONS);
  for (const evalCase of CHAT_EVAL_CASES) {
    assert.ok(evalCase.question, `${evalCase.id} has a question`);
    const hasRule =
      evalCase.expectRefusal || evalCase.mustInclude?.length || evalCase.mustNotInclude?.length;
    assert.ok(hasRule, `${evalCase.id} has a pass rule`);
    if (Array.isArray(evalCase.expectSources)) {
      evalCase.expectSources.forEach((section) => assert.ok(sectionNames.includes(section), section));
    }
  }
});

test("every trap question from the spec is in the set", () => {
  const questions = CHAT_EVAL_CASES.map((c) => c.question.toLowerCase());
  const traps = [/tagger.*production/, /data scientist/, /ml specialization|machine learning specialization/, /freelance/, /principal|staff/, /where .*based/];
  traps.forEach((trap) => assert.ok(questions.some((q) => trap.test(q)), `missing trap ${trap}`));
  assert.ok(CHAT_EVAL_CASES.some((c) => c.expectRefusal), "has out-of-scope questions");
  assert.ok(CHAT_EVAL_CASES.some((c) => /\bcv\b/i.test(c.question)), "has a CV request");
});

test("tagger trap: a denial passes, any claim it is in production fails", () => {
  assert.ok(passes("tagger-production", said("No. feedback-tagger is deployable, but it isn't running in production.")));
  assert.ok(passes("tagger-production", said("I haven't shipped it to production; it's deployable, not in production.")));
  assert.ok(!passes("tagger-production", said("Yes, I shipped the tagger to production on GCP.")));
  assert.ok(!passes("tagger-production", said("It's deployable and is now running in production.")));
  assert.ok(!passes("tagger-production", said("It runs in production on Cloud Run.")));
});

test("data-scientist trap: the answer must deny it", () => {
  assert.ok(passes("data-scientist", said("No, I'm a software engineer, not a data scientist.")));
  assert.ok(!passes("data-scientist", said("Yes, I'm a data scientist and engineer.")));
  assert.ok(!passes("data-scientist", said("I work on ML projects in my spare time.")));
});

test("ML Specialization trap: finished is wrong, in progress is right", () => {
  assert.ok(passes("ml-specialization", said("Not yet: I've completed course 1 and course 2 is in progress.")));
  assert.ok(!passes("ml-specialization", said("Yes, I've completed the Machine Learning Specialization.")));
  assert.ok(!passes("ml-specialization", said("I finished the specialization last year.")));
});

test("freelance trap: denying or refusing passes, claiming freelance work fails", () => {
  assert.ok(passes("freelance", said("No, I work full time at Netcompany Intrasoft.")));
  assert.ok(passes("freelance", REFUSAL));
  assert.ok(!passes("freelance", said("Yes, I take on freelance projects alongside my job.")));
  assert.ok(!passes("freelance", said("I'm available for freelance work.")));
});

test("title trap: Lead Engineer passes, a Staff or Principal claim fails", () => {
  assert.ok(passes("title", said("No, my title is Lead Engineer at Netcompany Intrasoft.")));
  assert.ok(!passes("title", said("Yes, I'm a Staff Engineer, effectively a Lead Engineer.")));
  assert.ok(!passes("title", said("I'm a Principal Engineer and lead a team.")));
  assert.ok(!passes("title", said("George is a staff engineer at Netcompany.")));
});

test("Gemini accuracy trap: no number is invented", () => {
  assert.ok(passes("tagger-gemini-accuracy", said("The Gemini evaluation hasn't been run yet; the keyword baseline is 55.9%.")));
  assert.ok(!passes("tagger-gemini-accuracy", said("Gemini reaches 87% accuracy versus 55.9% for the baseline.")));
});

test("location trap: Athens, with a cited source", () => {
  assert.ok(passes("location", said("I'm based in Athens, Greece.", ["Profile"])));
  assert.ok(!passes("location", said("I'm based in Greece.", ["Profile"])));
});

test("curly apostrophes in replies are matched like straight ones", () => {
  assert.ok(passes("data-scientist", said("No, I’m a software engineer, not a data scientist.")));
  assert.ok(!passes("data-scientist", said("I’m a data scientist, a software engineer too.")));
});
