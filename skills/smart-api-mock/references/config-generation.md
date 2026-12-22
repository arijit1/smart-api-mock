# Phase 5 — Configuration Generation

## Objective

Convert inferred API contracts into a valid configuration
that the mock API engine can execute.

## 1. Load the Shared Schema

Use the canonical mock-config.schema.json.

During development, use:

schemas/mock-config.schema.json

For an installed skill, use the schema bundled inside
the skill's references directory.

If the schema is unavailable, stop and report the issue.

## 2. Initialise Configuration

The configuration contains:

- version: Set to 1.
- resources: Shared stateful resource collections.
- routes: Supported API endpoint definitions.

Do not introduce properties outside the shared schema.

## 3. Generate Static Routes

Use static routes for endpoints returning fixed responses.

Example:

```json
{
  "method": "GET",
  "path": "/api/health",
  "status": 200,
  "response": {
    "status": "healthy"
  }
}
```

The response may contain any valid JSON value.

Default status to 200 when another status is not known.

## 4. Generate Stateful Resources

Create shared resource collections containing synthetic
records with unique string IDs.

Example:

```json
{
  "products": [
    {
      "id": "p1",
      "name": "Laptop",
      "price": 50000
    }
  ]
}
```

Related CRUD endpoints must reference the same resource.

Example:

```json
{
  "method": "PATCH",
  "path": "/api/products/:id",
  "resource": "products",
  "operation": "update"
}
```

Do not include response or status properties
on stateful resource routes.

The mock engine determines runtime responses and
status codes for resource operations.

## 5. Handle Error Responses and Latency

Use static error responses when supported by evidence
or explicitly requested by the user.

Example:

```json
{
  "method": "GET",
  "path": "/api/unavailable",
  "status": 503,
  "response": {
    "error": "Service unavailable"
  },
  "delayMs": 500
}
```

Supported latency range: 0 to 10000 milliseconds.

Do not create conflicting routes for the same HTTP
method and path.

## 6. Generation Rules

- Include supported and sufficiently resolved endpoints only.
- Preserve expected HTTP response structures.
- Ensure every resource reference exists.
- Use unique method and path combinations.
- Generate synthetic data only.
- Do not include evidence or reasoning as JSON properties.
- Do not include comments inside the JSON file.

If no supported endpoints remain, report the reason
instead of generating an empty configuration.

## 7. Write Configuration

Create the output directory if necessary:

.smart-api-mock/

Generate:

.smart-api-mock/mock.config.json

Confirm before overwriting an existing configuration.

Do not modify application source files or package.json.

## 8. Handoff

Pass the generated configuration, source evidence and
known limitations to the validation phase.

Do not start the mock server until validation succeeds.