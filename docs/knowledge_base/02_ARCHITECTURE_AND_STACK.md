# Architecture and Stack

## Stack
- **Monorepo manager**: Yarn 1.22.22 workspaces.
- **Runtime baseline**: Node >= 18.
- **Frontend framework**: React 19.0.0.
- **Build tool**: Vite 5.0.12.
- **Language**: TypeScript 5.9.3 with strict mode enabled.
- **Testing**: Vitest 3.0.6, jsdom, @testing-library, and vitest-canvas-mock.
- **Linting / formatting**: ESLint via @excalidraw/eslint-config plus Prettier via @excalidraw/prettier-config.

## Deployment Topology
- The repository is a **frontend-first monorepo**.
- There is **no dedicated backend service** in this repo.
- Runtime dependencies are external services: Firebase, Socket.IO collaboration server, Sentry, Vercel, and Docker-based deployment paths.
- The app is effectively a static SPA/PWA with remote collaboration and persistence services.

## Repository Boundaries
- `packages/excalidraw`: public React component package and main integration surface.
- `packages/common`, `packages/element`, `packages/math`, `packages/utils`: shared primitives and internal libraries.
- `excalidraw-app`: hosted app shell, collaboration flow, persistence, telemetry, and UI chrome.
- `examples/*`: consumer integration examples.
- `firebase-project`: Firebase rules and indexing artifacts.

## State And Data Flow
- Local scene state is managed in the client via Jotai and package state helpers.
- Browser persistence uses localStorage and IndexedDB.
- Collaboration sync uses Socket.IO plus Firebase Firestore/Storage for encrypted scene and file persistence.
- Scene reconciliation and versioning are handled in app-side Firebase helpers before writes are committed.
- The app uses browser storage as an offline/autosave layer and treats collaboration as an opt-in workflow.

## External Integrations
- **Firebase 11.3.1**: Firestore and Storage for collaborative scene/file persistence.
- **Socket.IO client 4.7.2**: live collaboration transport.
- **Sentry/browser 9.0.1**: error telemetry, console capture, and feature flags.
- **Crowdin**: translation workflow.
- **Vercel**: production hosting and branch-based deployment config.
- **Docker**: local and release image workflows.
- **PWA tooling**: vite-plugin-pwa and service worker support.

## Authentication And Secrets
- Firebase config is injected through `VITE_APP_FIREBASE_CONFIG`.
- Collaboration endpoints are injected through `VITE_APP_WS_SERVER_URL` and related env vars.
- Sentry is disabled locally and in Docker via `VITE_APP_DISABLE_SENTRY`.
- GitHub Actions secrets are used for release and publish workflows.
- Do not hardcode secrets, room keys, or service tokens in source.

## Storage And Caching
- Primary persistent browser stores: localStorage and IndexedDB.
- Remote document storage: Firestore collections and Firebase Storage blobs.
- Asset caching is controlled with cache-control headers and file-age constants.
- There is no repo-managed Redis, Kafka, RabbitMQ, or SQL database layer.
- Assume any additional production infrastructure is external to this codebase and does not change implementation requirements inside this repository.