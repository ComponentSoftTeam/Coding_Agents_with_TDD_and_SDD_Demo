# Project Identity and Domain

## Mission
Build and maintain Excalidraw: an open-source, hand-drawn style whiteboard for sketching diagrams, wireframes, and collaborative visual communication.

## Domain Language
- **Excalidraw editor**: the core whiteboard component exposed as the npm package.
- **Excalidraw app**: the hosted product at excalidraw.com and its repo-owned app shell.
- **Scene**: the drawing state, including elements and app state.
- **Element**: a drawable object such as a rectangle, arrow, line, image, or text.
- **File**: binary asset attached to a scene element.
- **Library**: reusable shapes or element groups.
- **Collaboration room**: a live session identified by room id + room key.
- **Room key**: shared secret used to encrypt/decrypt collaboration data.
- **Share link**: readonly or collaboration link generated from app state.
- **TTD**: test-time debugging / chat storage terminology used in the app codebase.

## Bounded Contexts
- **Editor rendering**: canvas interaction, element manipulation, tool selection, export, and clipboard handling.
- **Persistence**: localStorage, IndexedDB, and browser autosave behavior.
- **Collaboration**: Socket.IO room lifecycle, encrypted sync, collaborator presence, and Firebase-backed scene/file persistence.
- **Package API**: public npm component surface, props, children components, and integration contract.
- **App shell**: menu, welcome screen, share dialog, PWA behavior, theme, language selection, and Sentry bootstrapping.
- **Utilities and primitives**: shared element math, geometry, common constants, and package-level helpers.

## Personas And Workflows
- **Anonymous editor**: sketches locally, exports drawings, and persists state in browser storage.
- **Collaborator**: joins a room, shares edits in real time, and consumes encrypted scene updates.
- **Integrator / developer**: embeds the npm package in another app and wires collaboration externally.
- **Maintainer**: ships releases, monitors Sentry, manages translations, and validates package size and tests.

## Access And Roles
- The repo does not define a server-side RBAC model.
- Access is primarily governed by possession of the collaboration link and room key.
- Public app actions are client-side; treat encryption and room-key handling as the primary security boundary.
- Operational ownership is repository-centric: maintainers and reviewers are controlled through source-control permissions rather than an app-level admin model.

## Metrics And Constraints
- Core product outcomes: successful drawing creation, export success, collaboration join rate, and room synchronization stability.
- Operational signals: Sentry error volume, test coverage, bundle size, and release success.
- Compliance constraints visible in repo: privacy-aware error handling, encrypted collaboration payloads, and avoidance of noisy telemetry in local/docker environments.
- No formal business KPI or contractual compliance target is declared in this repository; treat privacy safeguards and encrypted collaboration as the enforceable baseline.