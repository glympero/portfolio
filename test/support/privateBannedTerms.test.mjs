import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { loadPrivateBannedTerms } from "./privateBannedTerms.mjs";

test("private banned terms load one case-insensitive regex per line, skipping blanks and comments", () => {
  const dir = mkdtempSync(join(tmpdir(), "banned-"));
  const file = join(dir, "terms.txt");
  writeFileSync(file, "# a comment\n\\bsecretword\\b\n\n  other-term  \n");
  const patterns = loadPrivateBannedTerms(file);
  assert.equal(patterns.length, 2);
  const [first, second] = patterns;
  assert.match("the SecretWord team", first);
  assert.doesNotMatch("secretwords", first);
  assert.match("an other-term here", second);
});

test("a missing private terms file yields no patterns", () => {
  assert.deepEqual(loadPrivateBannedTerms(join(tmpdir(), "does-not-exist-xyz.txt")), []);
});
