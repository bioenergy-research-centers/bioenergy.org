# PISCES (Process Integration & Synthesis using Chemical Engineering Standards)

Public database of chemical/bioprocess flowsheets (units, streams, techno-economic and LCA results) in the PISCES Standard Flowsheet Format (SFF), a JSON schema. Browsing and reading public flowsheets needs no login.

## Recognize it
- No bioenergy.org record currently carries `repository: PISCES` (0 in all four feeds as of the check date).
- Expect URLs like `https://projectpisces.org/flowsheets/<number>` (e.g. `/flowsheets/254`).

## Get metadata and the SFF file
- The flowsheet page HTML contains the internal SFF id (`/api/sffs/<id>`):
  ```
  curl -s https://projectpisces.org/flowsheets/254 | grep -o '/api/sffs/[a-z0-9]*' | sort -u
  curl -s https://projectpisces.org/api/sffs/cmo3bav7x0006s60e8m3fwlha     # ~340 KB JSON
  ```
  The response has summary fields (`displayName`, `feedstock`, `product`, `sourceDoiString`, TEA/LCA numbers such as `npvUsd`, `lcaGwpKgCo2eqPerKgProduct`) and the flowsheet itself in `sffData`.
- SFF schema: `https://github.com/sustainability-software-lab/pisces-standard-flowsheet-format` (`pisces_sff/schema/sff_schema.json`).

## Download
- Save the `/api/sffs/<id>` JSON (or just its `sffData`). Files are small (hundreds of KB). No bulk endpoint was found; `/api/flowsheets` and `/api/flowsheets/<n>` return 404.

## Optional tools
- None needed. (The SFF JSON includes a `biosteamSidecar` field, which suggests BioSTEAM interop; not explored.)

## Gotchas
- The `/api/sffs/` path is an internal web-app API found in the page source, not a documented public API, and may change.

Checked: 2026-12-04
