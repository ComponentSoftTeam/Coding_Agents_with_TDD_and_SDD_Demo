import type { ComposeService } from "./composeDocument";

export type ServiceCategory =
  | "frontend"
  | "backend"
  | "database"
  | "cache"
  | "queue"
  | "worker"
  | "infrastructure"
  | "generic";

export type ServiceMetadata = {
  image?: string;
  build?: string;
  containerName?: string;
  ports: string[];
};

const truncate = (value: string, maxLength = 42) => {
  if (value.length <= maxLength) {
    return value;
  }

  return `${value.slice(0, maxLength - 1)}…`;
};

const normalizeBuild = (build: ComposeService["build"]) => {
  if (!build) {
    return undefined;
  }

  if (typeof build === "string") {
    return build;
  }

  if (
    typeof build === "object" &&
    build.context &&
    typeof build.context === "string"
  ) {
    return build.context;
  }

  return "custom";
};

export const getServiceMetadata = (
  service: ComposeService,
): ServiceMetadata => {
  const image = typeof service.image === "string" ? service.image : undefined;
  const build = normalizeBuild(service.build);
  const containerName =
    typeof service.container_name === "string"
      ? service.container_name
      : undefined;
  const ports = Array.isArray(service.ports)
    ? service.ports.filter((port): port is string => typeof port === "string")
    : [];

  return {
    image,
    build,
    containerName,
    ports,
  };
};

export const getServiceCategory = (
  serviceName: string,
  metadata: ServiceMetadata,
): ServiceCategory => {
  const target = `${serviceName} ${metadata.image ?? ""} ${
    metadata.containerName ?? ""
  }`.toLowerCase();

  if (/(postgres|mysql|mariadb|mongo|redisgraph|db|database)/.test(target)) {
    return "database";
  }

  if (/(redis|memcached|cache)/.test(target)) {
    return "cache";
  }

  if (/(kafka|rabbitmq|queue|broker|nats)/.test(target)) {
    return "queue";
  }

  if (/(nginx|frontend|web|ui|client)/.test(target)) {
    return "frontend";
  }

  if (/(worker|job|consumer|processor)/.test(target)) {
    return "worker";
  }

  if (/(proxy|gateway|traefik|infra|admin)/.test(target)) {
    return "infrastructure";
  }

  if (/(api|server|backend)/.test(target)) {
    return "backend";
  }

  return "generic";
};

export const buildServiceLabel = (
  serviceName: string,
  metadata: ServiceMetadata,
  maxLength = 42,
) => {
  const badges = [
    metadata.image ? `image:${truncate(metadata.image, maxLength)}` : null,
    metadata.build ? `build:${truncate(metadata.build, maxLength)}` : null,
    metadata.containerName
      ? `container:${truncate(metadata.containerName, maxLength)}`
      : null,
    metadata.ports.length
      ? `ports:${truncate(metadata.ports.join(", "), maxLength)}`
      : null,
  ].filter(Boolean) as string[];

  return {
    label: [serviceName, ...badges].join("<br/>"),
    badges,
  };
};
