# Figshare (incl. Iowa State University FigShare and other Figshare portals)

Figshare hosts "articles" (one item, many files), grouped into "collections" and "projects". Institutional and publisher portals (iastate.figshare.com, springernature/acs/gsajournals.figshare.com, researchdata.up.ac.za, agdatacommons.nal.usda.gov) all run on the same platform and share one public API, `https://api.figshare.com/v2`. No login is needed for published items.

## Recognize it
41 labeled FigShare + 7 Iowa State FigShare records (JBEI 14, CABBI 17, GLBRC 17). Patterns seen:
- `10.6084/m9.figshare.22138004` (optionally `.v1`): the article id is the number.
- `10.6084/m9.figshare.c.7691546.v1`: `c.` means a **collection**, not an article.
- Portal DOIs: `10.25380/iastate.30104761`, `10.25403/UPresearchdata.24004071`, `10.25386/genetics.6731201`, `10.15482/USDA.ADC/1521092` (Ag Data Commons, whose number is NOT the article id: the real id is 24665985).
- URLs: `figshare.com/articles/dataset/<slug>/13171766/1` (id/version), `figshare.com/projects/<slug>/126046`, `acs.figshare.com/articles/dataset/<slug>/32599029`.
- GLBRC identifiers without host: `Yeast_Macroecology_2023/25145819` (slug/id), `figshare.com/projects/...`, and `s/66d97c17e16c241f41e6` (private link).
- GLBRC records have `dataset_url: null`; the landing URL is often in `bibliographicCitation`.

## Get metadata and file lists
- Article: `curl -s https://api.figshare.com/v2/articles/30104761` (`files[]` has `name`, `size`, `computed_md5`, `download_url`).
- All files (the `/files` endpoint defaults to 10 per page):
  `curl -s 'https://api.figshare.com/v2/articles/30233887/files?page_size=1000'` (54 files)
- DOI to article id (works for any portal DOI; compare the returned `doi`):
  ```
  curl -s -X POST -H 'Content-Type: application/json' \
    -d '{"doi":"10.15482/USDA.ADC/1521092"}' https://api.figshare.com/v2/articles/search
  ```
- Project: `curl -s 'https://api.figshare.com/v2/projects/126046/articles?page_size=1000'`
- Collection: `curl -s https://api.figshare.com/v2/collections/7691546` and `.../collections/7691546/articles?page_size=1000`
- Helper: `python3 scripts/list_files.py <doi-or-url>` handles articles, portal DOIs, projects and collections.

## Download
- `curl -L -o <name> https://ndownloader.figshare.com/files/<file_id>`: redirects to a short-lived signed S3 URL. Check with `computed_md5`.
- No bulk API. For big items, loop over `download_url`s. Watch `size` (one sugarcane article, 22138004, has a 999 MB file).

## Optional tools
- None needed. (`rfigshare` for R and assorted pip clients exist; not run here.)

## Gotchas
- **Do not send `Range` headers or a browser User-Agent to ndownloader**: both returned 403 in testing (AWS WAF). Plain `curl -L` and Python urllib worked.
- `figshare.com/s/<hash>` private links (2 GLBRC records) return an empty 202 page to scripts, and the API has no public endpoint for them. Open them in a browser, or find the published DOI in the linked paper (`relatedItem`).
- Versions: `/articles/<id>` returns the **latest** version even when the DOI says `.v1` or the URL ends in `/1`; the helper script does the same. For a specific version use `/articles/<id>/versions/<n>` (e.g. `/v2/articles/13171766/versions/1`).
- Do not query `/articles/<n>` with a collection or project number: the same integer can be an unrelated article (7691546 is both).
- Labels mislead: "FigShare" covers DOIs of five different portals, and CABBI labels one `10.25380/iastate...` record "FigShare" instead of "Iowa State University FigShare".
- Figshare DOIs are DataCite DOIs: `curl -s https://api.datacite.org/dois/10.25380/iastate.30104761.v1`. Content negotiation works for any DOI: `curl -LH "Accept: application/vnd.citationstyles.csl+json" https://doi.org/<doi>`.

Checked: 2026-12-04
