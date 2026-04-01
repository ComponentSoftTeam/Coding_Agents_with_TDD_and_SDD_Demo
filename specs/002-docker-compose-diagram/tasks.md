# Tasks: Docker Compose Diagram Generator

**Input**: Design documents from `specs/002-docker-compose-diagram/`
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `quickstart.md`
**Tests**: Focused Vitest and app tests are required; keep them narrow and run them early while developing each story.

**Organization**: Tasks are grouped by user story so each increment can be implemented and validated independently.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Scaffold the compose-import feature area and keep the new flow aligned with the existing Excalidraw app structure.

- [X] T001 Create the compose diagram feature scaffold and test fixture folders in `packages/excalidraw/components/ComposeDiagram/` and `packages/excalidraw/tests/fixtures/docker-compose/`
- [X] T002 Add the new compose import entry points to the public package surface in `packages/excalidraw/index.tsx` so the app shell can consume the feature cleanly

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Build the shared transformation and validation layer that all user stories depend on.

- [X] T003 Implement compose document normalization and validation helpers in `packages/excalidraw/components/ComposeDiagram/composeDocument.ts` so invalid files fail before rendering
- [X] T004 Implement shared service metadata mapping helpers in `packages/excalidraw/components/ComposeDiagram/serviceMetadata.ts` to classify service roles and expose key attributes like `image`, `build`, `container_name`, and ports

**Checkpoint**: The compose file can now be normalized into a reusable in-memory model, and later stories can build on it.

---

## Phase 3: User Story 1 - Generate Diagram from Compose File (Priority: P1) 🎯 MVP

**Goal**: A user opens the main menu, uploads a valid compose file, and gets a generated diagram in Excalidraw.

**Independent Test**: Upload a valid `docker-compose.yml` from the main menu and verify that a new diagram appears with one node per service.

### Tests for User Story 1

- [X] T005 [P] [US1] Add narrow validation tests for valid and invalid compose files in `packages/excalidraw/components/ComposeDiagram/composeDocument.test.ts`
- [X] T006 [P] [US1] Add a menu-to-dialog integration test for opening the compose import flow in `packages/excalidraw/tests/ComposeDiagramImport.test.tsx`

### Implementation for User Story 1

- [X] T007 [US1] Implement the compose import dialog using the existing Excalidraw dialog/card/button styling in `excalidraw-app/components/ComposeDiagramImportDialog.tsx`
- [X] T008 [US1] Wire the new main-menu action and app state plumbing so the dialog opens from the hamburger menu in `excalidraw-app/components/AppMainMenu.tsx` and `excalidraw-app/App.tsx`
- [X] T009 [US1] Hook the dialog into the shared transformation pipeline so an uploaded file becomes a Mermaid diagram via `packages/excalidraw/components/ComposeDiagram/composeToMermaid.ts` and `packages/excalidraw/components/ComposeDiagram/composeImport.ts`
- [X] T010 [US1] Run the narrow compose-import tests and fix first-pass failures in `packages/excalidraw/components/ComposeDiagram/composeDocument.test.ts` and `packages/excalidraw/tests/ComposeDiagramImport.test.tsx`

**Checkpoint**: User Story 1 should now work end-to-end as a minimal MVP.

---

## Phase 4: User Story 2 - Show Service Relationships Clearly (Priority: P2)

**Goal**: The generated diagram shows clear, distinct relationships between services, including multiple relationship lines between the same pair when needed.

**Independent Test**: Import a compose file with shared networks, dependencies, ports, and volumes, then verify the diagram shows the expected labeled relationships and preserves separate edges.

### Tests for User Story 2

- [X] T011 [P] [US2] Add relationship-inference tests for `depends_on`, `networks`, `ports`, and `volumes` in `packages/excalidraw/components/ComposeDiagram/composeRelationships.test.ts`

### Implementation for User Story 2

- [X] T012 [US2] Implement multi-edge Mermaid generation with explicit relationship labels in `packages/excalidraw/components/ComposeDiagram/composeToMermaid.ts`
- [X] T013 [US2] Preserve distinct relationship metadata through the import pipeline in `packages/excalidraw/components/ComposeDiagram/composeImport.ts` so parallel edges are not collapsed

**Checkpoint**: Relationship mapping should now be explainable in the diagram without losing multiplicity.

---

## Phase 5: User Story 3 - Present a Readable, Styled Diagram (Priority: P3)

**Goal**: The generated diagram uses consistent colors, readable labels, and a clean Excalidraw-style look that stays easy to scan.

**Independent Test**: Generate diagrams from representative compose files and verify that service categories share the same treatment, key metadata remains visible, and long labels stay readable.

### Tests for User Story 3

- [X] T014 [P] [US3] Add styling tests for category colors, long-label truncation, and visible metadata badges in `packages/excalidraw/components/ComposeDiagram/composeStyles.test.ts`

### Implementation for User Story 3

- [X] T015 [US3] Implement the post-import styling pass for service nodes in `packages/excalidraw/components/ComposeDiagram/applyComposeStyles.ts` so categories get consistent colors and important attributes remain visible
- [X] T016 [US3] Tune the Mermaid node labels and layout direction in `packages/excalidraw/components/ComposeDiagram/composeToMermaid.ts` so the graph stays clean, readable, and visually aligned with the rest of the app

**Checkpoint**: The diagram should now look polished enough for review without manual cleanup.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Final validation, documentation, and style consistency work that spans multiple stories.

- [X] T017 Update the quickstart and feature notes with the narrow-test commands and manual verification flow in `specs/002-docker-compose-diagram/quickstart.md`
- [X] T018 Verify the final menu copy, dialog layout, and styling against existing app-shell patterns in `excalidraw-app/components/AppMainMenu.tsx`, `excalidraw-app/components/ComposeDiagramImportDialog.tsx`, and `packages/excalidraw/components/TTDDialog/TTDDialog.tsx`
- [X] T019 Run `yarn test:app packages/excalidraw/tests/MermaidToExcalidraw.test.tsx`, `yarn test:app packages/excalidraw/tests/clipboard.test.tsx`, `yarn test:typecheck`, and `yarn test:code`, then fix any feature-related regressions

---

## Dependencies & Execution Order

### Phase Dependencies

- Setup must finish before foundational work.
- Foundational work blocks all user stories.
- User stories can proceed in priority order after the foundation is ready.
- Polish depends on the user stories that are in scope for the release.

### User Story Dependencies

- User Story 1 is the MVP and does not depend on the later stories.
- User Story 2 depends on the shared transform model from Phase 2 and builds on the import pipeline created for User Story 1.
- User Story 3 depends on the rendered output path from User Story 1 and the relationship mapping from User Story 2.

### Within Each User Story

- Write the narrow tests before the implementation work in that phase.
- Keep the transform, UI, and styling changes in separate files where possible.
- Validate each story independently before moving to the next one.

### Parallel Opportunities

- T005 and T006 can run in parallel because they cover different files.
- T011 can run in parallel with the implementation tasks from User Story 1 once the shared foundation is ready.
- T014 can run in parallel with documentation cleanup in the polish phase.

---

## Parallel Example: User Story 1

```bash
Task: "Add narrow validation tests for valid and invalid compose files in packages/excalidraw/components/ComposeDiagram/composeDocument.test.ts"
Task: "Add a menu-to-dialog integration test for opening the compose import flow in packages/excalidraw/tests/ComposeDiagramImport.test.tsx"
```

## Parallel Example: User Story 3

```bash
Task: "Add styling tests for category colors, long-label truncation, and visible metadata badges in packages/excalidraw/components/ComposeDiagram/composeStyles.test.ts"
Task: "Update the quickstart and feature notes with the narrow-test commands and manual verification flow in specs/002-docker-compose-diagram/quickstart.md"
```

---

## Implementation Strategy

### MVP First

1. Complete Phase 1 and Phase 2.
2. Finish User Story 1 end-to-end.
3. Stop and validate the import flow with the narrow tests before adding richer relationship or styling logic.

### Incremental Delivery

1. Ship the compose import path first.
2. Add relationship clarity next.
3. Finish with the visual styling and readability pass.

### Test Strategy

1. Keep the new compose unit tests narrow and deterministic.
2. Run the existing Mermaid import tests and clipboard tests as regression checks.
3. Finish with typecheck and code-quality validation after the feature-specific tests are green.
