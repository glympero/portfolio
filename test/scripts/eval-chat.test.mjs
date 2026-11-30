import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs, resolveVectorStoreId } from "../../scripts/eval-chat.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const script = join(root, "scripts", "eval-chat.mjs");

test("defaults: repo-root .env, no store override, result written to src/data/chatEvalResult.json", () => {
  const options = parseArgs([]);
  assert.equal(options.envPath, join(root, ".env"));
  assert.equal(options.vectorStoreId, undefined);
  assert.equal(options.outPath, join(root, "src", "data", "chatEvalResult.json"));
});

test("--env, --vector-store and --out are read; unknown options are rejected", () => {
  const options = parseArgs(["--env", "/tmp/x/.env", "--vector-store", "vs_new", "--out", "/tmp/r.json"]);
  assert.deepEqual(options, { envPath: "/tmp/x/.env", vectorStoreId: "vs_new", outPath: "/tmp/r.json" });
  assert.throws(() => parseArgs(["--vector-store"]), /--vector-store/);
  assert.throws(() => parseArgs(["--nope"]), /Unknown option/);
});

test("--vector-store wins over VECTOR_STORE_ID from .env", () => {
  assert.equal(resolveVectorStoreId({ vectorStoreId: "vs_new" }, { VECTOR_STORE_ID: "vs_old" }), "vs_new");
  assert.equal(resolveVectorStoreId({}, { VECTOR_STORE_ID: "vs_old" }), "vs_old");
  assert.equal(resolveVectorStoreId({}, {}), undefined);
});

test("without an API key the script exits non-zero and writes no result", () => {
  const dir = mkdtempSync(join(tmpdir(), "eval-chat-"));
  const envPath = join(dir, ".env");
  writeFileSync(envPath, "VECTOR_STORE_ID=vs_x\n");
  const outPath = join(dir, "result.json");
  const result = spawnSync(process.execPath, [script, "--env", envPath, "--out", outPath], {
    cwd: root,
    encoding: "utf8",
    env: { PATH: process.env.PATH },
  });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /OPENAI_API_KEY/);
  assert.equal(existsSync(outPath), false);
});
