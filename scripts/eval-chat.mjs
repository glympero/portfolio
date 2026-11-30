// Runs the "Chat with George" eval set (data/evals/chatEvalCases.mjs) against
// askGeorge, prints PASS/FAIL per case and the overall pass rate, and saves the
// latest result to src/data/chatEvalResult.json for the site to show.
//
// Usage:
//   npm run eval:chat -- [--env <path>] [--vector-store <id>] [--out <path>]
//
//   --env <path>          .env with OPENAI_API_KEY and VECTOR_STORE_ID (default: repo-root .env)
//   --vector-store <id>   evaluate this store instead of VECTOR_STORE_ID, e.g. a new
//                         store from scripts/build-knowledge-vector-store.mjs
//   --out <path>          where to write the result JSON (default: src/data/chatEvalResult.json)
//
// Exits non-zero when any case fails. Never prints the API key.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { CHAT_EVAL_CASES } from "../data/evals/chatEvalCases.mjs";
import { runEvals, writeEvalResult } from "../src/chat/evals.mjs";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const VALUE_OPTIONS = {
  "--env": (options, value) => ({ ...options, envPath: path.resolve(value) }),
  "--vector-store": (options, value) => ({ ...options, vectorStoreId: value }),
  "--out": (options, value) => ({ ...options, outPath: path.resolve(value) }),
};

export const parseArgs = (argv) => {
  let options = {
    envPath: path.join(repoRoot, ".env"),
    vectorStoreId: undefined,
    outPath: path.join(repoRoot, "src", "data", "chatEvalResult.json"),
  };
  for (let i = 0; i < argv.length; i += 1) {
    const apply = VALUE_OPTIONS[argv[i]];
    if (!apply) throw new Error(`Unknown option: ${argv[i]}`);
    const value = argv[i + 1];
    if (!value || value.startsWith("--")) throw new Error(`${argv[i]} needs a value`);
    options = apply(options, value);
    i += 1;
  }
  return options;
};

export const resolveVectorStoreId = (options, env) => options.vectorStoreId ?? env.VECTOR_STORE_ID;

const printResult = ({ id, pass, reply, reasons }) => {
  console.log(`${pass ? "PASS" : "FAIL"}  ${id}`);
  if (!pass) {
    reasons.forEach((reason) => console.log(`        - ${reason}`));
    console.log(`        reply: ${reply.replace(/\s+/g, " ").slice(0, 300)}`);
  }
};

const main = async () => {
  const options = parseArgs(process.argv.slice(2));
  if (fs.existsSync(options.envPath)) process.loadEnvFile(options.envPath);
  if (!process.env.OPENAI_API_KEY) {
    throw new Error(`OPENAI_API_KEY is not set (looked in ${options.envPath} and the environment)`);
  }
  const vectorStoreId = resolveVectorStoreId(options, process.env);
  if (!vectorStoreId) throw new Error("No vector store: pass --vector-store or set VECTOR_STORE_ID");

  const { default: OpenAI } = await import("openai");
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  console.log(`Running ${CHAT_EVAL_CASES.length} chat evals against ${vectorStoreId}\n`);
  const { summary } = await runEvals({
    cases: CHAT_EVAL_CASES,
    client,
    vectorStoreId,
    onResult: printResult,
  });

  const saved = writeEvalResult(options.outPath, summary);
  console.log(`\nPassed ${saved.passed}/${saved.total} (${saved.rate}%) on ${saved.date}`);
  console.log(`Saved to ${path.relative(repoRoot, options.outPath)}`);
  if (saved.passed < saved.total) process.exitCode = 1;
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main().catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
