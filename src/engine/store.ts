import { randomUUID } from "node:crypto";

export type Item = { id: string; [key: string]: unknown };

/** In-memory data for all resources. Everything resets when the server restarts. */
export class Store {
  private readonly data = new Map<string, Item[]>();

  constructor(resources: Record<string, Item[]> = {}) {
    for (const [name, items] of Object.entries(resources)) {
      this.data.set(name, structuredClone(items));
    }
  }

  list(resource: string): Item[] {
    return structuredClone(this.items(resource));
  }

  get(resource: string, id: string): Item | undefined {
    const item = this.items(resource).find((i) => i.id === id);
    return item ? structuredClone(item) : undefined;
  }

  /** Generates an id if the body has none. Returns "conflict" if the id already exists. */
  create(resource: string, body: Record<string, unknown>): Item | "conflict" {
    const items = this.items(resource);
    const hasId = body.id !== undefined && body.id !== null && body.id !== "";
    const id = hasId ? String(body.id) : randomUUID();
    if (items.some((i) => i.id === id)) return "conflict";
    const item: Item = { ...structuredClone(body), id };
    items.push(item);
    return structuredClone(item);
  }

  /** Merges the body into the existing item. The id can never change. */
  update(resource: string, id: string, body: Record<string, unknown>): Item | undefined {
    const items = this.items(resource);
    const index = items.findIndex((i) => i.id === id);
    if (index === -1) return undefined;
    items[index] = { ...items[index], ...structuredClone(body), id };
    return structuredClone(items[index]);
  }

  remove(resource: string, id: string): boolean {
    const items = this.items(resource);
    const index = items.findIndex((i) => i.id === id);
    if (index === -1) return false;
    items.splice(index, 1);
    return true;
  }

  private items(resource: string): Item[] {
    let items = this.data.get(resource);
    if (!items) {
      items = [];
      this.data.set(resource, items);
    }
    return items;
  }
}
