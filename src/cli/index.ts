#!/usr/bin/env node

import { Command } from "commander";
import { init } from "./init.js";
import { clean } from "./clean.js";
const program = new Command();

program
  .name("smart-api-mock")
  .description("AI-powered mock API generator");

program
  .command("init")
  .description("Initialize Smart API Mock in the current project")
  .action(() => {
    init();
  });

  program
  .command("clean")
  .description("Remove Smart API Mock files from the current project")
  .action(() => {
    clean();
  });
  
try {
  program.parse(process.argv);
} catch (error) {
  console.error(
    error instanceof Error ? error.message : String(error)
  );

  process.exitCode = 1;
}