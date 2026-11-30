// Pass rules for the "Chat with George" eval set (data/evals/chatEvalCases.mjs).
// A case checks an askGeorge result ({ reply, sources, refused }) and returns
// { pass, reasons }, where reasons say what broke.
import fs from "node:fs";
import path from "node:path";
import { askGeorge } from "./askGeorge.mjs";

const failedIncludes = (patterns = [], reply) =>
  patterns.filter((pattern) => !pattern.test(reply)).map((pattern) => `missing ${pattern}`);

const forbiddenMatches = (patterns = [], reply) =>
  patterns.filter((pattern) => pattern.test(reply)).map((pattern) => `must not say ${pattern}`);

// expectRefusal: the bot must give the refusal line (out-of-scope questions).
// allowRefusal: refusing is an acceptable answer; mustNotInclude still applies.
// Otherwise a refusal fails the case: the notes cover it.
const refusalProblems = (evalCase, refused) => {
  if (evalCase.expectRefusal && !refused) return ["expected the refusal line"];
  if (!evalCase.expectRefusal && !evalCase.allowRefusal && refused) {
    return ["refused a question the notes cover"];
  }
  return [];
};

// expectSources: true needs any cited section; a list needs one of those sections.
const sourceProblems = (expected, sources) => {
  if (!expected) return [];
  if (Array.isArray(expected)) {
    return expected.some((section) => sources.includes(section))
      ? []
      : [`expected a source from: ${expected.join(", ")}`];
  }
  return sources.length > 0 ? [] : ["expected a cited source"];
};

// Patterns are written with straight apostrophes and hyphens; models often
// reply with typographic ones.
const normaliseTypography = (text) => text.replace(/[‘’`´]/g, "'").replace(/[‐-―−]/g, "-");

export const evaluateCase = (evalCase, result) => {
  const reply = normaliseTypography(result?.reply ?? "");
  const refused = Boolean(result?.refused);
  const sources = Array.isArray(result?.sources) ? result.sources : [];
  const acceptedRefusal = refused && (evalCase.expectRefusal || evalCase.allowRefusal);
  const reasons = [
    ...refusalProblems(evalCase, refused),
    ...(acceptedRefusal ? [] : failedIncludes(evalCase.mustInclude, reply)),
    ...(acceptedRefusal ? [] : sourceProblems(evalCase.expectSources, sources)),
    ...forbiddenMatches(evalCase.mustNotInclude, reply),
  ];
  return { pass: reasons.length === 0, reasons };
};

const percent = (passed, total) => (total === 0 ? 0 : Math.round((passed / total) * 100));

const askAndScore = async (evalCase, { client, vectorStoreId }) => {
  try {
    const answer = await askGeorge({ message: evalCase.question, client, vectorStoreId });
    return { ...answer, ...evaluateCase(evalCase, answer) };
  } catch (err) {
    return { reply: "", sources: [], refused: false, pass: false, reasons: [`error: ${err.message}`] };
  }
};

// Runs each case through askGeorge (one at a time, no history) and scores it.
// An API error fails that case instead of stopping the run. rate is a whole
// percentage (0-100).
export const runEvals = async ({ cases, client, vectorStoreId, onResult = () => {} }) => {
  const results = [];
  for (const evalCase of cases) {
    const entry = {
      id: evalCase.id,
      question: evalCase.question,
      ...(await askAndScore(evalCase, { client, vectorStoreId })),
    };
    results.push(entry);
    onResult(entry);
  }
  const passed = results.filter((result) => result.pass).length;
  return {
    results,
    summary: { passed, total: results.length, rate: percent(passed, results.length) },
  };
};

// The site imports this file at build time to show the latest pass rate.
export const writeEvalResult = (filePath, { passed, total, rate }, date = new Date()) => {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const result = { passed, total, rate, date: date.toISOString().slice(0, 10) };
  fs.writeFileSync(filePath, `${JSON.stringify(result, null, 2)}\n`);
  return result;
};
