import { readFileSync } from "node:fs";
import Ajv2020Module from "ajv/dist/2020.js";
import { ConfigError, type Method, type MockConfig, type Operation } from "./types.js";

// Ajv is a CommonJS package; this works under both runtime and TypeScript "NodeNext".
const Ajv2020: any = (Ajv2020Module as any).default ?? Ajv2020Module;

const schema = JSON.parse(
  readFileSync(new URL("../../schemas/mock-config.schema.json", import.meta.url), "utf8")
);
const checkSchema = new Ajv2020({ allErrors: true }).compile(schema);

/** "/routes/2/method" -> "routes[2].method" */
function where(instancePath: string): string {
  if (!instancePath) return "Config";
  return instancePath
    .split("/")
    .slice(1)
    .map((p) => (/^\d+$/.test(p) ? `[${p}]` : `.${p}`))
    .join("")
    .replace(/^\./, "");
}

function schemaProblems(errors: any[]): string[] {
  const oneOfPaths = new Set(errors.filter((e) => e.keyword === "oneOf").map((e) => e.instancePath));
  const out = new Set<string>();

  for (const e of errors) {
    const at = where(e.instancePath);
    // The oneOf message below already explains these, so skip the noise.
    const noisy =
      oneOfPaths.has(e.instancePath) &&
      (e.keyword === "not" ||
        (e.keyword === "required" && ["response", "resource", "operation"].includes(e.params.missingProperty)));
    if (noisy) continue;

    switch (e.keyword) {
      case "required":
        out.add(`${at}: missing required field "${e.params.missingProperty}"`);
        break;
      case "additionalProperties":
        out.add(`${at}: unknown field "${e.params.additionalProperty}"`);
        break;
      case "oneOf":
        out.add(
          `${at}: must be either a static route (response, optional status/delayMs) ` +
            `or a CRUD route (resource + operation, no response/status)`
        );
        break;
      case "const":
        out.add(`${at}: must be ${JSON.stringify(e.params.allowedValue)}`);
        break;
      case "enum":
        out.add(`${at}: must be one of ${e.params.allowedValues.join(", ")}`);
        break;
      default:
        out.add(`${at}: ${e.message}`);
    }
  }
  return [...out];
}

const OPERATIONS: Record<Operation, { method: Method; needsId: boolean }> = {
  list: { method: "GET", needsId: false },
  read: { method: "GET", needsId: true },
  create: { method: "POST", needsId: false },
  update: { method: "PATCH", needsId: true },
  delete: { method: "DELETE", needsId: true },
};

function ruleProblems(cfg: MockConfig): string[] {
  const problems: string[] = [];
  const resources = cfg.resources ?? {};
  const seenRoutes = new Map<string, number>();

  cfg.routes.forEach((r, i) => {
    const name = `Route "${r.method} ${r.path}"`;

    // Duplicate routes (same method + path, ignoring param names and trailing slash)
    const normalised = r.path.replace(/\/+$/, "").replace(/:[^/]+/g, ":param") || "/";
    const key = `${r.method} ${normalised}`;
    if (seenRoutes.has(key)) {
      problems.push(`${name}: duplicate route (same as routes[${seenRoutes.get(key)}])`);
    } else {
      seenRoutes.set(key, i);
    }

    // CRUD routes only (static routes have no resource)
    if (r.resource === undefined || r.operation === undefined) return;

    if (!Object.hasOwn(resources, r.resource)) {
      problems.push(`${name}: resource "${r.resource}" not found in "resources"`);
    }

    const rule = OPERATIONS[r.operation];
    if (r.method !== rule.method) {
      problems.push(`${name}: operation "${r.operation}" needs method ${rule.method}, not ${r.method}`);
    }
    if (rule.needsId && !r.path.endsWith("/:id")) {
      problems.push(`${name}: operation "${r.operation}" needs a path ending in "/:id"`);
    }
    if (!rule.needsId && r.path.includes("/:")) {
      problems.push(`${name}: operation "${r.operation}" must not use a path parameter`);
    }
  });

  // Duplicate IDs inside each resource
  for (const [resName, items] of Object.entries(resources)) {
    const seen = new Set<string>();
    for (const item of items) {
      if (seen.has(item.id)) problems.push(`Resource "${resName}": duplicate id "${item.id}"`);
      seen.add(item.id);
    }
  }
  return problems;
}

/** Throws ConfigError listing every problem; returns the typed config if all is well. */
export function validateConfig(data: unknown): MockConfig {
  if (!checkSchema(data)) {
    throw new ConfigError(schemaProblems(checkSchema.errors ?? []));
  }
  const cfg = data as MockConfig;
  const problems = ruleProblems(cfg);
  if (problems.length > 0) throw new ConfigError(problems);
  return cfg;
}
