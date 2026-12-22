import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import type { Express } from "express";
import { createApp, startServer } from "../src/engine/server.js";
import type { MockConfig } from "../src/engine/types.js";

const config: MockConfig = {
  version: 1,
  resources: {
    products: [
      { id: "p1", name: "T-Shirt", price: 999 },
      { id: "p2", name: "Mug", price: 499 },
    ],
  },
  routes: [
    { method: "GET", path: "/api/products", resource: "products", operation: "list" },
    { method: "GET", path: "/api/products/:id", resource: "products", operation: "read" },
    { method: "POST", path: "/api/products", resource: "products", operation: "create" },
    { method: "PATCH", path: "/api/products/:id", resource: "products", operation: "update" },
    { method: "DELETE", path: "/api/products/:id", resource: "products", operation: "delete" },
    { method: "GET", path: "/api/unavailable", status: 503, response: { error: "Service unavailable" }, delayMs: 150 },
    // Declared AFTER /:id on purpose, to prove static routes win:
    { method: "GET", path: "/api/products/featured", response: { id: "p1" } },
  ],
};

let app: Express;
beforeEach(() => {
  app = createApp(config); // fresh data for every test
});

describe("CRUD", () => {
  it("lists", async () => {
    const res = await request(app).get("/api/products");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });

  it("reads one, and 404s on a missing id", async () => {
    const ok = await request(app).get("/api/products/p1");
    expect(ok.status).toBe(200);
    expect(ok.body.name).toBe("T-Shirt");
    expect((await request(app).get("/api/products/nope")).status).toBe(404);
  });

  it("creates with a generated id and keeps it", async () => {
    const res = await request(app).post("/api/products").send({ name: "Cap", price: 299 });
    expect(res.status).toBe(201);
    expect(typeof res.body.id).toBe("string");
    expect((await request(app).get("/api/products")).body).toHaveLength(3);
  });

  it("creates with a supplied id, and 409s on a duplicate", async () => {
    const first = await request(app).post("/api/products").send({ id: "p9", name: "Hat" });
    expect(first.status).toBe(201);
    expect(first.body.id).toBe("p9");
    expect((await request(app).post("/api/products").send({ id: "p9" })).status).toBe(409);
  });

  it("rejects a body that is not an object", async () => {
    expect((await request(app).post("/api/products").send([1, 2])).status).toBe(400);
  });

  it("rejects invalid JSON", async () => {
    const res = await request(app)
      .post("/api/products")
      .set("Content-Type", "application/json")
      .send("{bad");
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/not valid JSON/);
  });

  it("updates, keeps the id, and 404s on a missing id", async () => {
    const res = await request(app).patch("/api/products/p1").send({ price: 1299, id: "hacked" });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ id: "p1", name: "T-Shirt", price: 1299 });
    expect((await request(app).patch("/api/products/nope").send({})).status).toBe(404);
  });

  it("deletes, then 404s", async () => {
    const del = await request(app).delete("/api/products/p1");
    expect(del.status).toBe(204);
    expect(del.text).toBe("");
    expect((await request(app).get("/api/products/p1")).status).toBe(404);
    expect((await request(app).delete("/api/products/p1")).status).toBe(404);
  });
});

describe("static routes, delay, routing", () => {
  it("returns the configured status and body, after the delay", async () => {
    const start = Date.now();
    const res = await request(app).get("/api/unavailable");
    expect(res.status).toBe(503);
    expect(res.body).toEqual({ error: "Service unavailable" });
    expect(Date.now() - start).toBeGreaterThanOrEqual(140);
  });

  it("matches static routes before :id routes", async () => {
    const res = await request(app).get("/api/products/featured");
    expect(res.body).toEqual({ id: "p1" });
  });

  it("returns a JSON 404 for unknown routes", async () => {
    const res = await request(app).get("/nope");
    expect(res.status).toBe(404);
    expect(res.body.error).toMatch(/No mock route/);
    expect(res.body.path).toBe("/nope");
  });
});

describe("CORS", () => {
  it("allows cross-origin requests", async () => {
    const res = await request(app).get("/api/products").set("Origin", "http://localhost:3000");
    expect(res.headers["access-control-allow-origin"]).toBe("*");
  });

  it("answers preflight requests", async () => {
    const res = await request(app)
      .options("/api/products")
      .set("Origin", "http://localhost:3000")
      .set("Access-Control-Request-Method", "POST");
    expect(res.status).toBe(204);
  });
});

describe("startServer", () => {
  it("starts and stops cleanly", async () => {
    const server = await startServer(config, 0); // port 0 = any free port
    const res = await fetch(`${server.url}/api/products`);
    expect(res.status).toBe(200);
    await server.close();
    await expect(fetch(`${server.url}/api/products`)).rejects.toThrow();
  });
});

describe("Additional coverage", () => {
  it("retrieves a newly created record using its generated ID", async () => {
    const created = await request(app)
      .post("/api/products")
      .send({ name: "Keyboard", price: 1999 });

    expect(created.status).toBe(201);

    const retrieved = await request(app)
      .get(`/api/products/${created.body.id}`);

    expect(retrieved.status).toBe(200);
    expect(retrieved.body).toEqual(created.body);
  });

  it("resets resource state when a new app is created", async () => {
    await request(app)
      .post("/api/products")
      .send({ name: "Keyboard" });

    const freshApp = createApp(config);
    const res = await request(freshApp).get("/api/products");

    expect(res.body).toHaveLength(2);
  });

  it("removes a deleted record from the collection", async () => {
    await request(app).delete("/api/products/p1");

    const res = await request(app).get("/api/products");

    expect(res.body).toHaveLength(1);
    expect(res.body.some((item: { id: string }) => item.id === "p1"))
      .toBe(false);
  });

  it("rejects an invalid PATCH payload", async () => {
    const res = await request(app)
      .patch("/api/products/p1")
      .send([1, 2, 3]);

    expect(res.status).toBe(400);
  });

  it.each([
    ["array", [{ name: "Laptop" }]],
    ["boolean", false],
    ["number", 42],
    ["string", "healthy"],
    ["null", null]
  ])("supports a static %s response", async (_, response) => {
    const staticApp = createApp({
      version: 1,
      routes: [
        {
          method: "GET",
          path: "/api/test",
          response
        }
      ]
    });

    const res = await request(staticApp).get("/api/test");

    expect(res.status).toBe(200);
    expect(res.body).toEqual(response);
  });
});