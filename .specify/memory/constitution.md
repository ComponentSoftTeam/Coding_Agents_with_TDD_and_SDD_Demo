<!--
Sync Impact Report
- Version change: n/a → 1.0.0
- Modified principles: added initial principles (Public Package Contract; Collaboration and Security First; Shared Logic Before Duplication; Testing and Quality Gates Are Mandatory; Release Discipline and Low-Noise Observability)
- Added sections: Architecture and Security Constraints; Development Workflow and Quality Gates
- Removed sections: none
- Templates requiring updates:
  - ✅ .specify/templates/plan-template.md
  - ✅ .specify/templates/tasks-template.md
  - ✅ .specify/templates/spec-template.md (reviewed; no content change needed)
- Follow-up TODOs: none
-->

# Excalidraw Constitution

## Core Principles

### Public Package Contract
The public React package in `packages/excalidraw` is the primary external
contract. Treat prop changes, child-component changes, exports, and integration
behavior as compatibility-sensitive. Preserve the existing package boundaries
in `packages/common`, `packages/element`, `packages/math`, and `packages/utils`;
do not duplicate shared logic inside the app shell when a shared package can
own it. Breaking changes require explicit SemVer-major intent, documentation
updates, and a migration path.

### Collaboration and Security First
Real-time collaboration, encryption, room keys, and browser persistence are
security boundaries, not convenience features. Never hardcode secrets,
room keys, Firebase config, or deployment tokens; never bypass link validation,
sanitization, or encryption flows; and never introduce a backend trust model
that is not already represented in the repository. Collaboration payloads must
remain encrypted end to end, and browser-storage paths must fail safely when the
environment is degraded or unavailable.

### Shared Logic Before Duplication
Prefer existing helpers, internal packages, and workspace scripts before adding
new abstractions or dependencies. Use `app-jotai` rather than importing from
`jotai` directly, use the existing persistence and telemetry helpers, and keep
app-only behavior in `excalidraw-app`. New code should live in the smallest
appropriate layer and remain portable across the package and app entry points.

### Testing and Quality Gates Are Mandatory
TypeScript strict mode, linting, formatting, and Vitest coverage thresholds are
baseline requirements, not optional checks. New behavior must be tested at the
narrowest useful layer, with browser, canvas, collaboration, and external
service behavior mocked at the boundary. Changes that affect public APIs,
collaboration, persistence, or release automation require targeted validation
before merge.

### Release Discipline and Low-Noise Observability
Treat `master` as the integration branch and `release` as the publish branch.
Public-facing changes must follow SemVer-compatible versioning, semantic PR
titles, and the existing release scripts and workflows. Sentry is the only
approved telemetry path; keep it disabled locally and in Docker, preserve known
benign-error filtering, and avoid adding noisy logging or parallel telemetry
sinks.

## Architecture and Security Constraints

- The repository is a frontend-first monorepo built around Yarn 1.22.22,
  Node 18+, React 19, Vite 5, and TypeScript 5.9 in strict mode.
- Runtime integrations are external: Firebase, Socket.IO collaboration services,
  Sentry, Vercel, Docker, and Crowdin.
- Browser persistence uses localStorage, IndexedDB, and autosave behavior; remote
  collaboration uses Firebase Firestore and Storage for encrypted scene and file
  persistence.
- Environment variables must stay explicit and repository-scoped; never commit
  secrets or encode deployment credentials in source.

## Development Workflow and Quality Gates

- Use short-lived feature branches and semantic PR titles; rely on the root
  scripts in `package.json` for build, test, lint, and release behavior.
- Validate public package changes against consumer examples in `examples/` when
  the integration surface changes.
- Keep documentation aligned with code when a change touches the public package
  API, collaboration behavior, persistence, release automation, or workflow.
- Preserve maintainers-only release and review controls through source control;
  there is no app-level admin model in this repository.

## Governance

This constitution supersedes conflicting guidance in other repository docs when
it speaks to architecture, workflow, testing, release, or security. Amendments
require a written rationale, a version bump, and a sync update to any dependent
templates or guidance files that the change affects.

Versioning follows SemVer-style governance rules: MAJOR for breaking principle or
policy changes, MINOR for new principles or materially expanded guidance, and
PATCH for clarifications or wording fixes. Compliance reviews for pull requests
must verify public API impact, collaboration and security boundaries, testing
gates, and release implications; if a change cannot fully comply, the exception
must be documented in the relevant plan or spec.

**Version**: 1.0.0 | **Ratified**: 2026-03-20 | **Last Amended**: 2026-03-20