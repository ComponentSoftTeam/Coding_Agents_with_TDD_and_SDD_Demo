import {
  getServiceCategory,
  getServiceMetadata,
  buildServiceLabel,
} from "./serviceMetadata";

import type { ComposeDocument, ComposeService } from "./composeDocument";
import type { ServiceCategory } from "./serviceMetadata";

export type ComposeRelationshipKind =
  | "depends_on"
  | "networks"
  | "ports"
  | "volumes";

export type ComposeRelationship = {
  sourceService: string;
  targetService: string;
  kind: ComposeRelationshipKind;
  label: string;
};

export type ComposeMermaidPlan = {
  mermaid: string;
  relationships: ComposeRelationship[];
  nodeCategories: Record<string, ServiceCategory>;
};

const getDependsOn = (service: ComposeService) => {
  if (!service.depends_on) {
    return [];
  }

  if (Array.isArray(service.depends_on)) {
    return service.depends_on.filter(
      (name): name is string => typeof name === "string",
    );
  }

  if (typeof service.depends_on === "object") {
    return Object.keys(service.depends_on);
  }

  return [];
};

const getNetworks = (service: ComposeService) => {
  if (!service.networks) {
    return [];
  }

  if (Array.isArray(service.networks)) {
    return service.networks.filter(
      (name): name is string => typeof name === "string",
    );
  }

  if (typeof service.networks === "object") {
    return Object.keys(service.networks);
  }

  return [];
};

const getNamedVolumeKeys = (service: ComposeService) => {
  if (!Array.isArray(service.volumes)) {
    return [];
  }

  return service.volumes
    .filter((volume): volume is string => typeof volume === "string")
    .map((volume) => volume.split(":")[0]?.trim() ?? "")
    .filter(
      (volume) => volume && !volume.startsWith("/") && !volume.startsWith("."),
    );
};

const getNodeId = (serviceName: string) =>
  `svc_${serviceName.replace(/[^a-zA-Z0-9_]/g, "_")}`;

export const inferComposeRelationships = (
  document: ComposeDocument,
): ComposeRelationship[] => {
  const services = Object.keys(document.services);
  const relationships: ComposeRelationship[] = [];

  for (const serviceName of services) {
    const service = document.services[serviceName];

    for (const dependency of getDependsOn(service)) {
      if (document.services[dependency]) {
        relationships.push({
          sourceService: serviceName,
          targetService: dependency,
          kind: "depends_on",
          label: "depends_on",
        });
      }
    }

    for (const port of service.ports ?? []) {
      if (typeof port === "string") {
        relationships.push({
          sourceService: serviceName,
          targetService: serviceName,
          kind: "ports",
          label: `port ${port}`,
        });
      }
    }
  }

  const networkMembers = new Map<string, string[]>();
  const volumeMembers = new Map<string, string[]>();

  for (const serviceName of services) {
    const service = document.services[serviceName];
    for (const network of getNetworks(service)) {
      networkMembers.set(network, [
        ...(networkMembers.get(network) ?? []),
        serviceName,
      ]);
    }

    for (const volume of getNamedVolumeKeys(service)) {
      volumeMembers.set(volume, [
        ...(volumeMembers.get(volume) ?? []),
        serviceName,
      ]);
    }
  }

  for (const [network, members] of networkMembers) {
    for (let i = 0; i < members.length; i++) {
      for (let j = i + 1; j < members.length; j++) {
        relationships.push({
          sourceService: members[i],
          targetService: members[j],
          kind: "networks",
          label: `network ${network}`,
        });
      }
    }
  }

  for (const [volume, members] of volumeMembers) {
    for (let i = 0; i < members.length; i++) {
      for (let j = i + 1; j < members.length; j++) {
        relationships.push({
          sourceService: members[i],
          targetService: members[j],
          kind: "volumes",
          label: `volume ${volume}`,
        });
      }
    }
  }

  return relationships;
};

export const composeToMermaid = (
  document: ComposeDocument,
): ComposeMermaidPlan => {
  const nodeLines: string[] = [];
  const nodeCategories: Record<string, ServiceCategory> = {};
  const relationships = inferComposeRelationships(document);

  for (const [serviceName, service] of Object.entries(document.services)) {
    const nodeId = getNodeId(serviceName);
    const metadata = getServiceMetadata(service);
    const category = getServiceCategory(serviceName, metadata);
    const { label } = buildServiceLabel(serviceName, metadata);

    nodeCategories[nodeId] = category;
    nodeLines.push(`  ${nodeId}["${label}"]`);
  }

  const edgeLines = relationships.map((relationship) => {
    const sourceId = getNodeId(relationship.sourceService);
    const targetId = getNodeId(relationship.targetService);
    return `  ${sourceId} -- "${relationship.label}" --> ${targetId}`;
  });

  return {
    mermaid: ["flowchart LR", ...nodeLines, ...edgeLines].join("\n"),
    relationships,
    nodeCategories,
  };
};
