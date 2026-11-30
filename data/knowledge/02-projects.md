# Projects (personal, open source)

Section: Projects. Source: the Projects section of the portfolio site and "Selected Projects" on my CV. These are personal projects I built in public. Each one has a repo you can read and a way to check that it works. None of them is client work.

## system-graph

- Stack: Python, React 19, TypeScript, sigma.js, MCP.
- Links: live demo https://glympero.github.io/system-graph/ and repo https://github.com/glympero/system-graph
- Problem: Architecture diagrams drift because people draw them. I wanted a map of a microservice estate that is built from the code itself, so it stays true and every line on it can be traced back to a source.

What I built:

- A Python (stdlib only) extraction pipeline with 9 plugin extractors: Express and Spring routes, fetch/axios/RestClient calls, Kafka, Flyway, SQL usage, Kubernetes Deployments/HPAs/PDBs, Terraform Pub/Sub and declared dependencies.
- Provenance on every edge: file, line, extractor and confidence, so any connection in the graph can be checked against the code.
- A rules engine with 8 rules that flags risky patterns across the estate.
- A React 19 + TypeScript + sigma.js explorer with lenses, Ctrl+K questions, shareable URL state and WCAG 2.1 AA accessibility.
- An MCP server with 12 tools on the same TypeScript core, so AI assistants can query the graph too. People and AI assistants get the same evidence-backed answers.

How I know it works:

- A golden test asserts exactly the 11 planted findings in a 9-service demo estate: no more, no fewer.
- Byte-identical, deterministic builds and an atomic publish step.
- CI on GitHub Actions runs lint, a strict typecheck, 25 Python tests, 18 Vitest tests and Playwright end-to-end tests, then publishes the demo to GitHub Pages.
- Design decisions are recorded as ADRs in the repo.

system-graph is the open-source rewrite of an internal architecture-graph tool I built at Netcompany.

## feedback-tagger

- Stack: Java 21, Google Cloud Functions, Gemini 2.5 Flash on Vertex AI, BigQuery, Pub/Sub.
- Link: repo https://github.com/glympero/feedback-tagger
- Problem: Free-text complaints are unreadable at scale. I wanted to know why unhappy customers were unhappy, grouped by category, in a way that can be audited and compared over time.

What I built:

- A deployable Java 21 Cloud Function that labels unhappy feedback with Gemini 2.5 Flash on Vertex AI, reading from and writing to BigQuery. HTTP and Pub/Sub triggers both go through one service.
- Model output is treated as untrusted: it must be JSON, the category must come from a fixed label set and confidence is clamped. Unusable output gets one retry, then a safe "other" fallback, so it never stores a made-up label.
- Prompt-injection defence: customer text sits inside delimiters it cannot close, and the labelled data set includes an injection attempt.
- Temperature 0, with the model and prompt version stored on every row so prompt changes can be compared.
- Interfaces with an offline keyword baseline and local storage, so it runs with no cloud account. The deploy config keeps the HTTP endpoint private and gives the service account only the roles it needs (least privilege).

How I know it works:

- An offline eval CLI scores a hand-labelled synthetic data set, reporting accuracy, how often it falls back to "other", and per-label recall. CI runs the tests and the keyword baseline eval on every push to main and every pull request.
- The keyword baseline scores 55.9% accuracy. That is the bar the Gemini classifier has to beat.

Status: feedback-tagger is **deployable**: it can be set up in a GCP project with the included least-privilege deploy configuration. It is a personal open-source project, not a production system. The Gemini evaluation has not been run yet, so there is no Gemini accuracy number.
The only measured accuracy so far is the keyword baseline: 55.9%.

## house-price-predictor

- Stack: Python, scikit-learn, FastAPI, Docker.
- Link: repo https://github.com/glympero/house-price-predictor
- Problem: Estimate house price per unit area consistently from a home's age, how accessible it is and where it is, and be honest about how far that estimate can be trusted.

What I built:

- Uses the UCI Real Estate Valuation data (414 transactions), pinned by SHA-256 so a changed file is rejected.
- EDA on training rows only, then a model comparison with location-grouped cross-validation, so the same location never sits on both sides of a split.
- Bounded tuning over small predefined grids and a protected final evaluation scored once on a holdout.
- Histogram gradient boosting selected, with linear regression kept as an interpretable benchmark.
- A FastAPI service with a demo UI, a Docker image and CI, plus monitoring notes.

How I know it works:

- The selection rule was declared up front: lowest grouped-CV error wins, then the model is frozen and scored once on the holdout.
- Honest disclosure: a later nested-CV check didn't clearly separate histogram gradient boosting from random forest, and the README says so.
