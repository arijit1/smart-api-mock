import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
  mkdtempSync,
  mkdirSync,
  existsSync,
  writeFileSync,
  readFileSync,
  rmSync
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { init } from "../src/cli/init.js";
import { clean } from "../src/cli/clean.js";

describe("CLI lifecycle", () => {
  let project: string;

  beforeEach(() => {
    project = mkdtempSync(join(tmpdir(), "smart-api-mock-test-"));
  });

  afterEach(() => {
    rmSync(project, { recursive: true, force: true });
  });

  it("installs the skill", () => {
    init(project);

    expect(existsSync(join(
      project,
      ".smart-api-mock/skills/smart-api-mock/SKILL.md"
    ))).toBe(true);
  });

  it("installs the JSON schema", () => {
    init(project);

    expect(existsSync(join(
      project,
      ".smart-api-mock/skills/smart-api-mock/references/mock-config.schema.json"
    ))).toBe(true);
  });

  it("creates an installation marker", () => {
    init(project);

    const marker = JSON.parse(readFileSync(
      join(project, ".smart-api-mock/.installation.json"),
      "utf8"
    ));

    expect(marker.managedBy).toBe("smart-api-mock");
    expect(marker.manifestVersion).toBe(1);
  });

  it("rejects duplicate initialization", () => {
    init(project);
    expect(() => init(project)).toThrow();
  });

  it("removes an initialized installation", () => {
    init(project);
    clean(project);

    expect(existsSync(join(project, ".smart-api-mock"))).toBe(false);
  });

  it("preserves application source code", () => {
    const file = join(project, "app.js");

    writeFileSync(file, "console.log('hello');");

    init(project);
    clean(project);

    expect(readFileSync(file, "utf8")).toBe("console.log('hello');");
  });

  it("rejects cleanup without an installation marker", () => {
    mkdirSync(join(project, ".smart-api-mock"));

    expect(() => clean(project)).toThrow();
    expect(existsSync(join(project, ".smart-api-mock"))).toBe(true);
  });

  it("rejects cleanup when unexpected files exist", () => {
    init(project);

    const file = join(project, ".smart-api-mock/custom.txt");
    writeFileSync(file, "Do not delete");

    expect(() => clean(project)).toThrow();
    expect(readFileSync(file, "utf8")).toBe("Do not delete");
  });

  it("handles cleanup when no installation exists", () => {
    expect(() => clean(project)).not.toThrow();
  });
});