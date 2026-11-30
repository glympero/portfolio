import { test } from "node:test";
import assert from "node:assert/strict";
import { describeEvalResult } from "../../src/chat/evalSummary.mjs";

test("eval result reads as 'N/M eval questions passed (rate%) on <readable date>'", () => {
  assert.equal(
    describeEvalResult({ passed: 19, total: 21, rate: 90, date: "2026-11-03" }),
    "19/21 eval questions passed (90%) on 3 November 2026"
  );
});

test("a missing or malformed result gives no claim", () => {
  assert.equal(describeEvalResult(undefined), null);
  assert.equal(describeEvalResult({ passed: 1 }), null);
  assert.equal(
    describeEvalResult({ passed: 1, total: 1, rate: 100, date: "not-a-date" }),
    null
  );
});
