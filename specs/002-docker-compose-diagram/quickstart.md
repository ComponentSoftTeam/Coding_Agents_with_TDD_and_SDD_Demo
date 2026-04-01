# Quickstart

## Prerequisites

- Node.js 18+
- Yarn 1.22.x
- Repo dependencies installed

## Validation Commands

Run the narrowest useful tests first:

```bash
yarn test:app packages/excalidraw/components/ComposeDiagram/composeDocument.test.ts
yarn test:app packages/excalidraw/components/ComposeDiagram/composeRelationships.test.ts
yarn test:app packages/excalidraw/components/ComposeDiagram/composeStyles.test.ts
yarn test:app packages/excalidraw/tests/ComposeDiagramImport.test.tsx
yarn test:app packages/excalidraw/tests/MermaidToExcalidraw.test.tsx
yarn test:app packages/excalidraw/tests/clipboard.test.tsx
yarn test:typecheck
yarn test:code
```

## Manual Verification Flow

1. Start the app with the normal dev workflow.
2. Open the main menu and choose the Docker Compose import action.
3. Upload a valid `docker-compose.yml` file.
4. Verify that Excalidraw generates a Mermaid-backed diagram with one node per service, readable labels, and consistent service coloring.
5. Verify that multiple relationships between the same services remain visible and that invalid compose files produce a clear error message.
6. Upload an invalid compose file and verify the import dialog shows a validation error and keeps the canvas unchanged.

## Notes

- The feature should reuse the existing Mermaid import dialog and element insertion flow rather than a separate renderer.
- Use the compose-to-Mermaid transform tests to validate the relationship mapping before relying on UI tests.
