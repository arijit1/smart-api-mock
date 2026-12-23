# Smart API Mock

AI-powered REST API mocking for frontend and Node.js developers.

Smart API Mock analyses an existing application using a coding agent,
discovers its API dependencies, generates a mock configuration,
and runs a functional mock backend without requiring a real backend.

## Features

- AI-powered API discovery and contract inference
- Node.js, React.js, JavaScript and TypeScript support
- Automatic generation of synthetic mock data
- Static responses and stateful CRUD operations
- Configurable response delays and status codes
- JSON Schema validation
- Coding-agent-independent integration
- No permanent dependency in the target application

## How It Works

```mermaid
flowchart TD
    A[Existing Application] --> B[Coding Agent + Smart API Mock Skill]
    B --> C[Generated Mock Configuration]
    C --> D[Mock API Engine]
    D --> E[Running Mock Backend]
    E --> A
```

## Getting Started

Smart API Mock is currently under development and is not yet
published on npm.

### Prerequisites

- Node.js 24 recommended
- npm
- Git
- Any coding agent with access to your project files

The following commands use a Bash-compatible terminal
(macOS, Linux or Git Bash on Windows).

### 1. Clone and build

```bash
git clone -b feat/ai-skill https://github.com/arijit1/smart-api-mock.git

cd smart-api-mock

npm ci
npm run build

export MOCK_REPO="$(pwd)"
```

### 2. Initialize your application

Navigate to the project for which you want to generate mock APIs.

```bash
cd /path/to/your/application

node "$MOCK_REPO/dist/cli/index.js" init
```

This creates a `.smart-api-mock` directory containing the
AI skill, reference files and JSON Schema.

### 3. Generate the mock configuration

Open your application in any coding agent, such as Codex,
Claude Code, Cursor, OpenCode or GitHub Copilot Agent.

Use the following prompt:

```text
Read .smart-api-mock/skills/smart-api-mock/SKILL.md
and follow its instructions and referenced files.

Analyse this application and generate its mock API configuration.

Report discovered endpoints, assumptions, unsupported features
and validation status.

Do not modify application source code or start the mock server.
```

Expected output:

```text
.smart-api-mock/mock.config.json
```

Review the generated configuration before using it.

### 4. Validate the configuration

From your application directory, run:

```bash
npm --prefix "$MOCK_REPO" run check -- \
  "$PWD/.smart-api-mock/mock.config.json"
```

### 5. Start the mock server

```bash
npm --prefix "$MOCK_REPO" run dev:server -- \
  "$PWD/.smart-api-mock/mock.config.json" 4000
```

The mock server is available at:

```text
http://localhost:4000
```

The root path may return a 404 if no root endpoint is configured.
Use the endpoints listed in your generated configuration.

Use the server only in a trusted development environment.
The current development server may listen on all network interfaces.

### 6. Connect your application

Configure your application's API base URL to use the mock server.

For example, if your generated endpoints use an `/api` prefix:

```text
http://localhost:4000/api
```

Start your application and test its functionality.

### 7. Cleanup

Stop the mock server using Ctrl+C.

```bash
node "$MOCK_REPO/dist/cli/index.js" clean
```

The command removes the initialized Smart API Mock installation
and generated configuration.

Cleanup refuses to proceed if unexpected files are detected.
It does not revert API URL changes made manually in your application.

## Supported Operations

| HTTP Method | Operation |
|-------------|-----------|
| GET | List / Read |
| POST | Create |
| PATCH | Update |
| DELETE | Delete |

Stateful data is maintained in memory and resets when
the mock server restarts.

## Current Limitations

- PUT requests
- Query parameter-based routing and filtering
- Nested dynamic routes
- GraphQL and WebSockets
- Authentication and authorization simulation
- Persistent database storage
- AI-generated contracts may require manual correction

## Running Tests

From the cloned Smart API Mock repository:

```bash
npm test
```

## Roadmap

- CLI start command
- Additional framework support
- Expanded API capabilities
- npm publication

## Contributors

- Arijit Sengupta — AI Skill and CLI integration
- Kausthubha — Mock API Engine

## License

See the [LICENSE](LICENSE) file.
