# Phase 6 — Configuration Validation

## Objective

Verify that the generated mock configuration conforms
to the shared schema and accurately represents the
supported API dependencies.

## 1. Validate JSON

Verify:

- Valid JSON syntax
- Version is 1
- Required properties exist
- No unsupported properties
- At least one route exists

Validate against the canonical mock-config.schema.json
using a compatible JSON Schema validator when available.

Do not claim schema validation succeeded if a validator
could not be executed.

## 2. Validate Routes

For every route, verify:

- Supported HTTP method
- Valid endpoint path
- No query parameters
- No nested dynamic routes
- Unique HTTP method and path combination
- Valid static or stateful route definition

Identify overlapping routes that could produce
ambiguous matching behaviour.

## 3. Validate Stateful Resources

Verify:

- Every referenced resource exists.
- Resource IDs are unique and non-empty strings.
- Related CRUD routes reference the correct resource.
- Stateful routes do not contain response or status.

Validate operation compatibility:

| Method | Operation |
| --- | --- |
| GET collection | list |
| GET with :id | read |
| POST collection | create |
| PUT with :id | replace |
| PATCH with :id | update |
| DELETE with :id | delete |

## 4. Validate Static Responses

Verify:

- Response property exists.
- Response contains a valid JSON value.
- Status is within the supported range.
- Latency is within the supported range.
- Response structure matches the inferred API contract.

## 5. Validate Against Source Evidence

Cross-check generated routes against the API inventory.

Identify:

- Missing supported endpoints
- Invented endpoints
- Incorrect HTTP methods
- Incorrect response structures
- Inconsistent resource relationships
- Unsupported assumptions

Every discovered endpoint should either be represented
in the configuration or have a documented exclusion reason.

## 6. Validate Data Safety

Verify that mock data contains no real:

- API keys
- Authentication tokens
- Passwords
- Customer records
- Personally identifiable information

Use synthetic fixture data.

## 7. Handle Validation Failures

If validation fails:

- Identify the failing route or property.
- Correct issues using existing source evidence.
- Repeat validation.
- Report unresolved failures.

Do not invent information simply to pass validation.

Do not start the mock server with an invalid or
unverified configuration.

## 8. Final Summary

Report:

- Technology stack
- Total discovered endpoints
- Successfully generated routes
- Static routes
- Stateful routes
- Unsupported endpoints
- Unresolved endpoints
- Assumptions
- Schema validation status
- Configuration file location

Do not claim compatibility with the production backend
beyond the evidence available in the repository.