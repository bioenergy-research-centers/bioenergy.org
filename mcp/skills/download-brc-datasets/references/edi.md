# EDI Data Portal (Environmental Data Initiative)

Ecological data packages (EML metadata plus data tables) from LTER sites such as Kellogg Biological Station, served by the PASTA+ repository. **As of this check, every anonymous PASTA+ API call returned 403** ("Public Access is not authorized") and the portal showed a login/Cloudflare Turnstile gate. Metadata is reachable through the DataONE mirror.

## Recognize it
- `identifier` is a package id `scope.identifier.revision`, e.g. `knb-lter-kbs.238.1` (scope `knb-lter-kbs`, id `238`, revision `1`).
- Package DOIs look like `10.6073/pasta/<32-hex>`, e.g. `https://doi.org/10.6073/pasta/7fbb392c4ad1358f361bbc18e036c14b`, and resolve to `https://portal.edirepository.org/nis/mapbrowse?packageid=knb-lter-kbs.238.1`.
- bioenergy.org: 1 GLBRC record (`knb-lter-kbs.238.1`), with `dataset_url: null`.

## Get metadata and file lists
Map the package id to a PASTA path: `knb-lter-kbs.238.1` becomes `knb-lter-kbs/238/1`.
- Via DataONE (public, verified). Find the package and its data entities:
  ```
  curl -s -m 60 "https://cn.dataone.org/cn/v2/query/solr/?q=id:%22https://pasta.lternet.edu/package/metadata/eml/knb-lter-kbs/238/1%22&fl=id,title,documents,resourceMap&wt=json"
  ```
  `documents` lists the data entity PIDs (`.../package/data/eml/knb-lter-kbs/238/1/<entity hash>`).
- Full EML metadata (URL-encode the PID):
  ```
  curl -s "https://cn.dataone.org/cn/v2/object/https%3A%2F%2Fpasta.lternet.edu%2Fpackage%2Fmetadata%2Feml%2Fknb-lter-kbs%2F238%2F1"
  ```
- File name and size for one entity: `curl -s "https://cn.dataone.org/cn/v2/meta/<urlencoded data PID>"` gives `<fileName>`, `<size>`, `<formatId>`, and checksum. For example, `full dataset 2021.csv` is 44 KB, and `sequencing_data_long.csv` is 109 MB.
- DOI metadata: `curl -s https://api.datacite.org/dois/10.6073/pasta/7fbb392c4ad1358f361bbc18e036c14b`.
- PASTA+ native endpoints (documented, but **all 403 here**): `https://pasta.lternet.edu/package/eml/<scope>/<id>` (revisions), `.../package/name/eml/<scope>/<id>/<rev>` (entity names), `.../package/metadata/eml/...`, `.../package/search/eml?q=...`.

## Download
- Data entity bytes were **not retrievable anonymously** here. PASTA `.../package/data/eml/...` returned 403, the DataONE CN `object` returned 404 for data PIDs, and the LTER member node `gmn.lternet.edu` returned 403.
- The data PIDs in `documents` are themselves the PASTA download URLs (`https://pasta.lternet.edu/package/data/eml/<scope>/<id>/<rev>/<entity hash>`). Try one once with `curl -s -o /dev/null -w '%{http_code}' <url>`. On the check date it returned 403.
- If it fails, tell the user to download from the portal page (`portal.edirepository.org/nis/mapbrowse?packageid=<id>`), logging in if prompted.

## Optional tools
- `EDIutils` (R, CRAN): `read_data_package()`, `read_data_entity_names()`, `read_data_entity()`. It wraps the same PASTA+ API, so expect the same 403 without credentials. (not run here; not installed)

## Gotchas
- On the check date the anonymous "Public Access" user was denied even `listDataPackageRevisions` on `edi/1`. Re-test before assuming any PASTA call works.
- Large entities exist (100 MB+), so check `<size>` via DataONE `meta` first.
- If `identifier` lacks the revision, ask DataONE for the series (`q=title:"..."`) or check the DOI landing page. Revisions are immutable and newer ones may exist.
- The DataONE Solr query can be slow (more than 30 s), so allow a 60 s timeout.

Checked: 2026-12-04
