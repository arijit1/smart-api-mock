# Smart API Mock — Dev Guide

## Goal

Build a temporary, AI-powered mock backend for frontend developers. Publish it on npm and allow users to run it with npx without adding a project dependency.

## Public Usage

**1. Initialise** from the frontend project directory:

```bash
npx smart-api-mock init
```

This installs a project-level skill for the supported coding agent without modifying the application's package.json or lockfile.

**2. Ask the coding agent:**

> Generate and start a mock backend for this project.

The skill analyses the frontend, generates a mock configuration, and starts the server using the npm CLI. The developer points their frontend to the local API URL. No application source changes by default.

**3. Stop and clean up** when the real backend is ready:

```bash
npx smart-api-mock clean
```

Stop the mock server first. Cleanup removes only files created by the tool; preserve existing files and confirm before removing user-modified files.

Optional restart without AI: `npx smart-api-mock start`.

## Workflow

```text
Frontend repository
        |
        v
AI Skill (Arijit)
        |
        v
mock.config.json
        |
        v
Mock API Engine (Kausthubha)
        |
        v
Local mock backend
```

## Folder Structure

```text
smart-api-mock/
├── dev-guide.md
├── README.md
├── package.json
├── skills/
│   └── smart-api-mock/
│       └── SKILL.md
├── schemas/
│   └── mock-config.schema.json
├── src/
│   ├── cli/             # init, start, clean
│   └── engine/          # Mock server and state
├── examples/
│   ├── frontend/
│   └── mock.config.json
└── tests/
```

## Work Division

| Arijit — AI Skill | Kausthubha — Mock Engine |
| --- | --- |
| Develop SKILL.md | Build the local mock server |
| Detect frontend API calls | Generate routes from mock.config.json |
| Infer request and response structures | Implement stateful CRUD |
| Generate mock.config.json | Simulate errors and latency |
| Implement CLI init and clean | Implement CLI start and server shutdown |
| Test skill installation and cleanup | Test mock API responses |

Both: define the JSON contract, integrate, test, review PRs and publish to npm.

## Shared Contract

- `schemas/mock-config.schema.json`: Fixed JSON Schema shared by the skill and engine.
- `mock.config.json`: Generated configuration containing project-specific routes and data.

Agree on the proposed v1 schema below before coding independently.

### Fixed schema — mock-config.schema.json

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "type": "object",
  "required": ["version", "routes"],
  "additionalProperties": false,
  "properties": {
    "version": { "const": 1 },
    "resources": {
      "type": "object",
      "additionalProperties": {
        "type": "array",
        "items": {
          "type": "object",
          "required": ["id"],
          "properties": { "id": { "type": "string", "minLength": 1 } }
        }
      }
    },
    "routes": {
      "type": "array",
      "minItems": 1,
      "items": {
        "type": "object",
        "required": ["method", "path"],
        "additionalProperties": false,
        "properties": {
          "method": { "enum": ["GET", "POST", "PATCH", "DELETE"] },
          "path": { "type": "string", "pattern": "^/" },
          "status": { "type": "integer", "minimum": 200, "maximum": 599 },
          "delayMs": { "type": "integer", "minimum": 0, "maximum": 10000 },
          "response": {},
          "resource": { "type": "string", "minLength": 1 },
          "operation": { "enum": ["list", "read", "create", "update", "delete"] }
        },
        "oneOf": [
          {
            "required": ["response"],
            "not": { "anyOf": [{ "required": ["resource"] }, { "required": ["operation"] }] }
          },
          {
            "required": ["resource", "operation"],
            "not": { "anyOf": [{ "required": ["response"] }, { "required": ["status"] }] }
          }
        ]
      }
    }
  }
}
```

### Generated config — mock.config.json

Example for a product catalogue:

```json
{
  "version": 1,
  "resources": {
    "products": [{ "id": "p1", "name": "T-Shirt", "price": 999 }]
  },
  "routes": [
    { "method": "GET", "path": "/api/products", "resource": "products", "operation": "list" },
    { "method": "GET", "path": "/api/products/:id", "resource": "products", "operation": "read" },
    { "method": "POST", "path": "/api/products", "resource": "products", "operation": "create" },
    { "method": "PATCH", "path": "/api/products/:id", "resource": "products", "operation": "update" },
    { "method": "DELETE", "path": "/api/products/:id", "resource": "products", "operation": "delete" },
    { "method": "GET", "path": "/api/unavailable", "status": 503, "response": { "error": "Service unavailable" }, "delayMs": 500 }
  ]
}
```

### Engine behaviour

- Static routes return the supplied response and status (default 200).
- Resource routes perform CRUD on the named in-memory fixture. List returns an array; read/update return an object; create returns 201; delete returns 204. Missing IDs return 404.
- Validate resource references, duplicate routes/IDs and method/operation compatibility at startup.
- Routes and payload fields vary by project; the engine stays domain-agnostic.
- Keep generated files in `.smart-api-mock/`. Flag uncertain or unsupported API behaviour instead of inventing it.

## Development Checklist

- [ ] Both: Finalise JSON contract, package name and supported agent.
- [ ] Arijit: Build skill using a sample React frontend.
- [ ] Arijit: Implement npx init and safe cleanup.
- [ ] Kausthubha: Build mock server and CLI start.
- [ ] Both: Integrate and test five CRUD endpoints and error responses.
- [ ] Both: Verify init, start and clean in a fresh project without changing dependencies or application source.
- [ ] Both: Document usage and publish to npm.

Proposed stack: Node.js, TypeScript and Express. No external model calls at mock-server runtime. CLI commands are proposed interfaces, not published commands.

## Collaboration Rules

- Work on separate feature branches; review PRs before merging.
- Discuss shared contract changes before implementation.
- Update this guide whenever decisions, responsibilities or progress change.
- Use synthetic test data; never include real credentials.

## Progress Log

| Contributor | Completed | Next step / blocker |
| --- | --- | --- |
| Arijit | — | Finalise shared contract |
| Kausthubha | — | Finalise shared contract |
