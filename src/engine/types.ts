export type Method = "GET" | "POST" | "PATCH" | "DELETE";
export type Operation = "list" | "read" | "create" | "update" | "delete";

export interface Route {
  method: Method;
  path: string;
  status?: number;
  delayMs?: number;
  response?: unknown;
  resource?: string;
  operation?: Operation;
}

export interface MockConfig {
  version: 1;
  resources?: Record<string, Array<{ id: string; [key: string]: unknown }>>;
  routes: Route[];
}

/** Thrown when the config can't be loaded or is invalid. Holds every problem found. */
export class ConfigError extends Error {
  constructor(public readonly problems: string[]) {
    super(problems.join("\n"));
    this.name = "ConfigError";
  }
}
