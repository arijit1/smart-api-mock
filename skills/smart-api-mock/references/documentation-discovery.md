# Phase 2 — Technology Stack Detection

## Objective

Identify the application's technology stack, runtime,
entry points and source structure before selecting a
framework-specific analysis strategy.

## 1. Inspect Package Configuration

Locate and analyse package.json, if available.

Inspect:

- dependencies
- devDependencies
- scripts
- main
- module
- type
- exports
- workspaces
- engines

Identify the package manager using available lockfiles.

Do not install dependencies or execute package scripts.

## 2. Identify Language

Determine whether the project uses:

- JavaScript (.js, .jsx, .mjs, .cjs)
- TypeScript (.ts, .tsx)
- Mixed JavaScript and TypeScript

Inspect tsconfig.json and jsconfig.json for:

- Path aliases
- Module resolution
- Source directories
- Included and excluded files

## 3. Identify Technology Stack

### Node.js

Identify server-side JavaScript or TypeScript applications
using runtime scripts, entry points and dependencies.

Examples:

- Express
- Fastify
- NestJS
- Native Node.js

The existence of package.json alone does not indicate
a Node.js backend application.

### React.js

Identify React applications through dependencies,
component files, build configuration and entry points.

Examples:

- React
- Vite with React
- Create React App
- React with TypeScript

Identify server-side and client-side boundaries when
using hybrid frameworks.

### Vanilla JavaScript

Identify browser-based JavaScript applications without
a frontend framework.

Inspect:

- HTML files
- Script tags
- ES module imports
- JavaScript entry files

A package.json file is not mandatory.

## 4. Identify Entry Points

Use evidence from:

- Package scripts
- Package entry fields
- HTML script references
- Build tool configuration
- Framework conventions
- Source imports

Distinguish development entry points from compiled
production entry points.

Do not assume src/index.js is the entry point.

## 5. Handle Monorepos

Detect multiple applications and workspace packages.

Identify each application's:

- Technology stack
- Source directory
- Entry points
- Shared dependencies

If the target application is ambiguous, ask the user
which application to analyse.

## 6. Select Framework Profile

Load only the relevant reference:

- Node.js: frameworks/nodejs.md
- React.js: frameworks/reactjs.md
- Vanilla JS: frameworks/vanilla-js.md

For explicitly requested full-stack applications, analyse
each relevant application using its own profile.

Report unsupported frameworks rather than incorrectly
classifying them.

## 7. Phase Output

Pass the following context to the selected profile:

- Application root
- Technology stack
- Language
- Runtime environment
- Package manager
- Entry points
- Source directories
- Path aliases
- Framework configuration
- Evidence file paths
- Selected analysis profile