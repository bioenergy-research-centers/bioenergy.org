# Other general-purpose repositories: Mendeley Data, OSF, Princeton Data Commons, Yoda

Four smaller general repositories, each holding a handful of BRC records. All are public with no login for published items. Each DOI resolves via doi.org, and all four DOI prefixes are DataCite DOIs, so this works for metadata:
```
curl -s https://api.datacite.org/dois/<doi>
curl -LH "Accept: application/vnd.citationstyles.csl+json" https://doi.org/<doi>   # works for any DOI
```
Always look at `identifier` / `dataset_url` first; GLBRC records have `dataset_url: null` and keep the landing URL in `bibliographicCitation`.

---

## Mendeley Data (5 records: JBEI 2, CABBI 3)

### Recognize it
- DOI `10.17632/<id>.<version>`, e.g. `https://doi.org/10.17632/rzpn9bck6w.1` (JBEI), `10.17632/tr37gtnjmy.1`, `10.17632/9rrfxshnm6.2` (CABBI).
- The DOI redirects to `https://data.mendeley.com/datasets/<id>/<version>`. It may not resolve if that version was never published; query the API by `<id>` instead.

### Metadata and files (public API, no token)
```
curl -s https://data.mendeley.com/public-api/datasets/tr37gtnjmy
curl -s 'https://data.mendeley.com/public-api/datasets/tr37gtnjmy/files?folder_id=root&version=1'
```
- The dataset JSON has `name`, `description`, `version`, `files`, `articles`, `data_licence`.
- Each file entry has `filename` and `content_details` with `size`, `sha256_hash` and `download_url`.
- Folders: `.../public-api/datasets/<id>/folders/<version>`. It returned `[]` for a flat dataset; list subfolders by passing their id as `folder_id`. (subfolder listing unverified)

### Download
- `curl -L -o <filename> <download_url>`. Download URLs look like `https://data.mendeley.com/public-files/datasets/<id>/files/<file-uuid>/file_downloaded` and redirect to S3; Range works. Check the result against `sha256_hash`.

### Gotchas
- Use the version from the DOI suffix (`.2` → `version=2`); the files of other versions can differ. Check `versions[].available` in the dataset JSON first. If the cited version is unavailable (`26vywtfkrz` v1: `available: false`, its DOI 404s, `files?version=1` returns `{"error":404}`), use the latest available version and tell the user.
- `https://data.mendeley.com/api/datasets/...` is a different, search-style endpoint that returned unrelated records. Use `/public-api/`.

---

## Open Science Framework (OSF) (3 records: JBEI 2, GLBRC 1)

### Recognize it
- URLs `https://osf.io/jc7f2/`, `https://osf.io/tnqwx/` (JBEI), and DOI `10.17605/OSF.IO/5VW9C` (GLBRC). The DOI redirects to `https://osf.io/5vw9c/`.
- The 5-character GUID (lowercase) is the node id.

### Metadata and files (API v2, no token for public nodes)
```
curl -s https://api.osf.io/v2/nodes/5vw9c/                     # title, public flag
curl -s https://api.osf.io/v2/nodes/5vw9c/files/               # storage providers (osfstorage, ...)
curl -s https://api.osf.io/v2/nodes/5vw9c/files/osfstorage/    # top level of the storage
```
- Entries have `attributes.kind` (`file`/`folder`), `name`, `size` and `extra.hashes` (`md5`, `sha256`), plus `links.download`.
- Folders: follow `relationships.files.links.related.href` (e.g. `.../files/osfstorage/63513ed993d3520c4891c7da/`) and recurse.
- Paging: follow `links.next` until it is null.
- Sub-projects: `https://api.osf.io/v2/nodes/<id>/children/`.

### Download
- Per file: `curl -L -o <name> https://osf.io/download/<file-id>/`. It redirects to `files.osf.io/v1/resources/...`; Range works.
- Whole storage as one zip: `curl -L -o node.zip 'https://files.osf.io/v1/resources/5vw9c/providers/osfstorage/?zip='`. This streams everything (no size given up front), so check the sizes in the listing first.

### Gotchas
- The API can be slow (one 30 s timeout seen); retry with a longer timeout.
- Unknown ids return `{"errors": [{"detail": "Not found."}]}` instead of `data`.

---

## Princeton Data Commons (1 record: GLBRC)

### Recognize it
- DOI `10.34770/dkc7-ws77` → `https://datacommons.princeton.edu/discovery/doi/10.34770/dkc7-ws77`.

### Metadata and files
- The landing page shows a bot challenge to scripts. The catalog JSON did not:
  ```
  curl -s https://datacommons.princeton.edu/discovery/catalog/doi-10-34770-dkc7-ws77.json
  ```
  It has `files[]` (`full_path`, `size`, `download_url`), `total_file_size`, and `globus_url`. Form the path from the DOI: replace `.` and `/` with `-`, prefix `doi-`.

### Download
- Per file, plain HTTPS from the Globus endpoint: `download_url` like `https://g-ef94ef.f0ad1.36fe.data.globus.org/10.34770/dkc7-ws77/412/BiomassData/...` (Range works).
- Bulk: open `globus_url` in the Globus web app or the CLI (`globus-cli`, pip; not run here). Recommended because this dataset is **29.6 GB** (54 entries).

### Gotchas
- `files[]` includes folders (`size: 0`) and macOS `._*` resource-fork junk. Skip both.

---

## Yoda (Utrecht University) (1 record: GLBRC)

### Recognize it
- DOI `10.24416/UU01-M0MZPN`, `dataset_url: null`; landing `https://public.yoda.uu.nl/science/UU01/M0MZPN.html` (in `bibliographicCitation`).

### Metadata and files
- DataCite gives metadata and license (CC BY 4.0 here). The landing page is static HTML. Its "data" link points to `https://science.public.data.uu.nl/vault-published-papers/<package>/`, which showed a bot-check page ("Making sure you're not a bot") to curl. **(file listing and download unverified)**
- Practical route: give the user the landing page, and download in a browser.

Checked: 2026-12-04
