# bioenergy-mcp

MCP (Model Context Protocol) server for the bioenergy.org API.

This service exposes dataset-related API endpoints as MCP tools, allowing MCP-compatible clients (e.g., Claude Desktop, MCP Inspector) to query datasets through a standardized interface.

## Purpose

This is a thin adapter layer over the existing bioenergy.org API.

- No business logic should live here
- All data and validation come from the API
- This service only translates MCP tool calls into HTTP requests

## Architecture
- Runs as a separate Docker container
- Communicates with the API over the internal Docker network
- Uses Streamable HTTP transport (remote MCP server)
- Exposes a single endpoint:

```
POST /mcp
```

Health check:

```
GET /health
```

## Available Tools

### get_dataset

Fetch a dataset by UID.

Maps to:

```
GET /api/datasets/:uid
```

### list_datasets

### search_datasets

Search datasets by free text and optional metadata filters, including publication date range.

Maps to:

```
GET /api/datasets?page=&rows=&q=&from_date=&until_date=
```

### search_datasets

Search datasets by free text and optional metadata filters.

Maps to:

```
GET /api/datasets?page=&rows=&q=&from_date=&until_date=
```

## Skills

The server serves one skill, `download-brc-datasets`, through the [MCP Skills extension](https://modelcontextprotocol.io/extensions/skills/overview) (`io.modelcontextprotocol/skills`). bioenergy.org stores metadata only, and the skill tells an agent how to get from a dataset record to its files in the external repository named by the record's `repository` field.

What is served:

- `skills/download-brc-datasets/SKILL.md`: the workflow, plus a table mapping every `RepositoryEnum` value to its guide and its observed login rules.
- `skills/download-brc-datasets/references/<slug>.md`: short access guides, one per repository or family (NCBI, JGI, proteomics, and so on). Each command in a guide was run against a real identifier from the BRC feeds on the date in its `Checked:` line. Anything not run is marked `(unverified)` or `(not run here)`.
- `skills/download-brc-datasets/scripts/list_files.py`: a standard-library Python helper that lists and downloads files for Zenodo, Figshare and Dryad records.

How it is served (`src/skills.js`, `registerSkills` in `src/server.js`):

- Each file is a resource at `skill://download-brc-datasets/<path>`, read with `resources/read`.
- `skills/list` and `skills/get` return the skill's frontmatter and a manifest of every file's URI, `sha256:` digest, and byte size. Files are read and hashed once at startup, so the manifest always matches the bytes served.
- The extension is declared in the `initialize` capabilities. The SDK in use speaks protocol `2025-11-25`, so results omit `ttlMs`/`cacheScope`, which are required only from protocol `2026-07-28`. This matches what the TypeScript SDK's own skills extension (2.4.0) sends on a `2025-11-25` connection.
- Clients that do not support the extension still see the files as ordinary resources, and the server instructions name the `SKILL.md` URI.

Clients load only a skill's name and description up front, so an agent that is just browsing metadata pays for one line. An agent that needs data reads `SKILL.md`, then only the guides for its repositories.

Illinois Data Bank, which hosts most CABBI datasets, blocks all automated requests. The server instructions and the skill tell agents to give the user the available metadata and send them to <https://databank.illinois.edu/> for the data.

When the schema adds, renames, or removes a repository, update the table in `SKILL.md` and the guides. `npm test` checks that the table matches the `RepositoryEnum` of the newest supported schema in `api/app/schemas/`.

## Environment Variables

These are required for the MCP service:

```
PORT=8081
API_BASE_URL=http://localhost:8080
API_TOKEN=
```

Notes:

- `API_TOKEN` is optional unless the API requires authentication (possible future addition)

## Running Locally

From the project root:

Build services:

```
docker compose build
```

Start all services:

```
docker compose up
```

Run in background:

```
docker compose up -d
```

View MCP logs:

```
docker compose logs -f mcp
```

## Testing

Health check:

```
curl http://localhost:8081/health
```

MCP endpoint:

```
http://localhost:8081/mcp
```

## Basic MCP test (initialize)

```
curl http://localhost:8081/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 1,
    "method": "initialize",
    "params": {
      "protocolVersion": "2024-11-05",
      "capabilities": {},
      "clientInfo": {
        "name": "test-client",
        "version": "1.0"
      }
    }
  }'
```

## List tools

```
curl http://localhost:8081/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 2,
    "method": "tools/list"
  }'
```

## Call a tool

```
curl http://localhost:8081/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": 3,
    "method": "tools/call",
    "params": {
      "name": "list_datasets",
        "arguments": {
          "page": 1,
          "rows": 5
        }
      }
    }
  }'
```

## Unit tests

```
cd mcp && npm test
```

Uses Node's built-in test runner. The tests need no `npm install`. They check the skill's repository table against the schema, guide coverage, and that the served manifest's digests and sizes match the files.

## Development Notes

- This service should remain stateless
- Do not import internal API models or business logic
- Always interact with the API via HTTP
- Keep tool interfaces simple and stable

## Potential Future Improvements

- Add write operations (create/update/delete) with proper auth
- Add request logging and rate limiting
- Add MCP resources (`dataset://{uid}`)
