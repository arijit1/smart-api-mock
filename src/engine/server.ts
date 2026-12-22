import express, { type ErrorRequestHandler, type Express, type RequestHandler } from "express";
import cors from "cors";
import type { AddressInfo } from "node:net";
import { Store } from "./store.js";
import type { MockConfig, Operation, Route } from "./types.js";

export interface ServerOptions {
  /** Leave empty to accept both localhost and 127.0.0.1. */
  host?: string;
  /** Called once per finished request, e.g. console.log. */
  log?: (line: string) => void;
}

export interface RunningServer {
  app: Express;
  port: number;
  url: string;
  close(): Promise<void>;
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === "object" && v !== null && !Array.isArray(v);

const paramCount = (path: string) => path.split("/").filter((s) => s.startsWith(":")).length;

/** Waits delayMs (if set) before running the handler. Works for every route type. */
function withDelay(delayMs: number | undefined, handler: RequestHandler): RequestHandler {
  if (!delayMs) return handler;
  return async (req, res, next) => {
    try {
      await sleep(delayMs);
      handler(req, res, next);
    } catch (err) {
      next(err);
    }
  };
}

function staticHandler(route: Route): RequestHandler {
  return (_req, res) => {
    res.status(route.status ?? 200).json(route.response);
  };
}

function resourceHandler(store: Store, resource: string, operation: Operation): RequestHandler {
  return (req, res) => {
    const id = String(req.params.id);
    const notFound = () => res.status(404).json({ error: `${resource} "${id}" not found` });

    switch (operation) {
      case "list":
        res.status(200).json(store.list(resource));
        return;

      case "read": {
        const item = store.get(resource, id);
        if (!item) return void notFound();
        res.status(200).json(item);
        return;
      }

      case "create": {
        const body = req.body ?? {};
        if (!isObject(body)) {
          res.status(400).json({ error: "Request body must be a JSON object" });
          return;
        }
        const created = store.create(resource, body);
        if (created === "conflict") {
          res.status(409).json({ error: `${resource} with id "${String(body.id)}" already exists` });
          return;
        }
        res.status(201).json(created);
        return;
      }

      case "update": {
        const body = req.body ?? {};
        if (!isObject(body)) {
          res.status(400).json({ error: "Request body must be a JSON object" });
          return;
        }
        const updated = store.update(resource, id, body);
        if (!updated) return void notFound();
        res.status(200).json(updated);
        return;
      }

      case "delete": {
        if (!store.remove(resource, id)) return void notFound();
        res.status(204).end();
        return;
      }
    }
  };
}

const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err?.type === "entity.parse.failed") {
    res.status(400).json({ error: "Request body is not valid JSON" });
    return;
  }
  res.status(err?.status ?? 500).json({ error: err?.message ?? "Internal mock server error" });
};

/** Builds the Express app. Each call gets a fresh copy of the data. */
export function createApp(config: MockConfig, options: ServerOptions = {}): Express {
  const app = express();
  const store = new Store(config.resources);

  if (options.log) {
    const log = options.log;
    app.use((req, res, next) => {
      const start = Date.now();
      res.on("finish", () => log(`${req.method} ${req.originalUrl} ${res.statusCode} ${Date.now() - start}ms`));
      next();
    });
  }

  app.use(cors());
  app.use(express.json());

  // Routes with fewer ":params" go first, so /api/products/featured
  // is matched before /api/products/:id. (sort is stable, so ties keep file order)
  const routes = [...config.routes].sort((a, b) => paramCount(a.path) - paramCount(b.path));

  for (const route of routes) {
    const base =
      route.resource && route.operation
        ? resourceHandler(store, route.resource, route.operation)
        : staticHandler(route);
    const method = route.method.toLowerCase() as "get" | "post" | "patch" | "delete";
    app[method](route.path, withDelay(route.delayMs, base));
  }

  // Unknown routes return JSON so frontend developers can see what is missing.
  app.use((req, res) => {
    res.status(404).json({
      error: "No mock route matches this request",
      method: req.method,
      path: req.path,
    });
  });

  app.use(errorHandler);
  return app;
}

/** Starts listening. Rejects if the port is busy (the CLI handles that on Day 4). */
export function startServer(config: MockConfig, port = 4000, options: ServerOptions = {}): Promise<RunningServer> {
  const app = createApp(config, options);

  return new Promise((resolve, reject) => {
    const server = options.host ? app.listen(port, options.host) : app.listen(port);

    server.once("error", reject);
    server.once("listening", () => {
      const actualPort = (server.address() as AddressInfo).port;
      resolve({
        app,
        port: actualPort,
        url: `http://${options.host ?? "localhost"}:${actualPort}`,
        close: () =>
          new Promise<void>((res, rej) => {
            server.close((err) => (err ? rej(err) : res()));
            server.closeAllConnections(); // don't wait for idle browser connections
          }),
      });
    });
  });
}
