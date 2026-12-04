# Illinois Data Bank

University of Illinois Urbana-Champaign's data repository, and the home of most CABBI data (255 records, the largest single source in bioenergy.org). Public datasets need no login. The site itself may refuse automated clients (see Gotchas).

## Recognize it
- All 255 CABBI records follow one pattern:
  - `identifier`: `10.13012/B2IDB-4585804_V1` (DataCite DOI; `_V<n>` = version)
  - `dataset_url`: `https://doi.org/10.13012/B2IDB-4585804_V1`
- The DOI redirects to `https://databank.illinois.edu/datasets/IDB-4585804`. The dataset key is `IDB-<digits>`, taken from the DOI without `B2` and `_V<n>`.

## Get metadata and file lists
- Metadata (verified, always works): DataCite
  ```
  curl -s https://api.datacite.org/dois/10.13012/B2IDB-4585804_V1
  ```
  This gives title, creators and description, and sometimes `relatedIdentifiers` (paper DOI, code links, which may be GitHub or a DOE CODE `10.11578/dc.*` DOI; see `references/osti.md`). It can be empty: then the paper is only in the bioenergy.org record's `relatedItem`. It does NOT list files.
  CSL-JSON also works: `curl -LH "Accept: application/vnd.citationstyles.csl+json" https://doi.org/10.13012/B2IDB-4585804_V1`
- File list: `https://databank.illinois.edu/datasets/IDB-4585804.json` **(unverified: HTTP 403 from our test host)**. Per the app's source (github.com/medusa-project/databank, `app/views/datasets/show.json.jbuilder`, `Datafile#as_json`), released datasets return `datafiles[]` with `web_id`, `binary_name` and `binary_size`.
- Helper: `python3 scripts/list_files.py 10.13012/B2IDB-4585804_V1` tries the `.json` endpoint. On a 403 it prints an error with the landing URL.

## Download
- Per file: `https://databank.illinois.edu/datafiles/<web_id>/download` (route from the source code, `config/routes/datafile.rb`). **(unverified live)**
- If scripted access is blocked, give the user the landing page `https://databank.illinois.edu/datasets/IDB-<n>` to download in a browser.

## Optional tools
- None. Data Bank datasets often point to GitHub code (BioSTEAM/Bioindustrial-Park) through DataCite `relatedIdentifiers`. Those repos can be cloned normally.

## Gotchas
- On 2026-12-04 every request from our host (curl, Python urllib, a web-fetch service) returned **HTTP 403 from `awselb/2.0`**, including the homepage and robots.txt. That points to a host- or network-level block, not a wrong path. Do not retry in a loop, and do not try to disguise the client. Use DataCite for metadata and send the user to the landing page.
- All 255 feed DOIs end in `_V<n>` (version suffix); keep it as given.
- Some CABBI records labeled "GitHub" carry OSTI `10.11578/dc.*` DOIs instead of Data Bank DOIs (see `references/osti.md`).

Checked: 2026-12-04
