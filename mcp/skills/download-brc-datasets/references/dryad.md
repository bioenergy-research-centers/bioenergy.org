# Dryad

Curated general-purpose data repository (datadryad.org). It also serves some non-`10.5061` DOIs (`10.7941/...`, `10.6078/...`), which doi.org redirects to datadryad.org. Metadata and file lists are public. **File downloads need a browser or an API bearer token**: scripted downloads without one returned 401/403.

## Recognize it
37 labeled records (JBEI 9, CABBI 9, GLBRC 19). Forms seen:
- `10.5061/dryad.z34tmpgwg`, `https://doi.org/10.5061/dryad.sbcc2frjq`
- `https://datadryad.org/dataset/doi:10.5061/dryad.z34tmpgwg`
- GLBRC: bare `dryad.qrfj6q5s5`, `doi.org/10.5061/dryad.rn8pk0pm8`, `10.5061/dryad.4b8gthtj1#usage` (strip the fragment)
- Non-`10.5061` DOIs: `10.7941/D1K62R`, `10.6078/D10Q6S`
- Private share link: `https://datadryad.org/stash/share/CMMTOMgC...`. It redirects to `/share/<token>`, then to `landing/show?id=doi%3A10.7941%2FD1432P`, which gives the real DOI.
- GLBRC `identifier: 10.1016/j.xplc.2025.101393` is the *paper* DOI; the dataset DOI (`10.5061/dryad.4mw6m90kp`) is in `bibliographicCitation`.

## Get metadata and file lists
- Dataset (URL-encode `doi:<DOI>`):
  ```
  curl -s https://datadryad.org/api/v2/datasets/doi%3A10.5061%2Fdryad.z34tmpgwg
  ```
  Take `_links["stash:version"].href` (e.g. `/api/v2/versions/459152`) for the latest version.
- Files: `curl -s https://datadryad.org/api/v2/versions/459152/files`, then `_embedded["stash:files"][]`: `path`, `size`, `digest` (`digestType: sha-256`), `_links["stash:download"]`. Paged: compare `count` with `total` and follow `_links.next` (e.g. `?page=2&per_page=2`).
- All versions: `.../datasets/<enc-doi>/versions`.
- Helper: `python3 scripts/list_files.py dryad.qrfj6q5s5` (lists only, and refuses `--download` for Dryad).

## Download
- `GET /api/v2/files/<id>/download` and `/api/v2/datasets/<enc-doi>/download` returned **401 "must have current bearer token"**. Dryad issues API tokens (OAuth2 client credentials) to registered accounts. (token flow unverified)
- The web landing page links `/downloads/file_stream/<id>`; that returned 403 to curl. A person can download in a browser.
- Practical route for an agent: list files and sizes with the API, then hand the user the landing URL `https://datadryad.org/dataset/doi:<DOI>`, or let them supply a token.
- Check that the downloaded files match the sha-256 `digest`.

## Optional tools
- None needed; curl and the REST API are enough.

## Gotchas
- Dead/placeholder DOIs in the feeds: `10.5061/dryad.bzkh189g` (JBEI) returns 404 at doi.org, DataCite and the Dryad API; `10.6078/D10Q6S` is a DataCite placeholder ("Dryad dataset awaiting publication", URL = datadryad.org home, API says it "cannot be viewed"). Fall back to the paper in `has_related_ids`.
- The API can be slow: a `versions/<id>/files` call once took 46 s. Use a timeout of 60 s or more.
- Datasets can bundle everything into one large zip (e.g. `Dryad.zip`, 293 MB in dryad.qrfj6q5s5). Check `size` first.
- Metadata via DataCite works too: `curl -s https://api.datacite.org/dois/10.5061/dryad.z34tmpgwg` (`relatedIdentifiers` gives the paper). Content negotiation works for any DOI: `curl -LH "Accept: application/vnd.citationstyles.csl+json" https://doi.org/<doi>`.

Checked: 2026-12-04
