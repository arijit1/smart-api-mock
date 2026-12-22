# Node.js Analysis Profile

## Objective

Discover outbound REST API dependencies in Node.js
applications written in JavaScript or TypeScript.

## 1. Understand Application Structure

Use the entry points identified during stack detection.

Inspect relevant directories such as:

- src/
- services/
- controllers/
- routes/
- clients/
- repositories/
- integrations/
- utils/
- config/

Do not assume these directories exist. Discover the
actual project structure.

## 2. Trace Execution Flow

Follow imports and function calls from application
entry points to service modules and HTTP clients.

Support:

- CommonJS require()
- ES module imports
- TypeScript imports and path aliases
- Shared modules
- Client factory functions

Identify where external API requests originate.

## 3. Detect HTTP Clients

Search for usage of:

- Native fetch
- Axios
- Undici
- Got
- node:http
- node:https
- Custom HTTP client wrappers

Inspect client instance creation, default configuration,
interceptors and reusable request functions.

## 4. Resolve Endpoint Construction

Trace:

- Base URLs
- Environment variable references
- Relative paths
- URL constants
- Template literals
- Dynamic path parameters
- HTTP methods
- Request payloads

Resolve values only when supported by source evidence.

Record environment variable names without exposing
secret values.

Do not execute the application or call external APIs.

## 5. Distinguish Inbound and Outbound APIs

Inbound server routes are not outbound dependencies.

Examples of inbound routes:

- Express app.get() and router.post()
- Fastify route handlers
- NestJS controller decorators

Examples of outbound requests:

- axios.get()
- fetch()
- http.request()

Inspect inbound route handlers for outbound API calls,
but do not mock the inbound route itself.

## 6. Identify Response Consumers

Trace how HTTP responses are consumed by:

- Service functions
- Controllers
- Business logic
- TypeScript interfaces
- Response transformation functions
- Error handlers

Record expected response fields and structures.

Distinguish raw HTTP responses from transformed
application return values.

## 7. Identify Unsupported Dependencies

Do not generate REST mocks for:

- Database connections
- Redis operations
- Message queues
- WebSocket connections
- gRPC services
- GraphQL requests

Flag SDK calls when the underlying HTTP contract
cannot be determined reliably.

## 8. Phase Output

Provide discovered API call candidates containing:

- HTTP client
- HTTP method
- Base URL reference
- Endpoint path or unresolved expression
- Request payload evidence
- Expected response evidence
- Calling function
- Source file and line reference
- Unresolved values
- Potential unsupported behaviour

Pass these findings to the common API discovery phase.

Do not generate mock.config.json during this phase.