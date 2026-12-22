# Phase 4 — API Contract Inference

## Objective

Infer API request and response contracts from available
evidence and determine how each endpoint should be mocked.

## 1. Infer Request Structure

Analyse:

- Request bodies
- Function parameters
- TypeScript interfaces and types
- Form submission data
- Validation logic
- Request transformation functions
- API documentation

Identify field names, data types, nested objects
and required or optional fields where evidence exists.

Request inference helps generate compatible mock data.
Do not add unsupported request validation rules to
the mock configuration.

## 2. Infer Response Structure

Analyse:

- TypeScript response types
- Property access
- Object destructuring
- Array operations
- State updates
- Conditional rendering
- Response transformation functions
- API documentation

Preserve the original HTTP response structure,
not just the transformed application data.

Support arbitrary JSON response values for static
endpoints, including objects, arrays and primitives.

## 3. Classify Endpoint Behaviour

Classify each endpoint as either:

- Static response
- Stateful resource operation

Use static responses for independent endpoints that
do not require shared mutable state.

Use stateful resources when related endpoints
operate on the same collection of records.

Do not assume every POST, PUT or DELETE request
represents a CRUD operation.

## 4. Identify CRUD Relationships

Group related endpoints using resource names,
request paths and actual application behaviour.

Supported stateful operations:

| Method | Operation |
| --- | --- |
| GET collection | list |
| GET single record | read |
| POST | create |
| PUT | replace |
| PATCH | update |
| DELETE | delete |

Example resource grouping:

- GET /api/products
- GET /api/products/:id
- POST /api/products
- PUT /api/products/:id
- PATCH /api/products/:id
- DELETE /api/products/:id

These endpoints should operate on the same
products resource when supported by evidence.

## 5. Respect Resource Limitations

The v1 resource engine supports:

- String identifiers
- Flat resource collections
- Basic CRUD operations
- Array responses for list operations
- Object responses for individual records

If the application requires numeric identifiers,
custom response envelopes, nested resources or
special business rules, report the limitation.

Use a static response only when doing so does not
misrepresent required stateful behaviour.

## 6. Infer Synthetic Mock Data

Generate synthetic values matching the inferred
response structure and data types.

Maintain consistency between related records
and shared resources.

Use string IDs for stateful resource records.

Never reuse production credentials, customer records
or other sensitive values.

Do not label synthetic values as real API data.

## 7. Infer HTTP Status and Errors

Use documented or observed evidence to identify:

- Expected success status
- Error response structure
- Missing resource behaviour

Do not assume undocumented business errors.

For static responses, use 200 when no other success
status is known and report this assumption.

The mock engine handles standard CRUD status codes
for stateful resource operations.

## 8. Handle Uncertainty

Classify important inferred fields as:

- Observed: supported directly by source code.
- Documented: specified in project documentation.
- Inferred: derived from available usage.
- Unknown: insufficient evidence.

Do not silently resolve conflicting contracts.

If essential response information is unknown,
flag the endpoint for user review.

## 9. Phase Output

Provide the configuration generation phase with:

- HTTP method
- Normalised endpoint path
- Inferred request structure
- Inferred response structure
- Endpoint type: static or stateful
- Resource name and operation, where applicable
- Synthetic fixture data
- Expected HTTP status
- Evidence and assumptions
- Unsupported requirements

Do not generate mock.config.json during this phase.