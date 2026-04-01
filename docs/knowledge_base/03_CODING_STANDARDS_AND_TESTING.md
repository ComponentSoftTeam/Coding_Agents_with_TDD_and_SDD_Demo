# Coding Standards and Testing

## Code Style
- Use TypeScript with strict mode and prefer explicit types at module boundaries.
- Prefer `type` imports; the lint config enforces consistent type-import style.
- Keep imports ordered as builtin, external, internal, parent, sibling, index, object, type.
- Do not import from `jotai` directly; use the app-specific wrapper modules.
- Preserve the existing file/module split across `packages/*` and `excalidraw-app`.

## Naming And Structure
- Keep package names aligned with the `@excalidraw/*` alias scheme.
- Put shared logic in `packages/common`, `packages/element`, `packages/math`, or `packages/utils` instead of duplicating it in the app.
- Keep app-only behavior in `excalidraw-app`.
- Favor small, composable helpers over deep inheritance or framework-specific abstraction layers.

## Error Handling And Observability
- Route runtime telemetry through `excalidraw-app/sentry.ts`.
- Keep Sentry noise low; local and Docker runs should disable it.
- Preserve existing ignores for browser storage, service-worker asset churn, and benign console noise.
- Do not replace the existing error flow with custom logging stacks unless explicitly required.

## API Design Principles
- The public package API is the contract; treat prop and child-component changes as breaking unless versioned.
- Preserve the documented integration surface in `packages/excalidraw` and associated Confluence docs.
- Do not add hidden global state to the public package API.
- Do not introduce new network APIs inside the component package unless the repo already models them as optional integrations.

## Dependency Management
- Prefer existing internal packages and helpers before adding new dependencies.
- Introduce a new dependency only when the current codebase cannot reasonably provide the same behavior.
- Keep versions pinned consistently with the rest of the workspace.
- Update workspace-level scripts and package manifests together when changing build/test behavior.

## Testing
- Primary test runner: Vitest.
- Test environment: jsdom with shared setup in `setupTests.ts`.
- Keep browser and canvas polyfills in the shared setup, not in individual tests.
- Coverage thresholds are enforced in `vitest.config.mts` at the repo level.
- Distinguish unit tests, integration-style UI tests, and browser behavior tests; keep them in the narrowest layer that exercises the behavior.
- Preserve mocked external services in tests instead of calling real Firebase, Socket.IO, or Sentry endpoints.

## CI And Quality Gates
- PRs run lint, prettier, typecheck, and coverage reporting.
- Master pushes run the Vitest app suite.
- Release branch pushes run Docker build, Sentry release upload, and Docker publish workflows.
- Bundle size is checked for `packages/excalidraw` on pull requests.
- PR titles must satisfy the semantic title workflow.

## Working Assumptions
- Require at least one maintainer review for non-trivial pull requests before merge.
- Keep or raise existing repository coverage thresholds; do not lower them without explicit justification.
- Treat end-to-end browser automation as optional and external unless it is explicitly added to this repository's CI workflows.