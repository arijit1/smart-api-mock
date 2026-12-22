# Vanilla JavaScript Analysis Profile

## Objective

Discover REST API dependencies in browser-based
JavaScript and TypeScript applications without
a frontend framework.

## 1. Understand Application Structure

Identify:

- HTML entry pages
- JavaScript and TypeScript files
- Inline scripts
- External script references
- ES module imports
- Configuration files
- Shared utility modules

Do not require package.json or a build tool.

## 2. Trace Script Execution

Inspect:

- Script tags and module entry points
- DOMContentLoaded handlers
- addEventListener callbacks
- Form submission handlers
- Button click handlers
- Timer-based requests
- Imported utility functions

Follow function calls from user interactions
to HTTP request implementations.

## 3. Detect HTTP Clients

Search for usage of:

- Native fetch
- XMLHttpRequest
- Axios
- jQuery Ajax
- Custom HTTP request wrappers

Distinguish API requests from ordinary resource
loading, such as images, scripts and stylesheets.

## 4. Resolve Endpoint Configuration

Inspect:

- Hardcoded API URLs
- Configuration objects
- Global JavaScript variables
- URL constants
- Template literals
- Dynamic path construction

Flag unresolved URL expressions instead of
inventing endpoint values.

## 5. Identify Request Payloads

Trace request data originating from:

- HTML input fields
- FormData objects
- DOM elements
- Function arguments
- Local application state

Identify the HTTP method and payload structure.

Report multipart form uploads and non-JSON
request formats as unsupported in v1.

## 6. Identify Response Structures

Trace responses through:

- response.json()
- XMLHttpRequest response handling
- Promise chains
- Async/await functions
- DOM updates
- Object property access
- Array iteration
- Error handlers

Identify the response fields and structures
required by the application.

## 7. Handle Multiple HTML Pages

If the application contains multiple HTML pages:

- Identify script dependencies for each page.
- Analyse shared JavaScript modules once.
- Preserve page-specific API call references.

## 8. Phase Output

Provide discovered API call candidates containing:

- HTML page or initiating event
- HTTP client
- HTTP method
- Base URL reference
- Endpoint path or unresolved expression
- Request payload evidence
- Expected response evidence
- Source file and line reference
- Unresolved values
- Potential unsupported behaviour

Pass these findings to the common API discovery phase.

Do not generate mock.config.json during this phase.