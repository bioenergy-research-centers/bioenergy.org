# GLBRC Land Atlas and GLBRC Sustainability Data Catalog

Two GLBRC-run portals. The **Land Atlas** (atlas.glbrc.org) is a Leaflet web map of geospatial rasters, and many layers have public GeoTIFF tarballs. The **Sustainability Data Catalog** (data.sustainability.glbrc.org) holds field data tables (KBS/BCSE experiments). Its metadata is public, but downloading data requires signing in to request it. Neither portal has a public search API (the catalog is not CKAN; `/api/3/action/package_search` returns 404).

## Recognize it
- `repository: "GLBRC Land Atlas"`: the `identifier` is an **OSTI id** (e.g. `3003584`), and `dataset_url` is null. The OSTI record (DOI `10.82250/3003584`) only says "available at https://atlas.glbrc.org/".
- `repository: "GLBRC Sustainability"`: `identifier` is `<dataset code>-<table no>.<version>`, e.g. `GLBRC147-001.8` = dataset GLBRC147, data table GLBRC147-001, metadata version 8. `dataset_url` is null. The catalog page for that dataset is `https://data.sustainability.glbrc.org/datasets/223`, which is given in `bibliographicCitation` if that field is present.
- bioenergy.org: 1 record each, both GLBRC.

## Get metadata and file lists
**Land Atlas**
- OSTI metadata: `curl -s -m 120 https://www.osti.gov/api/v1/records/3003584` (can be slow or hang; it worked on one of two tries).
- The layer catalog is in the page JS. Download paths are listed as `download: "files/public/..."` in `https://atlas.glbrc.org/js/script.js`:
  ```
  curl -s https://atlas.glbrc.org/js/script.js | grep -oE 'files/(public|private)/[^"]+'
  ```
  Layer descriptions (with paper links) are in the `https://atlas.glbrc.org/` HTML modals. Cropland abandonment 1986–2018 (paper doi 10.1088/1748-9326/ad2d12) is the "Years of abandonment" layer, `files/public/abanMaps_5yr_v4__abanDef2_noRec_noUr.tar.gz`.

**Sustainability catalog** (a Rails app; append `.json` / `.eml`)
- Dataset JSON: `curl -s https://data.sustainability.glbrc.org/datasets/223.json`
- Dataset EML 2.2 (attributes, methods, units): `curl -s https://data.sustainability.glbrc.org/datasets/223.eml`
- All data tables (about 200), to map `GLBRC147-001` to a table id and its date range:
  ```
  curl -s https://data.sustainability.glbrc.org/datatables.json \
   | python3 -c "import json,sys;[print(t['id'],t['name'],t['title']) for t in json.load(sys.stdin) if t['name']=='GLBRC147-001']"
  ```
  This gives table `743` ("Albedo tower data"). Its HTML page is `/datatables/743`.
- To go from an identifier to a dataset, strip `-NNN.V` to get the dataset code (`GLBRC147`), then find the table in `datatables.json`; its `dataset_id` is the `/datasets/<id>` number.

## Download
- Atlas public tarballs (GeoTIFF) download anonymously: `https://atlas.glbrc.org/files/public/<name>.tar.gz`. Check the size first with `curl -sI` (the abandonment layer is about 198 MB). `files/private/...` redirects to `data.glbrc.org`, which requires a GLBRC (ADFS) login.
- Catalog tables: `/datatables/743.csv` returns 403 anonymously, and the page says "Sign in to request the data" (KBS LTER sign-in). The user must sign in and request access. Alternatively, check `relatedItem` for the paper's supplementary data or ask the contact in `creator`.

## Optional tools
- None needed. A GeoTIFF reader (`gdalinfo`, `rasterio`) helps after download.

## Gotchas
- `/datasets.json` and `/datatables/<id>.json` return 406. Only `/datasets/<id>.json`, `/datasets/<id>.eml`, and `/datatables.json` work.
- `https://data.sustainability.glbrc.org/api` serves a stock Phoenix-framework landing page (titled "ApiMetadata", with Register and Log in links). No endpoints were found or probed there.
- Catalog titles can differ from bioenergy.org titles: dataset 223 is "Albedo as a factor in radiative forcing", but the feed title is "Measuring surface albedo for various crops". Match on the identifier code (`GLBRC147`), not the title.
- Atlas tile layers come from Google Cloud Storage buckets (map tiles only, not analysis-ready data). Use the tarballs.
- Atlas data is copyrighted, and its use terms are in the "About" modal. Some layers are limited to GLBRC-authorized users.

Checked: 2026-12-04
