# Docker Compose examples for diagram generation

These files are ordered by increasing complexity.

- `01-minimal.yml`: 2 services, single `depends_on` edge.
- `02-web-api-db-cache.yml`: common web stack with `depends_on`, shared network, shared volume, and exposed ports.
- `03-worker-messaging.yml`: async architecture using broker + worker + scheduler + observability sidecar.
- `04-multi-network-gateway.yml`: front/back/admin network segmentation, reverse proxy, and multiple volume relationships.
- `05-platform-ish.yml`: larger platform-style topology with auth, API gateway, app services, queue workers, data stores, and infra dependencies.
- `06-all-connection-types.yml`: compact demo that exercises all current connection styles (`depends_on`, shared `network`, shared `volume`, and shared app `port` usage).

Tip: start with `01-minimal.yml`, then upload each next file to compare generated node/edge richness.
