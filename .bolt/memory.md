# Project memory

## Product intent & audience

- Scaffolded web app (Vite + React) with pages: home, explore, plans.
- Initial shape resembles a photo/jobs-style browsing app with subscription/plans; exact intent not yet confirmed.

## Brand personality & voice

- Not yet established; awaiting user direction.

## Visual design & UX direction

- Multi-page structure (home, explore, plans) suggests a marketing/browse flow with a plans/pricing page.
- No visual system, colors, or typography confirmed yet.

## Decisions, constraints & rationale

- Framework locked: Vite + React.
- Package manager is Bun (per lockfile) — npm installs crash; dependencies were restored with Bun (~550 packages).
- No `.bolt/prompt` present; no authoritative user instructions yet.
- No app code changes were needed for the dev-server fix — the issue was purely missing dependencies/incorrect tooling.

## Open questions & assumptions

- What is the app's core purpose and target audience?
- Which features matter first: data/database setup, page improvements, or fixes?
- Is the "photo/jobs" resemblance accurate or incidental to the scaffold?