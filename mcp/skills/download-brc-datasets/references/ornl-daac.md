# ORNL DAAC

NASA's Oak Ridge National Laboratory Distributed Active Archive Center: biogeochemical and ecological datasets (remote sensing, field campaigns, PhenoCam). Metadata search through NASA CMR is public; data files under `/protected/` need a free NASA Earthdata Login.

## Recognize it
- `identifier` is a DOI `10.3334/ORNLDAAC/<NNNN>` (e.g. `10.3334/ORNLDAAC/2136`); `dataset_url` is `https://doi.org/10.3334/ORNLDAAC/<NNNN>`.
- The DOI resolves to `https://www.earthdata.nasa.gov/data/catalog/ornl-cloud-...`. That page returned 403 to curl, so use CMR instead.
- bioenergy.org: 4 CABBI records (1689, 1786, 2136, 2389).

## Get metadata and file lists
1. DOI to collection (public, no auth):
   ```
   curl -s "https://cmr.earthdata.nasa.gov/search/collections.json?doi=10.3334/ORNLDAAC/2136"
   ```
   `feed.entry[0]` gives `id` (concept id, e.g. `C2636355304-ORNL_CLOUD`), `short_name` (`Crops_SIF_VegIndices_IL_NE_2136`), and `links` (user guide PDF, bundle zip, Earthdata Search link).
2. Files (granules) in the collection; check the `CMR-Hits` header first, since some collections have 600k+ granules:
   ```
   curl -s -D - "https://cmr.earthdata.nasa.gov/search/granules.json?collection_concept_id=C2636355304-ORNL_CLOUD&page_size=50"
   ```
   Each entry has `title`, `granule_size` (MB), and `links` whose `rel` ends in `data#` (download URLs). Page with `page_num` or the `CMR-Search-After` header.
- Docs and checksums under `https://data.ornldaac.earthdata.nasa.gov/public/...` (user guide PDF, `.sha256`) download anonymously.

## Download
- Files are at `https://data.ornldaac.earthdata.nasa.gov/protected/...`. Without auth a GET redirects to `urs.earthdata.nasa.gov` (401). Use an Earthdata Login account (free) via `~/.netrc`:
  `machine urs.earthdata.nasa.gov login <user> password <pass>`, then `curl -L -n -c cookies -b cookies -O <url>` (standard Earthdata pattern; not run here, because it needs an account).
- Some collections offer `.../protected/bundle/<ShortName>.zip` (whole dataset in one file) in the collection `links`. 2136 has one; 1689 does not.
- For in-region AWS (us-west-2) S3 access, temporary credentials come from `https://data.ornldaac.earthdata.nasa.gov/s3credentials` (needs login; not run here).
- GUI: `https://search.earthdata.nasa.gov/search/granules?p=<concept id>`.

## Optional tools
- `earthaccess` (Python, `pip install earthaccess`): `earthaccess.login()`, `earthaccess.search_data(doi="10.3334/ORNLDAAC/2136")`, `earthaccess.download(...)`. Handles auth and cloud access. (not run here)
- `python-cmr` (pip) wraps the CMR search API. (not run here; plain curl is enough)

## Gotchas
- CMR results for this DOI showed `data_center: ORNL_CLOUD`. Concept ids end in `-ORNL_CLOUD`.
- PhenoCam v2.0 (`10.3334/ORNLDAAC/1689`) has **0 granules in CMR**, and its collection links point only to Earthdata Search and a user guide. Use its user-guide PDF and Earthdata Search page. PhenoCam v3.0 (`2389`, about 14k granules in CMR) is a separate bioenergy.org record.
- SLOPE GPP (`1786`) has about 612k granules. Filter with `temporal=` / `bounding_box=` before listing, and never download everything blindly.
- Never send Earthdata credentials anywhere except `urs.earthdata.nasa.gov`.

Checked: 2026-12-04
