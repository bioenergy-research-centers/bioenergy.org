# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- Initial vue app for client side rendering
- Initial express server for server side rendering
- Initial docker configuration
- GitHub Actions QC workflow
- Initial ESLint config file (eslint.config.js)
- Initial top-level package metadata files (package.json, package-lock.json)
- Script for data ingestion.
- API endpoint for data feed validation.
- Multi-schema support for views and data ingest / validation to support schema migration.
- API endpoints for schema listing and retrieval with pagination.
- MCP server for Agentic AI access.
- MCP server serves a `download-brc-datasets` skill through the MCP Skills extension (`io.modelcontextprotocol/skills`), with a short access guide for each repository in the schema's `RepositoryEnum` and a standard-library file-listing helper (issue 289). Illinois Data Bank blocks all automated requests, so the server instructions and the skill direct users to retrieve its datasets themselves.
- Database migrations via Umzug, applied on every deploy by a one-shot `migrate` compose
  service before the API starts. Migrations replace `sequelize.sync()` at boot.
- `deploy.sh`: builds, migrates, then restarts, so a failed migration leaves the running
  API serving.
- Integration test suite that runs migrations, search and the HTTP route, with shared
  database setup and a `.env.test.sample` for a local test database.
- Full text search index GIN indexing covering dataset fields.
- Search results mark what matched the query: title words, a passage of the description,
  matching authors (even when the author list is trimmed), matching contributors, and an
  "Matching fields" line for every other indexed field, so each result says why it matched (#268).
- Integrations & Use Cases page (`/integrations`), linked from the header as "Use Cases". It
  features the Populus portal and a how-to (`/use-cases/miscanthus-cutting-height`) that goes
  from an MCP search to data folders to a Jupyter notebook, with an interactive 3D view (#299).
- A second how-to (`/use-cases/switchgrass-fuel-and-winter`) that joins switchgrass data from
  JBEI and CBI, plant by plant, and shows it on a 3D map (#299).
- A third how-to (`/use-cases/drought-and-fuel`) that puts GLBRC, JBEI and CABBI drought
  studies side by side on a crop-by-pretreatment grid, carries each step's prompt alongside
  the notebook cell that answered it, and ends on the combinations no record covers (#299).

### Fixed

- Text searches containing unbalanced parentheses, colons, or other punctuation returned
  HTTP 500. Such queries are now parsed safely.

[unreleased]: https://github.com/bioenergy-research-centers/bioenergy.org/compare/v0.0.2...HEAD
[0.0.2]: https://github.com/bioenergy-research-centers/bioenergy.org/compare/v0.0.1...v0.0.2
[0.0.1]: https://github.com/bioenergy-research-centers/bioenergy.org/releases/tag/v0.0.1
