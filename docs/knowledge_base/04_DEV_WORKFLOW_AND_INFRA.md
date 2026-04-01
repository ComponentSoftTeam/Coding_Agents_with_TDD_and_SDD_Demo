# Dev Workflow and Infrastructure

## Branching And Release Flow
- Treat `master` as the primary integration branch.
- Treat `release` as the publish branch for Docker, Sentry release creation, and autorelease jobs.
- Use short-lived feature branches that land through pull requests.
- PR titles must be semantic; the repo enforces this in CI.
- Use clear, short-lived branch names (optionally prefixed with `feat/`, `fix/`, or `chore/`) while semantic PR titles remain the enforced requirement.

## Versioning
- Package versions are workspace-managed and published from the repo release flow.
- Use SemVer-compatible changes for public package surface updates.
- Release automation targets `next` and `latest` tags through the release script and GitHub Actions.
- Apply SemVer defaults: patch for fixes/internal-safe changes, minor for backward-compatible features, major for breaking public API or behavior changes.

## Local Development
- Install dependencies with `yarn install`.
- Start the app with `yarn start` from the repo root or `yarn --cwd ./excalidraw-app start`.
- Run the app test suite with `yarn test:app`.
- Run lint/typecheck/format checks with the root scripts in `package.json`.
- Use `docker compose up` for the containerized local path when needed.
- Use the example workspaces only when validating consumer integration paths.

## Environment Model
- Local development uses `.env.development` / `.env.production` and Vite env vars.
- App-specific runtime flags include collaboration, Firebase, Sentry, PWA, and git-sha injection variables.
- Local Docker runs disable Sentry to avoid noise and privacy issues.
- There is no repo-managed local database seeding or migration workflow.
- Promotion flow is configuration-driven: PRs produce preview validation paths, merges to `master` advance integration, and `release` drives publish and release automation.

## Infrastructure As Code
- Local container behavior is defined by `Dockerfile` and `docker-compose.yml`.
- Hosting and deployment behavior are defined by `vercel.json` and GitHub Actions workflows.
- Release automation uses GitHub Actions for tests, linting, coverage reporting, Docker builds, Docker publish, size checks, and Sentry release uploads.
- Firebase operational rules live under `firebase-project/`.
- Treat this repository as the authoritative IaC source for what is versioned here; any external cloud provisioning is out of scope unless explicitly documented alongside code.