import { describe, it, expect } from "vitest";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { loadConfig } from "../src/engine/loadConfig.js";
import { validateConfig } from "../src/engine/validate.js";
import { ConfigError } from "../src/engine/types.js";

const resources = { products: [{ id: "p1", name: "T-Shirt", price: 999 }] };
const listRoute = { method: "GET", path: "/api/products", resource: "products", operation: "list" };

function problemsOf(cfg: unknown): string {
  try {
    validateConfig(cfg);
    return "";
  } catch (e) {
    if (e instanceof ConfigError) return e.problems.join("\n");
    throw e;
  }
}

describe("loadConfig", () => {
  it("loads the example config", () => {
    expect(loadConfig("examples/mock.config.json").routes).toHaveLength(6);
  });

  it("reports a missing file", () => {
    expect(() => loadConfig("does-not-exist.json")).toThrow(/not found/);
  });

  it("reports broken JSON", () => {
    const file = join(mkdtempSync(join(tmpdir(), "sam-")), "bad.json");
    writeFileSync(file, "{ not json");
    expect(() => loadConfig(file)).toThrow(/not valid JSON/);
  });
});

describe("validateConfig", () => {
  it("accepts a valid config", () => {
    expect(problemsOf({ version: 1, resources, routes: [listRoute] })).toBe("");
  });

  it("rejects a wrong version", () => {
    expect(problemsOf({ version: 2, routes: [listRoute] })).toContain("version: must be 1");
  });

  it("rejects missing routes", () => {
    expect(problemsOf({ version: 1 })).toContain('missing required field "routes"');
  });

  it("rejects a route with both response and resource", () => {
    const route = { method: "GET", path: "/a", response: {}, resource: "products", operation: "list" };
    expect(problemsOf({ version: 1, resources, routes: [route] })).toContain("static route");
  });

  it("rejects an unknown resource", () => {
    const route = { ...listRoute, resource: "orders" };
    expect(problemsOf({ version: 1, resources, routes: [route] })).toContain('resource "orders" not found');
  });

  it("rejects duplicate routes", () => {
    expect(problemsOf({ version: 1, resources, routes: [listRoute, listRoute] })).toContain("duplicate route");
  });

  it("rejects duplicate ids", () => {
    const dup = { products: [{ id: "p1" }, { id: "p1" }] };
    expect(problemsOf({ version: 1, resources: dup, routes: [listRoute] })).toContain('duplicate id "p1"');
  });

  it("rejects a method/operation mismatch", () => {
    const route = { ...listRoute, method: "POST" };
    expect(problemsOf({ version: 1, resources, routes: [route] })).toContain("needs method GET");
  });

  it("requires /:id for read, update and delete", () => {
    const route = { ...listRoute, operation: "read" };
    expect(problemsOf({ version: 1, resources, routes: [route] })).toContain('"/:id"');
  });

  it("rejects :id on list and create", () => {
    const route = { ...listRoute, path: "/api/products/:id" };
    expect(problemsOf({ version: 1, resources, routes: [route] })).toContain("must not use a path parameter");
  });
});
