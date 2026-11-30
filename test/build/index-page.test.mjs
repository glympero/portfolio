// Post-build checks: run `npx gatsby clean && npx gatsby build` first (a plain
// rebuild can leave stale JS chunks in public/). Skipped when no build exists.
// The static HTML only holds <head> plus the loading intro (the page body is
// rendered client-side), so body copy is checked in the built JS bundles.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const publicDir = join(dirname(fileURLToPath(import.meta.url)), "../../public");
const htmlPath = join(publicDir, "index.html");
const built = existsSync(htmlPath);
const skip = built ? false : "no build found: run `npx gatsby build` first";

const decode = (s) =>
  s.replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"');

const html = built ? decode(readFileSync(htmlPath, "utf8")) : "";
const bundles = built
  ? readdirSync(publicDir)
      .filter((name) => name.endsWith(".js"))
      .map((name) => readFileSync(join(publicDir, name), "utf8"))
      .join("\n")
  : "";

test("hero shows the headline identity", { skip }, () => {
  assert.ok(bundles.includes("Lead Engineer · Full-stack & Applied AI"));
});

test("hero sub-copy names the end-to-end stack", { skip }, () => {
  assert.ok(
    /React\/TypeScript, Java\/Spring Boot, Python and GCP[^"]*AI tooling/.test(bundles),
    "hero sub-copy missing"
  );
});

test("hero CTAs: view projects, download CV, chat", { skip }, () => {
  assert.ok(/href:"#projects"[^}]*\},"View projects"/.test(bundles), "View projects CTA must target #projects");
  // The href is the shared CV_PATH constant (src/data/cv.mjs), so the minified
  // call site holds a variable; the rendered href is checked in
  // test/pages/index.test.mjs. Here, check the CTA has an href and the path ships.
  assert.ok(/href:[^,}]+[^}]*\},"Download CV"/.test(bundles), "Download CV CTA needs an href");
  assert.ok(bundles.includes('"/Lymperopoulos_G_CV_2026.pdf"'), "CV path missing from bundles");
  assert.ok(/type:"button"[^}]*\},"Chat with me"/.test(bundles), "Chat CTA button missing");
});

test("About section is gone and nothing links to it", { skip }, () => {
  assert.ok(!bundles.includes('"#about"'), "a link still targets #about");
  assert.ok(!bundles.includes('id:"about"'), "About section still rendered");
  assert.ok(!bundles.includes('"About me"'), "About heading still present");
});

test("head carries the new title, description and keywords", { skip }, () => {
  assert.match(html, /<title[^>]*>Georgios Lymperopoulos \| Lead Engineer · Full-stack & Applied AI<\/title>/);
  const keywords = html.match(/<meta[^>]*name="keywords"[^>]*content="([^"]*)"/);
  assert.ok(keywords, "keywords meta missing");
  assert.match(keywords[1], /applied AI/);
  assert.doesNotMatch(keywords[1], /\b(PHP|WordPress|Drupal|Angular)\b/i);
  const description = html.match(/<meta[^>]*name="description"[^>]*content="([^"]*)"/);
  assert.match(description[1], /Athens, Greece/);
});

test('built site never says "Frontend Architect"', { skip }, () => {
  assert.ok(!/frontend architect\b/i.test(html + bundles), 'found "Frontend Architect"');
});
