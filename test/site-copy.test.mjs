import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const sourceFiles = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(js|jsx|mjs|md|json|txt)$/.test(name) ? [path] : [];
  });

test('site source never says "Frontend Architect"', () => {
  const offenders = [...sourceFiles(join(root, "src")), ...sourceFiles(join(root, "config"))]
    .filter((file) => /frontend architect\b/i.test(readFileSync(file, "utf8")))
    .map((file) => file.slice(root.length + 1));
  assert.deepEqual(offenders, []);
});
