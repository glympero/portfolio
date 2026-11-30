// Builds a NEW OpenAI vector store for "Chat with George" from the markdown
// files in data/knowledge/ and prints its ID.
//
// It never modifies or deletes an existing store, so the live chatbot keeps
// using its current store until VECTOR_STORE_ID is switched on deploy.
//
// Usage:
//   node scripts/build-knowledge-vector-store.mjs [--dry-run] [--env <path>]
//
//   --dry-run     list what would be uploaded; needs no API key, calls no API
//   --env <path>  .env file to read OPENAI_API_KEY from (default: repo-root .env)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const KNOWLEDGE_DIR = path.join(repoRoot, "data", "knowledge");
const STORE_NAME = "george-portfolio-knowledge";

// Only markdown files directly in the folder, in a stable order.
export const selectKnowledgeFiles = (dir = KNOWLEDGE_DIR) =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
    .map((entry) => path.join(dir, entry.name))
    .sort();

export const parseArgs = (argv) => {
  const options = { dryRun: false, envPath: path.join(repoRoot, ".env") };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--dry-run") options.dryRun = true;
    else if (arg === "--env") {
      const value = argv[i + 1];
      if (!value) throw new Error("--env needs a path");
      options.envPath = path.resolve(value);
      i += 1;
    } else throw new Error(`Unknown option: ${arg}`);
  }
  return options;
};

const loadEnv = (envPath) => {
  if (fs.existsSync(envPath)) process.loadEnvFile(envPath);
};

const relative = (file) => path.relative(repoRoot, file).split(path.sep).join("/");

const main = async () => {
  const { dryRun, envPath } = parseArgs(process.argv.slice(2));
  const files = selectKnowledgeFiles();
  if (files.length === 0) throw new Error(`No .md files in ${relative(KNOWLEDGE_DIR)}`);

  console.log(`Knowledge files (${files.length}):`);
  files.forEach((file) => console.log(`  ${relative(file)}`));
  console.log(
    "A new vector store will be created; nothing is modified or deleted in any existing store."
  );

  if (dryRun) {
    console.log("Dry run: no API calls made.");
    return;
  }

  loadEnv(envPath);
  if (!process.env.OPENAI_API_KEY) {
    throw new Error(`OPENAI_API_KEY is not set (looked in ${envPath} and the environment)`);
  }

  const { default: OpenAI } = await import("openai");
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

  const store = await client.vectorStores.create({ name: STORE_NAME });
  const batch = await client.vectorStores.fileBatches.uploadAndPoll(store.id, {
    files: files.map((file) => fs.createReadStream(file)),
  });

  console.log(`Upload status: ${batch.status} (${JSON.stringify(batch.file_counts)})`);
  if (batch.status !== "completed" || batch.file_counts?.failed) {
    throw new Error(`Upload did not complete cleanly for store ${store.id}`);
  }
  console.log(`NEW VECTOR_STORE_ID: ${store.id}`);
  console.log("Set VECTOR_STORE_ID to this value on deploy to switch the chatbot over.");
};

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main().catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
