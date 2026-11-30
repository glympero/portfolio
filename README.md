# Personal Portfolio | V1

## Chat with George: knowledge source

The chatbot answers only from the markdown files in `data/knowledge/` (one file per site section or CV area). They are public, so keep them to the same wording as the site and the CV. `npm test` checks them for banned or confidential claims.

After changing them, build a new vector store:

```sh
# See what would be uploaded. Needs no API key and calls no API.
node scripts/build-knowledge-vector-store.mjs --dry-run

# Create a new vector store from data/knowledge/ and print its ID.
# Reads OPENAI_API_KEY from the repo-root .env (or pass --env <path>).
node scripts/build-knowledge-vector-store.mjs
node scripts/build-knowledge-vector-store.mjs --env /path/to/.env
```

The script always creates a **new** store. It never modifies or deletes an existing one, so the live chatbot keeps its current store until you set `VECTOR_STORE_ID` to the printed ID (in `.env` locally and in the Netlify environment) and redeploy. Delete old stores yourself in the OpenAI dashboard once you no longer need them.

### Before each deploy: run the chat evals

The evals are **not automated** (they call the OpenAI API and cost money), so run them by hand before every deploy that touches the chatbot, its knowledge files or its rules:

```sh
npm run eval:chat
```

They ask about 20 questions, including traps (shipped to production? data scientist? freelance? Principal/Staff?), against the store in `VECTOR_STORE_ID` and write the result to `src/data/chatEvalResult.json`, which the "How this works" panel shows. Commit that file with the deploy.

When the knowledge files changed, switch stores like this:

1. Build a new store: `node scripts/build-knowledge-vector-store.mjs` and note the printed ID.
2. Evaluate the new store before switching: `npm run eval:chat -- --vector-store <new id>`.
3. If every case passes, set `VECTOR_STORE_ID` to the new ID in `.env` and in the Netlify environment, commit `src/data/chatEvalResult.json`, and deploy.
4. If a case fails, fix the knowledge files or the chatbot rules and repeat from step 1. The live chatbot keeps using its old store until step 3.

Local files that must never be committed: `.env` (keys) and `.scratch/` (planning notes, plus `.scratch/private-banned-terms.txt`, extra confidential patterns that `npm test` adds to its banned-term scans when the file exists).
