# Illinois Data Bank

University of Illinois Urbana-Champaign's data repository, and the home of most CABBI data (255 records, the largest single source in bioenergy.org).

**Illinois Data Bank blocks all automated requests, including those from agents and MCP clients.** Datasets are public and need no login, but only a person using a browser can retrieve the files. Do not send any request to `databank.illinois.edu`: no download, file listing, landing page fetch or retry. Do not try to disguise the client or route around the block.

## Recognize it
- `repository`: `Illinois Data Bank`
- `identifier`: `10.13012/B2IDB-4585804_V1` (DataCite DOI; `_V<n>` = version, keep it as given)
- `dataset_url`: usually `https://doi.org/10.13012/B2IDB-4585804_V1`, sometimes a `databank.illinois.edu` URL
- Landing page: `https://databank.illinois.edu/datasets/IDB-4585804`. The key is `IDB-<digits>`, taken from the DOI without `B2` and `_V<n>`.

## What to do
1. **Give the user all the metadata we have.** Call `get_dataset` and report the title, creators, date, description, species, keywords, DOI, citation and related papers (`relatedItem`).
2. **Add DataCite metadata if it helps.** This does not touch the Data Bank:
   ```
   curl -s https://api.datacite.org/dois/10.13012/B2IDB-4585804_V1
   ```
   It gives the license (`rightsList`) and sometimes `relatedIdentifiers` (paper DOI, code links). It does NOT list files, so don't guess at file names, formats or sizes.
   CSL-JSON also works: `curl -LH "Accept: application/vnd.citationstyles.csl+json" https://doi.org/10.13012/B2IDB-4585804_V1`. Keep the `Accept` header; without it the DOI redirects to the Data Bank.
3. **Tell the user to retrieve the data themselves.** Say that Illinois Data Bank does not allow automated access, and give them the dataset's landing page and the site, https://databank.illinois.edu/, to open in a browser. For example:
   > This dataset is hosted by Illinois Data Bank, which blocks automated requests, so I can't download it or list its files. You can get it in your browser at https://databank.illinois.edu/datasets/IDB-4585804 (DOI: https://doi.org/10.13012/B2IDB-4585804_V1; site: https://databank.illinois.edu/).
4. **Offer to continue from there.** Once the user has downloaded the files, you can work with the local copies.

## Gotchas
- Code linked from DataCite `relatedIdentifiers` (GitHub, or a DOE CODE `10.11578/dc.*` DOI) is hosted elsewhere and can be fetched normally. See `references/github.md` and `references/osti.md`. It is not a substitute for the dataset.
- Some CABBI records labeled "GitHub" carry OSTI `10.11578/dc.*` DOIs instead of Data Bank DOIs (see `references/osti.md`).
- The block returns HTTP 403 for every path, including the homepage and robots.txt (seen 2026-12-04; not re-tested since). It does not mean the dataset is missing or private.

Checked: 2026-12-17
