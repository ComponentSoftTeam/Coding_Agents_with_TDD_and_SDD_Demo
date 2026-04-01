# AI System Rules

## Mandatory Rules
- Treat this repository as a TypeScript monorepo with a public React package and a separate app shell.
- Preserve the `@excalidraw/*` package boundaries.
- Use existing helpers and internal packages before adding new abstractions.
- Keep changes minimal, local, and consistent with the current file style.
- Prefer the root scripts and workspace conventions instead of inventing new build steps.

## Preferred Libraries And Utilities
- Use `app-jotai` instead of importing from `jotai` directly.
- Use existing `firebase.ts`, `localStorage.ts`, `tabSync.ts`, and `TTDStorage.ts` helpers for persistence flows.
- Use `sentry.ts` for telemetry behavior; do not create a second telemetry bootstrapper.
- Use the shared package modules in `packages/common`, `packages/element`, `packages/math`, and `packages/utils`.
- Use the existing Vite/Vitest setup and path aliases.

## Do Not Do This
- Do not hardcode secrets, room keys, Firebase config, Sentry DSNs, or deployment tokens.
- Do not bypass encryption, sanitization, or link-validation paths.
- Do not import `jotai` directly or introduce a competing state library.
- Do not add a backend service assumption; this repo is frontend-first and depends on external managed services.
- Do not weaken lint, typecheck, prettier, coverage, or semantic-PR gates.
- Do not widen public package APIs without treating the change as potentially breaking.
- Do not add noisy logging or new telemetry sinks when Sentry already covers the need.

## Security Boundaries
- Keep collaboration payloads encrypted and room-key guarded.
- Respect browser-storage limitations and failure paths; never assume localStorage, IndexedDB, or service workers are always available.
- Preserve Sentry filtering for known benign browser errors.
- Never circumvent access control by assuming link possession equals full trust outside the documented collaboration flow.

## Writing And Formatting Rules
- Write TypeScript that matches the existing strict style and alias layout.
- Keep imports ordered and use type-only imports where appropriate.
- Place shared logic in the smallest appropriate package, not in the app shell.
- Keep tests mocked at the boundary of external systems.
- Update docs with explicit assumptions when a requirement is not explicit in code or repo config.

## Execution Policy
- If a requirement is missing from code, Confluence, Jira, or git history, apply the safest repo-consistent assumption and document it clearly.
- If a change touches public behavior, check package docs and compatibility impact first.
- If a change affects collaboration, encryption, persistence, or release automation, verify the corresponding workflow files and helpers before editing.
