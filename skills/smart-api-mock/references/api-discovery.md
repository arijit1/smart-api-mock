# Phase 3 — Common API Discovery

## Objective

Consolidate framework-specific findings into a standard,
technology-independent API inventory.

## 1. Consolidate API Candidates

Collect API calls discovered by the selected framework
profiles.

Combine findings from:

- Source code
- API documentation
- TypeScript interfaces
- HTTP client configurations
- Shared service functions

Prioritise API calls actually used by the application.

## 2. Resolve HTTP Methods

Identify the actual HTTP method from request calls
and client configuration.

Supported methods:

- GET
- POST
- PUT
- PATCH
- DELETE

Resolve implicit GET requests where applicable.

Flag dynamically determined methods that cannot
be resolved reliably.

## 3. Normalise Endpoint Paths

Convert resolved API URLs into relative endpoint paths.

Examples:

https://example.com/api/products
-> /api/products

/api/products/{productId}
-> /api/products/:id

Preserve path prefixes from the base URL.

Normalise a dynamic parameter to :id only when it
represents a single trailing resource identifier.

Do not invent values for unresolved path expressions.

## 4. Filter Unsupported Endpoints

Detect and report:

- Query parameters
- URLSearchParams usage
- Axios params configuration
- Nested dynamic routes
- Unsupported HTTP methods
- GraphQL and WebSockets
- Multipart requests

Supported:

- /api/products
- /api/products/:id
- /api/v1/products

Unsupported:

- /api/products?page=1
- /api/users/:id/orders
- /api/users/:id/orders/:orderId

Do not remove query parameters silently to convert
an unsupported request into a supported route.

## 5. Deduplicate Endpoints

Group matching API calls by HTTP method and
normalised endpoint path.

Preserve all relevant source references.

If identical paths belong to different backend
services, identify the conflict before combining them.

Do not merge conflicting request or response contracts
without reporting the ambiguity.

## 6. Cross-check Documentation

Compare discovered API calls with available API
specifications and developer documentation.

Identify:

- Documented endpoints not used by the application
- Undocumented endpoints found in source code
- Differences in request methods
- Differences in request or response structures

Record discrepancies without inventing resolutions.

## 7. Classify Findings

Classify each candidate as:

- Supported: endpoint is resolved and within v1 scope.
- Unsupported: endpoint requires out-of-scope features.
- Unresolved: insufficient information to determine
  the endpoint or HTTP method reliably.

Only supported candidates proceed to contract inference.

## 8. Phase Output

Maintain a working API inventory containing:

- HTTP method
- Original URL expression
- Normalised path
- Backend service reference
- Request payload evidence
- Response structure evidence
- Source file references
- Classification
- Assumptions and limitations

Pass this inventory to the contract inference phase.

This inventory is intermediate context, not the final
mock.config.json. Do not write configuration files
during this phase.