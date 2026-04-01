import { normalizeComposeDocument } from "./composeDocument";
import {
  composeToMermaid,
  inferComposeRelationships,
} from "./composeToMermaid";

describe("compose relationships", () => {
  const source = `
services:
  web:
    image: nginx
    depends_on:
      - api
    networks:
      - shared
    volumes:
      - app-data:/data
    ports:
      - "8080:80"
  api:
    image: node
    networks:
      - shared
    volumes:
      - app-data:/cache
`;

  it("infers depends_on, networks, ports and volumes", () => {
    const relationships = inferComposeRelationships(
      normalizeComposeDocument(source),
    );

    expect(relationships).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          sourceService: "web",
          targetService: "api",
          kind: "depends_on",
        }),
        expect.objectContaining({ kind: "networks", label: "network shared" }),
        expect.objectContaining({ kind: "volumes", label: "volume app-data" }),
        expect.objectContaining({ kind: "ports", label: "port 8080:80" }),
      ]),
    );
  });

  it("keeps distinct relationships between the same services in mermaid", () => {
    const { mermaid } = composeToMermaid(normalizeComposeDocument(source));

    expect(mermaid).toContain('"depends_on"');
    expect(mermaid).toContain('"network shared"');
    expect(mermaid).toContain('"volume app-data"');
  });
});
