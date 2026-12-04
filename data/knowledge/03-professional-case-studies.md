# Professional case studies (Netcompany)

Section: Professional case studies. Source: the Professional section of the portfolio site and the Netcompany role on my CV. This is work I do as Lead Engineer at Netcompany Intrasoft. It is described at the level of concepts only.

## EUIPO website modernisation

- Stack: Next.js, Storyblok, micro-frontends, OIDC.
- Link: https://www.euipo.europa.eu/en
- Problem: The EUIPO public website and its user area ran on a legacy Liferay portal. It needed a modern, maintainable frontend that teams could build on independently, on top of separate backend microservices.
- My scope: technical lead for EUIPO front-office modernisation: the public website, digital filing flows for trademarks and designs, and the user area.

What I built:

- Led the move of www.euipo.europa.eu from Liferay to Next.js with Storyblok as a headless CMS.
- Shared npm packages for the design system and OIDC authentication. The API client gets the token straight from the auth package and adds it to requests, so consuming apps never handle auth themselves.
- Several micro-frontends that rebuild the legacy user area, each on top of its own microservices.
- Messaging between micro-frontends through the BroadcastChannel API, so they stay in sync without being coupled to each other.
- Reusable optimistic UI patterns and code standards: SonarQube, pre-commit hooks, shared review practices.

How I know it works:

- It is the live public website of the EU Intellectual Property Office, which anyone can open.
- Teams consume the shared design system and auth packages instead of re-implementing them, so every app looks and signs in the same way.

## Software Factory

- What it is: an agent-based delivery workflow at Netcompany.
- Problem: AI coding agents are fast but drift: they lose context on big tasks, wander outside the requirements and are hard to review. A department of 50+ developers at Netcompany needed one shared, reviewable way to deliver with them.

What I built:

- My personal workflow (grill the requirements, write a spec, split it into tickets for subagents to keep context small, review against the spec, then a retro) and my knowledge base practice (requirements, tickets and decisions kept current in Obsidian and used as the source of truth for code review) were the starting point for the department baseline, designed by a team of three.
- I authored the next two iterations, which extended a Java-only workflow to React micro-frontends and full-stack work.
- Screaming-architecture boundaries checked automatically, and fresh sessions between planning and implementation.
- Two-axis review: does the change meet the spec, and does it meet the standards.
- Tests written blind from the spec before any code, which implementers can't edit.
- MCP runtime checks against Figma designs and the live browser (console, DOM, accessibility), and API mocks validated against backend OpenAPI contracts.
- Parallel git worktrees with read-only reference repos, and periodic cleanup sweeps of instructions, dead code and drifted mocks.

How I know it works:

- It is the delivery workflow now used by all 50+ developers in my department.
- Progress is tracked with team-level delivery metrics only (DX Core 4 / DORA-style), with no individual tracking.
