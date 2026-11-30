import { test } from "node:test";
import assert from "node:assert/strict";
import { isCvRequest } from "../../src/chat/cvRequest.mjs";

test("real CV / resume requests trigger the download shortcut", () => {
  for (const message of [
    "Can I see your CV?",
    "cv",
    "Download CV",
    "Do you have a resume?",
    "resume",
    "Send me your résumé please",
    "resumé link?",
    "Where is your curriculum vitae?",
    "CV please",
  ]) {
    assert.equal(isCvRequest(message), true, message);
  }
});

test("words that merely contain the letters cv do not trigger it", () => {
  for (const message of [
    "What is your experience with cvxpy?",
    "Tell me about your CVE handling process",
    "Have you used OpenCV?",
    "How do you resume work after a break?",
    "What's your notice period?",
  ]) {
    assert.equal(isCvRequest(message), false, message);
  }
});
