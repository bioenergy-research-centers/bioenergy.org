# AI agent instructions for `bioenergy.org`

## Repository context

- `bioenergy.org` is the Bioenergy Research Centers data portal. It aggregates FAIR dataset feeds from participating BRCs and exposes them through a public web UI and API.
- The repo is a monorepo with three main runtime pieces:
  - `api/`: an Express + Sequelize service that serves dataset search, schema, validation, and messaging endpoints.
  - `client/`: a Vue 3 + Vite frontend for browsing datasets, filtering search results, and rendering schema-version-aware dataset detail pages.
  - `mcp/`: a thin remote MCP server that forwards dataset operations to the API rather than reimplementing business logic.
- The system is schema-driven. Dataset feeds declare a `schema_version`, the API exposes supported schemas at `/api/schema`, and validation happens through the `/api/validate` endpoint.
- The application is usually run through Docker Compose. In development, the client and API use hot-reload dev containers; in production mode the client is served through nginx.

## Workflow expectations

- Keep changes small and focused. Split unrelated fixes into separate PRs when possible.
- Treat GitHub issues as the source of planned work. If a task maps to an existing issue, reference it and avoid overlapping work.
- Keep the `main` branch deployable. Avoid broad speculative refactors unless they are required for the task.
- Expect review through CODEOWNERS in `.github/CODEOWNERS`, and keep user-facing or workflow changes documented when behavior changes.
- External contributors are expected to be listed in `contributors/contributors.txt` per `CONTRIBUTING.md`.

## Where to edit first

- Search and filter behavior usually spans both tiers:
  - API query handling under `api/app/routes/` and related services/controllers.
  - Client state and URL sync in `client/src/store/searchStore.js` and `client/src/router/`.
- Dataset schema support typically requires coordinated updates to:
  - API schema allowlist and snapshots under `api/app/schemas/`.
  - Client dataset-version mapping in `client/src/views/datasets/versionComponentMap.js`.
  - The MCP `download-brc-datasets` skill, **only if** the new version adds, renames, or removes a `RepositoryEnum` value: update the repository table in `mcp/skills/download-brc-datasets/SKILL.md` and add or adjust a guide under its `references/`. `cd mcp && npm test` fails until the table matches the newest supported schema.
  - The free-text search index, **only if** the new version adds, renames, or retypes a field that should be searchable. The indexed field list is the `search_tsv` expression in `api/migrations/2026.08.11T00.10.00.search-tsvector-and-index.js`, asserted in `api/tests/migrations/search-tsvector-and-index.test.js`. Changing it requires a *new* migration that drops and recreates the column and index — an applied migration file must not be edited. While two versions are both supported, index a renamed field under both names.
- Dataset persistence and response shaping belong in the API model layer, especially `api/app/models/dataset.model.js`. Every schema change, including adding or changing a model attribute, needs a migration in `api/migrations/`; the server does not run `sequelize.sync()`. `api/tests/integration/migrations.test.js` fails when the model and the migrated table disagree.
- Contact form and issue-sync behavior spans `client/src/views/ContactView.vue` plus the `/api/messages` route and its supporting services.
- MCP changes should usually be thin API-adapter changes in `mcp/src/`; business logic should stay in the API.
- The one exception is the skill under `mcp/skills/`, served through the MCP Skills extension (`io.modelcontextprotocol/skills`). It is static reference text on retrieving data from each external repository. Keep guides short, and run any command in them against a real identifier before committing it.

## Safe change boundaries

- Do not reimplement API business rules in the MCP server.
- Do not bypass dataset model sanitization or change dataset response shape casually; downstream client rendering depends on `toClientJSON()` output.
- Treat schema snapshots under `api/app/schemas/` as pinned runtime assets. Update them deliberately and keep supported-version metadata aligned with client rendering support.
- Imported BRC feeds come from external JSON endpoints and may contain inconsistent data. Prefer defensive handling over assuming stable source formatting.
- Migrations run against live data. Prefer additive, reversible changes, and treat any migration that drops or rewrites a column as a change requiring explicit review.
- Schema drift never errors in the search path. A key the index does not name simply returns no matches — no exception, no rejected import. That makes a stale index silent: records on a new schema version quietly stop matching while older records still do. Treat the indexed field list as part of the schema-update checklist, not something to notice later.
- Migrations are the only way the schema changes. They run on every deploy, before the new api starts, so a migration ships with the code that needs it. Do not put DDL anywhere else: not in application code, not in scripts, and not as SQL in documentation or a PR for someone to run by hand.
- The previous api keeps serving while a migration runs and, if the deploy follows the README, after one fails. Write migrations the running code can tolerate: add a column before the code reads it, and remove one only in a later release after the code has stopped using it.

## Build, test, and lint commands

- Prefer working from the relevant package directory instead of the repo root:
  - API: `cd api`
  - Client: `cd client`
  - MCP server: `cd mcp`
- Local Node development uses Node 24, the same major version as the GitHub Actions workflow and the Docker images (`.nvmrc`, `.tool-versions`).
- Before running the stack locally, copy `.env.sample` to `.env` and fill in the required variables. Empty placeholder `VITE_*` entries may be needed for some Docker commands.

### Full stack

- Development stack with hot reload: `docker compose -f docker-compose.dev.yml up --build --watch`
- Production-like stack: `docker compose up`
- Stop and remove containers/volumes: `docker compose down`
- Rebuild and restart the stack: `docker compose up --build`

### Lint

- Client lint/fix: `cd client && npm run lint`
- Repository lint in CI: `npm install --save ./api/ && npm ci && npx eslint .`

### Build

- Client production build: `cd client && npm run build`
- The API and MCP services are containerized rather than separately built with npm scripts.

### Tests

- README expects tests to run in Docker and they do not require a database connection.
- API full suite: `cd api && npm test`
- API watch mode: `cd api && npm run test:watch`
- API coverage: `cd api && npm run test:coverage`
- API single test file: `cd api && npx vitest run tests/services/githubService.test.js`

- Client full suite: `cd client && npx vitest run`
- Client watch mode: `cd client && npm run test:unit`
- Client coverage: `cd client && npm run test:coverage`
- Client single test file: `cd client && npx vitest run src/__tests__/components/AuthorList.test.js`

- MCP tests (served skill and its repository table; no install needed): `cd mcp && npm test`

- README-documented Docker test commands:
  - `docker compose -f docker-compose.dev.yml run --rm --no-deps api npx vitest run`
  - `docker compose -f docker-compose.dev.yml run --rm --no-deps client npx vitest run`
- Coverage thresholds are enforced at 80% for statements, branches, functions, and lines in both API and client Vitest configs.

## Post-edit validation expectations

- Prefer the narrowest package-local validation that covers the changed behavior before running broader checks.
- For API-only changes, start with the affected Vitest file or API suite from `api/`.
- For client-only changes, start with the affected Vitest file or client suite from `client/`.
- Use Docker-based commands when the change depends on container behavior, Compose wiring, or the documented team workflow.
- When changing schema support, import behavior, or validation workflow, also update the relevant documentation in `README.md` or adjacent docs if user-facing guidance changed.

### Database migrations

- Migrations live in `api/migrations/`. The one-shot `migrate` service in both compose files applies them, and the api and cron sidecar wait for it to succeed, so `docker compose up` migrates before starting new code. At startup the API also checks that none are pending and exits naming them if so.
- Apply manually: `docker compose run --rm --build migrate`
- Inspect state: `docker compose run --rm migrate npm run migrate:pending` / `npm run migrate:executed`
- Revert the most recent migration: `docker compose run --rm migrate npm run migrate:down`
- Each migration runs in one transaction; a failure rolls back the whole file. Applied migrations are tracked in the `SequelizeMeta` table. Runs take a PostgreSQL advisory lock, so overlapping runs apply each migration once. Name new files with a sortable timestamp prefix so they run in order.
- The runner is configured in `api/app/db/migrator.js`; `api/scripts/migrate.js` is the CLI entry point.
- Migration files are unit-tested with a mocked `queryInterface` (statement shape) and exercised for real by `api/tests/integration/`, which runs them against PostgreSQL. A change to search behaviour or to a migration should update both. Integration test files share the database setup in `api/tests/integration/support/database.js`: the schema is wiped and migrated once per run, and each file loads its own records with `loadDatasets()`.

### Data operations

- Import BRC data feeds from the repo root: `docker compose run api node scripts/import_datafeeds.js`
- Redirect import validation output to a file if needed: `docker compose run api node scripts/import_datafeeds.js 2>&1 > import_datafeeds.txt`
- Validate a local JSON feed (for example `jbei.json`) using the API endpoint and either the schema declared in the dataset itself or a specific schema version:
  - `curl -X POST -H "Content-Type: application/json" --data-binary @jbei.json https://api.bioenergy.org/api/validate > validation-results.json`
  - `curl -X POST -H "Content-Type: application/json" --data-binary @jbei.json "https://api.bioenergy.org/api/validate?schema_version=0.1.13"`
- List currently supported JSON schemas: `https://api.bioenergy.org/api/schema`
- Retrieve a specific schema version (for example `0.1.12`): `https://api.bioenergy.org/api/schema/0.1.12`

### Troubleshooting

- If Docker-based test runs fail with stale-image symptoms such as `npx: not found`, remove the old image and rebuild, e.g.:
  - `docker image rm bioenergyorg-client`
  - `docker compose -f docker-compose.dev.yml build --no-cache client`

## High-level architecture

- The API stores datasets as JSONB records with `uid` as the primary key and `schema_version` as a column used for schema-aware behavior. Most search, filtering, and metrics logic operates directly on the JSON payload in Postgres rather than on a large normalized schema.
- API route responsibilities are split into:
  - `GET /api/datasets`: paginated local dataset search plus facet aggregation
  - `POST /api/datasets`: advanced/federated search path for sequence-based lookups via `strategyManager`
  - `GET /api/schema` and `GET /api/schema/:version`: serve supported schema metadata and raw schema JSON
  - `POST /api/messages`: contact form submission, Turnstile validation, and GitHub issue synchronization
  - `/api-docs`: Swagger generated from route annotations
- The client talks to the API through small service wrappers in `client/src/services/`. Search UI state lives in the Pinia `searchStore`, which also mirrors state into the router query string so search URLs are shareable and back/forward navigation restores filters.
- Dataset detail rendering is schema-version-aware. The API exposes `schema_version`, and the client resolves that to a Vue component through `client/src/views/datasets/versionComponentMap.js`.
- Imported BRC feed data comes from external JSON endpoints and is brought into the local catalog through `api/scripts/import_datafeeds.js`.
- Runtime schema support is driven by the committed JSON schema files under `api/app/schemas/`, and feed validation is performed through the API validation endpoint.

## Key conventions

- Module format is split by package:
  - API code and API tests are CommonJS.
  - Client and MCP code are ESM.
- API tests rely on shared-module mutation for mocking CommonJS dependencies. `vi.mock()` is not the reliable pattern there; mutate the shared object returned by `require()` instead.
- Client tests use explicit Vitest imports and typically mock `@/http-common` for API calls.
- Dataset JSON is sanitized at the model layer in `api/app/models/dataset.model.js`; do not bypass that path when changing dataset persistence.
- The API exposes datasets with `toClientJSON()`, which injects `uid`, `schema_version`, and timestamps into the stored JSON payload. Preserve that shape when changing dataset responses.
- Only schema versions marked as supported in `api/app/schemas/schema_list.json` are included in the API's `supportedOnly` scope. When adding or changing dataset schema support, keep the API allowlist and the client's `versionComponentMap.js` in sync.
- Treat `../brc-schema` as an optional local checkout for reference only unless the workflow is explicitly changed; runtime behavior in this repo should continue to rely on the committed schema assets and API endpoints.
- When search parameters change, update both the API query handling and the client store/router serialization together.
- Contact form submissions flow through `/api/messages`, including Cloudflare Turnstile validation, markdown formatting, and GitHub issue synchronization.
- There is expected error-path logging in tests (`console.error` output for search and Turnstile failures); that noise is documented in the README and does not automatically indicate a broken test run.

## LLMS.txt

- Update `client/public/llms.txt` whenever a change affects a feature, workflow, endpoint, or other behavior described there.
- Keep the file aligned with the current user-facing functionality; remove or revise outdated descriptions when features change or are removed.
