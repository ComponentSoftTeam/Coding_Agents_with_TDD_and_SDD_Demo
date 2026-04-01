# Research

## 1) Compose-viz semantics for compose-to-diagram mapping

- Decision: Use compose-viz as the semantic reference for which Compose fields become service metadata, relationship edges, or auxiliary resource nodes; do not add compose-viz as a runtime dependency.
- Rationale: compose-viz already encodes the relevant Docker Compose shape, especially `depends_on`, `links`, `extends`, `networks`, `ports`, `volumes`, `env_file`, `expose`, `devices`, `profiles`, `cgroup_parent`, `image`, `build`, and `container_name`. Its parser/graph behavior shows which fields are strong relationships and which fields are better treated as labels or shared-resource artifacts.
- Chosen mapping: service nodes carry service name plus compact metadata (`image`, `build`, `container_name`, key ports); `depends_on`, `links`, `extends`, and `cgroup_parent` become directional edges; `networks`, `ports`, `volumes`, `env_file`, `expose`, `devices`, and `profiles` are represented as labels or small auxiliary nodes only when they add clarity.
- Alternatives considered: a literal one-to-one compose-viz graph clone; a pure service-only graph with no metadata labels; and a resource-heavy graph that creates nodes for every Compose artifact. The hybrid approach is the best fit for a readable Excalidraw diagram.

## 2) Mermaid rendering path inside Excalidraw

- Decision: Emit Mermaid flowchart syntax and feed it through the existing Mermaid import flow in `packages/excalidraw` rather than building a new renderer.
- Rationale: the repo already has `@excalidraw/mermaid-to-excalidraw` integration, a Mermaid dialog path, paste-detection helpers, and test scaffolding. Reusing that flow keeps the feature inside the current app shell and avoids new rendering infrastructure.
- Implementation point: the post-import styling layer should sit immediately after Mermaid conversion and before elements are inserted onto the canvas, so generated elements can be recolored, annotated, or grouped without changing the import library itself.
- Alternatives considered: render the diagram directly with custom Excalidraw primitives, or add a new parser/renderer dedicated to compose files. Both would duplicate functionality already present in the Mermaid pipeline.

## 3) Testing approach

- Decision: Validate the feature with focused Vitest tests for the compose-to-Mermaid transformation, plus component/integration tests for the menu import flow and the Mermaid insertion path.
- Rationale: the repository’s existing Vitest/jsdom setup already covers Mermaid import behavior and dialog interactions. This feature is mostly deterministic transformation plus a small UI entry point, so a narrow test layer gives the best signal.
- Coverage targets: valid compose input, invalid compose errors, service nodes with long labels, multiple edges between the same services, and a happy-path import that reaches the Excalidraw canvas.
- Alternatives considered: end-to-end browser automation for all cases, or snapshot-only testing. Both are heavier and more brittle than needed for this feature.
