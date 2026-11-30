import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { CV_PATH } from "../../src/data/cv.mjs";

const root = fileURLToPath(new URL("../../", import.meta.url));

test("the CV link points at a file that exists in static/", () => {
  assert.equal(CV_PATH, "/Lymperopoulos_G_CV_2026.pdf");
  assert.ok(existsSync(join(root, "static", CV_PATH)));
});

test("static/ holds exactly one CV PDF (no 2025 CV, no old resume.pdf)", () => {
  const pdfs = readdirSync(join(root, "static")).filter((f) =>
    f.endsWith(".pdf")
  );
  assert.deepEqual(pdfs, ["Lymperopoulos_G_CV_2026.pdf"]);
});

function sourceFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? sourceFiles(full) : [full];
  });
}

test("no component or function hardcodes a CV filename; all use CV_PATH", () => {
  const offenders = [
    ...sourceFiles(join(root, "src")),
    ...sourceFiles(join(root, "netlify")),
  ]
    .filter((f) => /\.(m?js|jsx)$/.test(f))
    .filter((f) => !f.endsWith(join("src", "data", "cv.mjs")))
    .filter((f) => /Lymperopoulos_G_CV|resume\.pdf/.test(readFileSync(f, "utf8")));
  assert.deepEqual(offenders, []);
});

test("chatbot CV shortcut replies with the clickable CV path", async () => {
  process.env.VECTOR_STORE_ID ||= "test-store";
  process.env.OPENAI_API_KEY ||= "test-key";
  const { handler } = await import("../../netlify/functions/chat-george.mjs");
  const res = await handler({
    httpMethod: "POST",
    body: JSON.stringify({ message: "Can I get your CV?" }),
  });
  assert.equal(res.statusCode, 200);
  assert.ok(JSON.parse(res.body).reply.includes(CV_PATH));
});
