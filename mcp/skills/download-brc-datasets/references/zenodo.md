# Zenodo

General-purpose CERN repository; every record has a DOI `10.5281/zenodo.<recid>`. Public records need no login for metadata or downloads. Records can also be restricted or embargoed (not encountered here).

## Recognize it
- `identifier` forms seen (55 labeled records: JBEI 10, CABBI 22, GLBRC 23):
  - `https://doi.org/10.5281/zenodo.7757660` (JBEI), `10.5281/zenodo.16809300` (CABBI)
  - bare `zenodo.12701832` (GLBRC, 15 records): prepend `10.5281/`
- URLs also seen (CBI, unlabeled): `https://zenodo.org/records/18364528`, `https://zenodo.org/doi/10.5281/zenodo.16790933`
- Record id = the number after `zenodo.` or after `/records/`.

## Get metadata and file lists
- One call returns metadata and the file list (key, size, md5 checksum, download link):
  ```
  curl -sL https://zenodo.org/api/records/7757660
  ```
  Files are under `.files[]` (`key`, `size`, `checksum` like `md5:9111e1...`, `links.self`).
- Paged file listing: `curl -sL https://zenodo.org/api/records/<id>/files` (`.entries[]`, `links.content`).
- Find a record by DOI: `curl -s 'https://zenodo.org/api/records?q=doi:"10.5281/zenodo.7536211"'`
- Helper: `python3 scripts/list_files.py 10.5281/zenodo.7757660` prints `{name,size,url,checksum}` JSON.

## Download
- Per file: `curl -L -o <name> https://zenodo.org/api/records/<id>/files/<key>/content` (Range requests work).
- Verify with the md5 from `checksum`.
- No bulk/FTP path. The `files-archive` zip endpoint returned 403/404 in testing; fetch files one by one.

## Optional tools
- `zenodo_get` (pip: `zenodo-get`, v3.2.0 on PyPI): downloads every file of a record by id/DOI. (not run here)

## Gotchas
- **Concept vs version ids**: a concept DOI (e.g. `10.5281/zenodo.18866205`) redirects to the latest version (`/api/records/20310452`). Always pass `-L`; the files you get belong to the latest version, which may differ from the cited one. The response's `id`/`doi` is the version you actually got; `conceptdoi` is the umbrella.
- Some BRC "datasets" on Zenodo are GitHub release snapshots (`resource_type: software`, a single `<org>/<repo>-<tag>.zip`, e.g. 7757660, 18866205). The file key contains `/`; flatten or create the directory before saving.
- The API is slow at times (10 s seen) and rate limited (`x-ratelimit-limit: 133`, `retry-after` header). Back off on HTTP 429.
- The `repository` label is a hint only; trust the DOI/URL. A CABBI record labeled GitHub also carries a Zenodo DOI.
- Generic DOI metadata: `curl -s https://api.datacite.org/dois/<doi>` (DataCite DOIs only, which includes Zenodo) or, for any DOI, `curl -LH "Accept: application/vnd.citationstyles.csl+json" https://doi.org/<doi>`.

Checked: 2026-12-04
