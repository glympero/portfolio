import { test } from "node:test";
import assert from "node:assert/strict";
import { caseStudies, PROVENANCE } from "../../src/data/caseStudies.mjs";
import { privateBannedRules } from "../support/privateBannedTerms.mjs";

const bySlug = (slug) => caseStudies.find((c) => c.slug === slug);

test("system-graph is a Personal case study", () => {
  const sg = bySlug("system-graph");
  assert.ok(sg, "system-graph case study exists");
  assert.equal(sg.provenance, "Personal");
  assert.equal(sg.title, "system-graph");
});

test("system-graph links to its repo and live demo", () => {
  const urls = bySlug("system-graph").links.map((l) => l.url);
  assert.deepEqual(urls.sort(), [
    "https://github.com/glympero/system-graph",
    "https://glympero.github.io/system-graph/",
  ]);
});

test("system-graph proof cites the golden test and CI counts from the spec", () => {
  const proof = bySlug("system-graph").proof.join(" ");
  assert.match(proof, /11 planted findings/);
  assert.match(proof, /25 Python tests/);
  assert.match(proof, /18 Vitest/);
});

test("every case study fills the card contract", () => {
  const slugs = new Set();
  for (const c of caseStudies) {
    assert.ok(!slugs.has(c.slug), `unique slug ${c.slug}`);
    slugs.add(c.slug);
    assert.ok(PROVENANCE.includes(c.provenance), `${c.slug}: provenance`);
    assert.ok(c.title && c.problem, `${c.slug}: title and problem`);
    assert.ok(c.built.length > 0, `${c.slug}: what I built`);
    assert.ok(c.proof.length > 0, `${c.slug}: how I know it works`);
    assert.ok(Array.isArray(c.links), `${c.slug}: links array`);
    // Every Personal flagship has something a visitor can open; Professional
    // work may have no public page at all.
    if (c.provenance === "Personal") {
      assert.ok(c.links.length > 0, `${c.slug}: links`);
    }
    for (const l of c.links) {
      assert.match(l.url, /^https:\/\//, `${c.slug}: https link`);
      assert.ok(l.label && l.ariaLabel, `${c.slug}: link label + aria label`);
    }
  }
});

test("case study copy avoids banned claims and wording", () => {
  const banned =
    /pioneer|invent|spearhead|frontend architect|freelanc|data scientist|principal|staff engineer|fine-tun/i;
  for (const c of caseStudies) {
    const copy = [c.title, c.tagline, c.problem, ...c.built, ...c.proof].join(" ");
    assert.doesNotMatch(copy, banned, c.slug);
  }
});

test("Personal flagships appear in order: system-graph, feedback-tagger, house-price-predictor", () => {
  const personal = caseStudies
    .filter((c) => c.provenance === "Personal")
    .map((c) => c.slug);
  assert.deepEqual(personal, [
    "system-graph",
    "feedback-tagger",
    "house-price-predictor",
  ]);
});

test("feedback-tagger links only to its public repo", () => {
  const urls = bySlug("feedback-tagger").links.map((l) => l.url);
  assert.deepEqual(urls, ["https://github.com/glympero/feedback-tagger"]);
});

test("feedback-tagger proof names per-label recall and CI running tests plus the baseline eval", () => {
  const proof = bySlug("feedback-tagger").proof.join(" ");
  assert.match(proof, /per-label recall/);
  assert.match(proof, /CI runs the tests and the keyword baseline eval on every push to main and every pull request/);
});

test("feedback-tagger is Deployable and quotes only the 55.9% keyword baseline", () => {
  const ft = bySlug("feedback-tagger");
  const copy = [ft.tagline, ft.problem, ...ft.built, ...ft.proof].join(" ");
  assert.match(copy, /deployable/i);
  assert.match(copy, /55\.9%/);
  assert.doesNotMatch(copy, /shipped|deployed|production|netcompany|employer/i);
  assert.deepEqual(copy.match(/\d+(\.\d+)?%/g), ["55.9%"], "no Gemini accuracy figure");
});

test("house-price-predictor links to its public repo and discloses the nested-CV check", () => {
  const hpp = bySlug("house-price-predictor");
  assert.deepEqual(
    hpp.links.map((l) => l.url),
    ["https://github.com/glympero/house-price-predictor"],
  );
  const proof = hpp.proof.join(" ");
  assert.match(proof, /nested/i);
  assert.match(proof, /random forest/i);
});

// ---- Professional case studies (spec §2 confidentiality: concepts only) ----

const professional = caseStudies.filter((c) => c.provenance === "Professional");
const copyOf = (c) =>
  [
    c.title,
    c.tagline,
    c.problem,
    ...c.built,
    ...c.proof,
    ...c.links.flatMap((l) => [l.label, l.ariaLabel]),
  ].join(" ");

test("EUIPO website modernisation and Software Factory are Professional case studies", () => {
  assert.deepEqual(
    professional.map((c) => c.slug).sort(),
    ["euipo-modernisation", "software-factory"]
  );
});

test("EUIPO links only to the public site and states no numbers", () => {
  const euipo = bySlug("euipo-modernisation");
  assert.deepEqual(
    euipo.links.map((l) => l.url),
    ["https://www.euipo.europa.eu/en"]
  );
  assert.doesNotMatch(copyOf(euipo), /\d/, "no traffic, team or MFE counts");
});

test("Software Factory has no public link and credits the work as in the spec", () => {
  const sf = bySlug("software-factory");
  assert.deepEqual(sf.links, []);
  const copy = copyOf(sf);
  assert.match(copy, /50\+ developers at Netcompany/);
  assert.match(copy, /team of three/);
  assert.match(copy, /authored the next two iterations/);
});

const bannedProfessional = [
  ["version numbers", /\bv\d|\b\d+\.\d+\b|\bversion\b/i],
  ["command names", /(^|\s)\/[a-z]|`/i],
  [
    "local or internal URLs",
    /localhost|127\.0\.0\.1|\bhttp:\/\/|\.local\b|\.internal\b/i,
  ],
  [
    "model names",
    /\b(gpt|claude|gemini|llama|qwen|mistral|deepseek|opus|sonnet|haiku|codestral)\b/i,
  ],
  ["overclaiming verbs", /invent|pioneer|spearhead|eliminat\w* hallucination/i],
  [
    "titles other than Lead Engineer",
    /\barchitect\b|principal|staff engineer|team leader|head of|director|\bcto\b|manager/i,
  ],
  ["freelance work", /freelanc/i],
];

test("Professional copy contains none of the banned confidential terms", () => {
  for (const c of professional) {
    const copy = copyOf(c);
    for (const [what, pattern] of bannedProfessional) {
      assert.doesNotMatch(copy, pattern, `${c.slug}: ${what}`);
    }
    // Confidential names (e.g. the department) live in a gitignored local file.
    for (const [what, pattern] of privateBannedRules()) {
      assert.doesNotMatch(copy, pattern, `${c.slug}: ${what}`);
    }
  }
});

test("the banned-term check catches the terms it guards against", () => {
  const samples = {
    "version numbers": "methodology v3",
    "command names": "run /grill-me first",
    "local or internal URLs": "served on http://localhost:3000",
    "model names": "a self-hosted Qwen model",
    "overclaiming verbs": "eliminated hallucinations",
    "titles other than Lead Engineer": "as AI Systems Architect",
    "freelance work": "freelance client",
  };
  for (const [what, pattern] of bannedProfessional) {
    assert.match(samples[what], pattern, what);
  }
});
