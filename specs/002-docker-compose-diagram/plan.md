# Implementation Plan: Docker Compose Diagram Generator

**Branch**: `stage-7` | **Date**: 2026-03-20 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from [spec.md](spec.md)

## Summary

Build a compose-file import flow that turns Docker Compose metadata into a Mermaid flowchart, feeds that flowchart through Excalidraw’s existing Mermaid-to-Excalidraw path, and then applies a post-import styling pass for service colors, readable labels, and annotation badges. The implementation will use compose-viz as the semantic reference for which Compose fields become nodes, labels, and relationships, but the runtime rendering stays inside the existing Excalidraw Mermaid pipeline.

## Technical Context

**Language/Version**: TypeScript 5.9, React 19, Vite 5  
**Primary Dependencies**: Existing Excalidraw app shell, `@excalidraw/mermaid-to-excalidraw`, current menu/dialog infrastructure, compose-viz semantics as a reference model  
**Storage**: N/A for the core feature; use existing browser state and in-memory transform flow only  
**Testing**: Vitest, jsdom/component tests, typecheck, ESLint  
**Target Platform**: Browser-based Excalidraw app  
**Project Type**: Web application / frontend app-shell feature  
**Performance Goals**: Generate a typical compose diagram in under 1 minute and keep the transformation responsive for small-to-medium compose files  
**Constraints**: Must reuse existing Mermaid import functionality, keep service labels readable, allow multiple edge types between the same services, and avoid introducing a new backend dependency  
**Scale/Scope**: Single-feature change scoped to compose-file import, diagram generation, and post-import styling in the Excalidraw app shell

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- Public package and app-shell changes stay within the established workspace boundaries. ✅
- Collaboration, encryption, and persistence changes preserve room-key and link-validation security. ✅ No collaboration or persistence surface changes are planned.
- Shared logic is reused from existing internal packages and helpers before adding new abstractions. ✅ Use the Mermaid import flow already present in `packages/excalidraw` and app-shell wiring in `excalidraw-app`.
- The change has a clear testing plan that covers lint, typecheck, and the narrowest useful test layer. ✅ Plan includes transformer tests plus focused component/integration coverage.
- Release or versioning impact is identified for any public-facing behavior or API change. ✅ This is app-shell behavior only; no public package API change is expected.

No Constitution exceptions are required.

## Project Structure

### Documentation (this feature)

```text
specs/002-docker-compose-diagram/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── tasks.md                # created later by /speckit.tasks
```

### Source Code (repository root)

```text
excalidraw-app/
├── App.tsx
├── components/
└── data/

packages/excalidraw/
├── components/TTDDialog/
├── mermaid.ts
└── tests/

specs/002-docker-compose-diagram/
├── research.md
├── data-model.md
└── quickstart.md
```

**Structure Decision**: Implement the feature in the existing app shell under `excalidraw-app/` and the Mermaid import layer under `packages/excalidraw/`; keep the compose-to-mermaid planning artifacts in `specs/002-docker-compose-diagram/`.

## Complexity Tracking

No Constitution exceptions are required.
