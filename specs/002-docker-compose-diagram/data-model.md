# Data Model

## Entities

### ComposeImport
Represents one user-driven import attempt from a Docker Compose file.

- `sourcePath`: uploaded file path or in-memory file handle
- `status`: `idle | validating | transforming | rendering | styling | inserted | error`
- `errorMessage`: user-facing failure text when validation or conversion fails
- `generatedDiagram`: link to the resulting diagram payload

### ComposeDocument
Normalized view of the uploaded compose definition.

- `services`: list of service definitions
- `topLevelNetworks`: optional named networks
- `topLevelVolumes`: optional named volumes
- `topLevelConfigs`: optional named configs
- `topLevelSecrets`: optional named secrets

Validation rules:
- must contain at least one service
- service names must be unique
- file must parse as a usable compose definition before transformation begins

### ServiceNode
Visual representation of a compose service.

- `id`: stable service identifier
- `name`: service name
- `category`: visual category used for consistent coloring
- `metadata`: compact display metadata such as image, build context, ports, and container name
- `positionHint`: layout hint for Mermaid and post-import adjustment

Validation rules:
- node label must stay readable and compact
- long metadata must be truncated or summarized
- categories must map to a consistent color palette

### ServiceRelationship
Directional or annotated relationship between two services.

- `sourceService`: upstream service name
- `targetService`: downstream service name
- `kind`: `depends_on | links | extends | networks | volumes | ports | devices | env_file | expose | profiles | cgroup_parent`
- `label`: optional human-readable relationship label
- `multiplicity`: allows more than one edge between the same pair of services

Validation rules:
- multiple relationships between the same two services must remain distinct
- relationship labels should stay short and unambiguous

### DiagramPlan
Intermediate structure produced before Mermaid conversion.

- `nodes`: ordered list of `ServiceNode`
- `relationships`: ordered list of `ServiceRelationship`
- `layoutDirection`: expected Mermaid direction, likely `LR` for readability
- `styleHints`: palette, emphasis, and annotation rules for the post-import styling pass

## State Transitions

1. `idle` → `validating` when the user selects the import action
2. `validating` → `transforming` when the compose file is accepted
3. `transforming` → `rendering` when the Mermaid definition is ready
4. `rendering` → `styling` after Excalidraw creates base elements
5. `styling` → `inserted` when the diagram is added to the canvas
6. Any state → `error` if the compose file is invalid or the conversion fails
