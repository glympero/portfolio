import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const script = join(root, "scripts", "build-knowledge-vector-store.mjs");

const run = (args, env = {}) =>
  spawnSync(process.execPath, [script, ...args], {
    cwd: root,
    encoding: "utf8",
    env: { PATH: process.env.PATH, ...env },
  });

const envFile = (content = "") => {
  const dir = mkdtempSync(join(tmpdir(), "kb-env-"));
  const path = join(dir, ".env");
  writeFileSync(path, content);
  return path;
};

test("--dry-run lists every knowledge file without needing a key", () => {
  const result = run(["--dry-run", "--env", envFile()]);
  assert.equal(result.status, 0, result.stderr);
  const expected = readdirSync(join(root, "data", "knowledge")).filter((f) =>
    f.endsWith(".md")
  );
  assert.ok(expected.length > 0);
  for (const file of expected) {
    assert.ok(
      result.stdout.includes(`data/knowledge/${file}`),
      `${file} missing from dry-run output`
    );
  }
  assert.match(result.stdout, /nothing is modified or deleted/i);
});

test("a real run without OPENAI_API_KEY fails before calling any API", () => {
  const result = run(["--env", envFile("VECTOR_STORE_ID=vs_old\n")]);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /OPENAI_API_KEY is not set/);
  assert.doesNotMatch(result.stdout, /NEW VECTOR_STORE_ID/);
});

test("unknown options are rejected", () => {
  const result = run(["--dry-run", "--delete-old"]);
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Unknown option: --delete-old/);
});

test("only markdown files in the knowledge folder are selected, in name order", async () => {
  const { selectKnowledgeFiles } = await import(script);
  const dir = mkdtempSync(join(tmpdir(), "kb-files-"));
  for (const name of ["b.md", "a.md", "notes.txt", "cv.pdf"]) {
    writeFileSync(join(dir, name), "x");
  }
  mkdirSync(join(dir, "nested.md"));
  const selected = selectKnowledgeFiles(dir).map((p) => p.slice(dir.length + 1));
  assert.deepEqual(selected, ["a.md", "b.md"]);
});
