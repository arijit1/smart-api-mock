import { loadConfig } from "./loadConfig.js";
import { startServer } from "./server.js";
import { ConfigError } from "./types.js";

const configPath = process.argv[2] ?? "examples/mock.config.json";
const port = Number(process.argv[3] ?? 4000);

try {
  const config = loadConfig(configPath);
  const server = await startServer(config, port, { log: console.log });
  console.log(`Mock API running at ${server.url}  (Ctrl+C to stop)`);
} catch (e) {
  if (e instanceof ConfigError) {
    console.error("✖ Invalid config:");
    e.problems.forEach((p) => console.error(`  - ${p}`));
  } else {
    console.error(`✖ ${(e as Error).message}`);
  }
  process.exit(1);
}
