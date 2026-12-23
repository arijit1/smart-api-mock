import {
  mkdirSync,
  cpSync,
  copyFileSync,
  existsSync,
  writeFileSync
} from "node:fs";
import { join, basename } from "node:path";
import { fileURLToPath } from "node:url";

export function init(projectRoot = process.cwd()): void {
  const packageRoot = fileURLToPath(
    new URL("../../", import.meta.url)
  );

  const outputDir = join(projectRoot, ".smart-api-mock");

  const skillDir = join(outputDir, "skills", "smart-api-mock");

  if (existsSync(outputDir)) {
    throw new Error(
      ".smart-api-mock already exists. Initialization aborted."
    );
  }

  mkdirSync(outputDir);
  mkdirSync(join(outputDir, "skills"));

 cpSync(
  join(packageRoot, "skills", "smart-api-mock"),
  skillDir,
  {
    recursive: true,
    filter: (src) => basename(src) !== ".DS_Store"
  }
);

  copyFileSync(
    join(packageRoot, "schemas", "mock-config.schema.json"),
    join(skillDir, "references", "mock-config.schema.json")
  );

  writeFileSync(
  join(outputDir, ".installation.json"),
  JSON.stringify(
    {
      managedBy: "smart-api-mock",
      manifestVersion: 1
    },
    null,
    2
  ) + "\n",
  { flag: "wx" }
);

  console.log("Smart API Mock initialized.");
  console.log(
    "Ask your coding agent to follow " +
    ".smart-api-mock/skills/smart-api-mock/SKILL.md"
  );
}