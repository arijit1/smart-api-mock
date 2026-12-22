import { loadConfig } from "./loadConfig.js";
import { ConfigError } from "./types.js";

const path = process.argv[2] ?? ".smart-api-mock/mock.config.json";

try {
  const cfg = loadConfig(path);
  console.log(`✔ Config OK: ${cfg.routes.length} routes, ${Object.keys(cfg.resources ?? {}).length} resource(s)`);
} catch (e) {
  if (e instanceof ConfigError) {
    console.error("✖ Invalid config:");
    e.problems.forEach((p) => console.error(`  - ${p}`));
    process.exit(1);
  }
  throw e;
}
