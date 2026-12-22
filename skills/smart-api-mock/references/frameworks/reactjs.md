# React.js Analysis Profile

## Objective

Discover REST API dependencies consumed by React
applications written in JavaScript or TypeScript.

## 1. Understand Application Structure

Use the entry points and framework configuration
identified during stack detection.

Inspect relevant directories such as:

- src/
- components/
- pages/
- hooks/
- services/
- api/
- store/
- features/
- utils/
- types/

Discover the actual structure instead of assuming
these directories exist.

## 2. Trace Component Execution

Follow imports and function calls from:

- Application entry points
- Page and route components
- Custom hooks
- Event handlers
- useEffect callbacks
- Form submission handlers
- State management actions
- Lazy-loaded components

Identify how user interactions trigger API requests.

Do not confuse frontend navigation routes with
backend API endpoints.

## 3. Detect HTTP Clients

Inspect usage of:

- Native fetch
- Axios
- Ky
- Custom HTTP wrappers

Trace API calls managed through:

- TanStack Query
- Redux Toolkit Query
- SWR
- Redux async thunks
- Custom React hooks

These libraries may delegate HTTP requests to
separate service functions. Follow the complete chain.

## 4. Resolve API Configuration

Inspect:

- API client instances
- Base URL configuration
- Environment variable references
- Development proxy configuration
- Endpoint constants
- Request interceptors
- TypeScript path aliases

Record environment variable names without exposing
secret values.

## 5. Identify Request Payloads

Trace data originating from:

- Forms
- Component state
- Function arguments
- Store actions
- Route parameters
- User interactions

Identify the request method, body structure and
dynamic endpoint construction.

## 6. Identify Response Structures

Trace API responses through:

- Component rendering
- State updates
- Query hooks
- Reducers
- TypeScript interfaces
- Response destructuring
- Array mapping
- Data transformation functions

Distinguish HTTP response envelopes from transformed
application data.

For example, axios response.data represents the
HTTP response body, which may itself contain
another data property.

## 7. Handle Hybrid Applications

For applications containing both browser-side
and server-side code:

- Identify client and server boundaries.
- Analyse browser-side API consumption separately.
- Use the Node.js profile for in-scope server-side
  outbound REST dependencies.
- Do not treat server actions, page routes or
  backend route declarations as REST API calls.

## 8. Phase Output

Provide discovered API call candidates containing:

- Component, hook or action initiating the request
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