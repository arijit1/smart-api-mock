import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { ConfigError, type MockConfig } from "./types.js";
import { validateConfig } from "./validate.js";

export function loadConfig(configPath: string): MockConfig {
  const fullPath = resolve(configPath);

  let raw: string;
  try {
    raw = readFileSync(fullPath, "utf8");
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") {
      throw new ConfigError([
        `Config file not found: ${fullPath}`,
        `Generate it with the AI skill, or pass --config <path>.`,
      ]);
    }
    throw new ConfigError([`Cannot read config file ${fullPath}: ${(e as Error).message}`]);
  }

  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch (e) {
    throw new ConfigError([`Config is not valid JSON: ${(e as Error).message}`]);
  }

  return validateConfig(data);
}
