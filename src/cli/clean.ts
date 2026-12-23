import {
  lstatSync,
  readFileSync,
  readdirSync,
  rmSync
} from "node:fs";
import { join } from "node:path";

const allowedFiles = new Set([
  ".installation.json",
  "mock.config.json",
  "skills/smart-api-mock/SKILL.md",
  ...[
    "api-discovery.md",
    "config-generation.md",
    "contract-inference.md",
    "documentation-discovery.md",
    "stack-detection.md",
    "validation.md",
    "mock-config.schema.json",
    "frameworks/nodejs.md",
    "frameworks/reactjs.md",
    "frameworks/vanilla-js.md"
  ].map(file => `skills/smart-api-mock/references/${file}`)
]);

const allowedDirectories = new Set([
  "skills",
  "skills/smart-api-mock",
  "skills/smart-api-mock/references",
  "skills/smart-api-mock/references/frameworks"
]);

function verifyContents(directory: string, prefix = ""): void {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const path = prefix ? `${prefix}/${entry.name}` : entry.name;

    if (entry.isDirectory() && allowedDirectories.has(path)) {
      verifyContents(join(directory, entry.name), path);
    } else if (!entry.isFile() || !allowedFiles.has(path)) {
      throw new Error(`Unexpected file or directory: ${path}. Cleanup aborted.`);
    }
  }
}

export function clean(projectRoot = process.cwd()): void {
  const outputDir = join(projectRoot, ".smart-api-mock");

  const info = lstatSync(outputDir, { throwIfNoEntry: false });

  if (!info) {
    console.log("No Smart API Mock installation found.");
    return;
  }

  if (!info.isDirectory()) {
    throw new Error("Invalid installation directory.");
  }

  verifyContents(outputDir);

  const markerPath = join(outputDir, ".installation.json");

  const marker = JSON.parse(readFileSync(markerPath, "utf8"));

  if (
    marker?.managedBy !== "smart-api-mock" ||
    marker?.manifestVersion !== 1
  ) {
    throw new Error("Unknown installation. Cleanup aborted.");
  }

  rmSync(outputDir, { recursive: true });

  console.log("Smart API Mock removed successfully.");
}