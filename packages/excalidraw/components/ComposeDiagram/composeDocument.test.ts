import { readFileSync } from "fs";
import path from "path";

import {
  normalizeComposeDocument,
  parseComposeDocument,
} from "./composeDocument";

const fixture = (name: string) => {
  return readFileSync(
    path.resolve(__dirname, `../../tests/fixtures/docker-compose/${name}`),
    "utf-8",
  );
};

describe("composeDocument", () => {
  it("normalizes a valid compose file", () => {
    const document = normalizeComposeDocument(fixture("simple.yml"));

    expect(Object.keys(document.services)).toEqual(["web", "api", "db"]);
    expect(document.topLevelNetworks).toEqual(["backend"]);
  });

  it("fails when compose file has no services", () => {
    expect(() => normalizeComposeDocument(fixture("invalid.yml"))).toThrow(
      /services must be an object/i,
    );
  });

  it("rejects unparseable input", () => {
    expect(() => parseComposeDocument("services: [")).toThrow(
      /expected valid yaml or json/i,
    );
  });
});
