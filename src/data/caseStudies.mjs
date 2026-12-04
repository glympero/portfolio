/**
 * Case studies shown in the Projects (Personal) and Professional sections.
 *
 * Each entry is rendered by components/caseStudy/caseStudyCard.js, so adding a
 * case study is a data-only change. Shape:
 *   slug        unique id, also used for DOM ids
 *   provenance  one of PROVENANCE
 *   title       project name
 *   tagline     one-line summary / stack
 *   problem     string
 *   built       string[]  ("What I built")
 *   proof       string[]  ("How I know it works")
 *   links       { label, url, ariaLabel }[]
 *
 * Text may wrap phrases in **double asterisks** to render them as emphasis.
 */

export const PROVENANCE = Object.freeze(["Professional", "Personal"]);

export const caseStudies = [
  {
    slug: "system-graph",
    provenance: "Personal",
    title: "system-graph",
    tagline: "Python, React 19, TypeScript, sigma.js, MCP",
    problem:
      "Architecture diagrams drift because people draw them. I wanted a map of a microservice estate that is **built from the code itself**, so it stays true and every line on it can be traced back to a source.",
    built: [
      "A **Python (stdlib only) extraction pipeline** with 9 plugin extractors: Express and Spring routes, fetch/axios/RestClient calls, Kafka, Flyway, SQL usage, Kubernetes Deployments/HPAs/PDBs, Terraform Pub/Sub and declared dependencies.",
      "**Provenance on every edge**: file, line, extractor and confidence, so any connection in the graph can be checked against the code.",
      "A **rules engine** with 8 rules that flags risky patterns across the estate.",
      "A **React 19 + TypeScript + sigma.js explorer** with lenses, Ctrl+K questions, shareable URL state and WCAG 2.1 AA accessibility.",
      "An **MCP server with 12 tools** on the same TypeScript core, so AI assistants can query the graph too.",
    ],
    proof: [
      "A **golden test** asserts exactly the 11 planted findings in a 9-service demo estate: no more, no fewer.",
      "**Byte-identical, deterministic builds** and an atomic publish step.",
      "**CI** runs 25 Python tests, 18 Vitest tests and Playwright end-to-end tests, then deploys the demo to GitHub Pages.",
      "Design decisions are recorded as **ADRs** in the repo.",
    ],
    links: [
      {
        label: "Live demo",
        url: "https://glympero.github.io/system-graph/",
        ariaLabel: "system-graph live demo (opens in a new tab)",
      },
      {
        label: "GitHub repo",
        url: "https://github.com/glympero/system-graph",
        ariaLabel: "system-graph source code on GitHub (opens in a new tab)",
      },
    ],
  },
  {
    slug: "feedback-tagger",
    provenance: "Personal",
    title: "feedback-tagger",
    tagline: "Java 21, Google Cloud Functions, Gemini 2.5 Flash on Vertex AI, BigQuery",
    problem:
      "Free-text complaints are unreadable at scale. I wanted to know **why** unhappy customers were unhappy, grouped by category, in a way that can be **audited and compared over time**.",
    built: [
      "A **deployable Java 21 Cloud Function** that labels unhappy feedback with Gemini 2.5 Flash on Vertex AI, reading from and writing to BigQuery. HTTP and Pub/Sub triggers both go through **one service**.",
      "**Model output is treated as untrusted**: it must be JSON, the category must come from a fixed label set and confidence is clamped. Unusable output gets one retry, then a safe 'other' fallback, so it never stores a made-up label.",
      "**Prompt-injection defence**: customer text sits inside delimiters it cannot close, and the labelled data set includes an injection attempt.",
      "**Temperature 0**, with the model and prompt version stored on every row so prompt changes can be compared.",
      "Interfaces with an **offline keyword baseline** and local storage, so it runs with no cloud account. The deploy config keeps the HTTP endpoint private and gives the service account only the roles it needs.",
    ],
    proof: [
      "An **offline eval CLI** scores a hand-labelled data set, reporting accuracy, how often it falls back to 'other', and per-label recall.",
      "The **keyword baseline scores 55.9% accuracy**. That is the bar the Gemini classifier has to beat.",
      "**CI runs the tests and the keyword baseline eval on every push to main and every pull request**.",
    ],
    links: [
      {
        label: "GitHub repo",
        url: "https://github.com/glympero/feedback-tagger",
        ariaLabel: "feedback-tagger source code on GitHub (opens in a new tab)",
      },
    ],
  },
  {
    slug: "house-price-predictor",
    provenance: "Personal",
    title: "house-price-predictor",
    tagline: "Python, scikit-learn, FastAPI, Docker",
    problem:
      "Estimate house price per unit area **consistently** from a home's age, how accessible it is and where it is, and be honest about how far that estimate can be trusted.",
    built: [
      "Uses the **UCI Real Estate Valuation data** (414 transactions), **pinned by SHA-256** so a changed file is rejected.",
      "**EDA on training rows only**, then a model comparison with **location-grouped cross-validation**, so the same location never sits on both sides of a split.",
      "**Bounded tuning** over small predefined grids and a **protected final evaluation** scored once on a holdout.",
      "**Histogram gradient boosting** selected, with **linear regression kept as an interpretable benchmark**.",
      "A **FastAPI service** with a demo UI, a Docker image and CI, plus monitoring notes.",
    ],
    proof: [
      "The **selection rule was declared up front**: lowest grouped-CV error wins, then the model is frozen and scored once on the holdout.",
      "**Honest disclosure**: a later nested-CV check didn't clearly separate histogram gradient boosting from random forest, and the README says so.",
    ],
    links: [
      {
        label: "GitHub repo",
        url: "https://github.com/glympero/house-price-predictor",
        ariaLabel: "house-price-predictor source code on GitHub (opens in a new tab)",
      },
    ],
  },
  // Professional entries: concepts only. No internal names, URLs, commands,
  // version numbers, model names or uncleared numbers (the repo is public).
  {
    slug: "euipo-modernisation",
    provenance: "Professional",
    title: "EUIPO website modernisation",
    tagline: "Next.js, Storyblok, micro-frontends, OIDC",
    problem:
      "The EUIPO public website and its user area ran on a **legacy Liferay portal**. It needed a modern, maintainable frontend that teams could build on independently, on top of separate backend microservices.",
    built: [
      "Led the move from Liferay to **Next.js with Storyblok** as a headless CMS.",
      "Shared npm packages for the **design system** and **OIDC authentication**. The API client gets the token straight from the auth package and adds it to requests, so consuming apps never handle auth themselves.",
      "Several **micro-frontends** that rebuild the legacy user area, each on top of its own microservices.",
      "Messaging between micro-frontends through the **BroadcastChannel API**, so they stay in sync without being coupled to each other.",
    ],
    proof: [
      "It is the **live public website** of the EU Intellectual Property Office, which anyone can open.",
      "Teams consume the **shared design system and auth packages** instead of re-implementing them, so every app looks and signs in the same way.",
    ],
    links: [
      {
        label: "www.euipo.europa.eu",
        url: "https://www.euipo.europa.eu/en",
        ariaLabel: "EUIPO public website (opens in a new tab)",
      },
    ],
  },
  {
    slug: "software-factory",
    provenance: "Professional",
    title: "Software Factory",
    tagline: "Agent-based delivery workflow at Netcompany",
    problem:
      "AI coding agents are fast but drift: they lose context on big tasks, wander outside the requirements and are hard to review. A department of **50+ developers at Netcompany** needed one shared, reviewable way to deliver with them.",
    built: [
      "My **personal workflow** (grill the requirements, write a spec, split it into tickets for subagents to keep context small, review against the spec, then a retro) and my **knowledge base** practice (requirements, tickets and decisions kept current in Obsidian and used as the source of truth for code review) were the starting point for the department baseline, designed by a **team of three**.",
      "I **authored the next two iterations**, which extended a Java-only workflow to **React micro-frontends and full-stack work**.",
      "**Screaming-architecture boundaries** checked automatically, and **fresh sessions** between planning and implementation.",
      "**Two-axis review**: does the change meet the spec, and does it meet the standards.",
      "**Tests written blind from the spec** before any code, which implementers can't edit.",
      "**MCP runtime checks** against Figma designs and the live browser (console, DOM, accessibility), and **API mocks validated** against backend OpenAPI contracts.",
      "**Parallel git worktrees** with read-only reference repos, and periodic cleanup sweeps.",
    ],
    proof: [
      "It is the delivery workflow now used by **all 50+ developers** in my department.",
      "Progress is tracked with **team-level delivery metrics only** (DX Core 4 / DORA-style), with no individual tracking.",
    ],
    // Internal work with no public page, so the card shows no Links part.
    links: [],
  },
];

export const caseStudiesBy = (provenance) =>
  caseStudies.filter((c) => c.provenance === provenance);
