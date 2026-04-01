import { parse } from "yaml";

export type ComposeService = {
  image?: string;
  build?: string | { context?: string };
  container_name?: string;
  depends_on?: string[] | Record<string, unknown>;
  networks?: string[] | Record<string, unknown>;
  ports?: string[];
  volumes?: string[];
  [key: string]: unknown;
};

export type ComposeDocument = {
  services: Record<string, ComposeService>;
  topLevelNetworks: string[];
  topLevelVolumes: string[];
  topLevelConfigs: string[];
  topLevelSecrets: string[];
};

const ensureRecord = (
  value: unknown,
  field: string,
): Record<string, unknown> => {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new Error(`Invalid compose file: ${field} must be an object.`);
  }

  return value as Record<string, unknown>;
};

export const parseComposeDocument = (input: string): unknown => {
  const text = input.trim();
  if (!text) {
    throw new Error("Invalid compose file: file is empty.");
  }

  try {
    return parse(text);
  } catch {
    try {
      return JSON.parse(text);
    } catch {
      throw new Error("Invalid compose file: expected valid YAML or JSON.");
    }
  }
};

export const normalizeComposeDocument = (input: string): ComposeDocument => {
  const parsed = parseComposeDocument(input);
  const root = ensureRecord(parsed, "root");

  const servicesRaw = ensureRecord(root.services, "services");
  const services = Object.entries(servicesRaw).reduce<
    Record<string, ComposeService>
  >((acc, [serviceName, rawValue]) => {
    if (!serviceName.trim()) {
      throw new Error("Invalid compose file: service names must be non-empty.");
    }

    if (!rawValue || typeof rawValue !== "object" || Array.isArray(rawValue)) {
      throw new Error(
        `Invalid compose file: service '${serviceName}' must be an object.`,
      );
    }

    acc[serviceName] = rawValue as ComposeService;
    return acc;
  }, {});

  if (Object.keys(services).length === 0) {
    throw new Error("Invalid compose file: at least one service is required.");
  }

  const getTopLevelKeys = (value: unknown) => {
    if (!value || typeof value !== "object" || Array.isArray(value)) {
      return [];
    }

    return Object.keys(value as Record<string, unknown>);
  };

  return {
    services,
    topLevelNetworks: getTopLevelKeys(root.networks),
    topLevelVolumes: getTopLevelKeys(root.volumes),
    topLevelConfigs: getTopLevelKeys(root.configs),
    topLevelSecrets: getTopLevelKeys(root.secrets),
  };
};
