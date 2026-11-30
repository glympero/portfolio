// Some confidential terms must never appear in public copy, but the repo is
// public, so the terms themselves can't be committed either. They live in a
// gitignored local file (one regex per line, `#` for comments) and are added
// to the banned-term scans when present. CI and fresh clones skip them silently.
import { existsSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

export const PRIVATE_BANNED_TERMS_FILE =
  process.env.PRIVATE_BANNED_TERMS_FILE || join(root, ".scratch", "private-banned-terms.txt");

export const loadPrivateBannedTerms = (file = PRIVATE_BANNED_TERMS_FILE) => {
  if (!existsSync(file)) return [];
  return readFileSync(file, "utf8")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => new RegExp(line, "i"));
};

// Labelled entries for the [why, pattern] scan tables used by the tests.
export const privateBannedRules = (file) =>
  loadPrivateBannedTerms(file).map((pattern) => ["private confidential term", pattern]);
