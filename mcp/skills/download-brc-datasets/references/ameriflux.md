# AmeriFlux

Eddy-covariance flux tower data (CO2, H2O, energy fluxes, meteorology) per site, published as BASE and FLUXNET products with DOIs. Site metadata is public; downloading data needs a free AmeriFlux account and acceptance of the data-use policy (CC-BY-4.0 for current products).

## Recognize it
- `identifier` is a site ID `CC-Xxx` (e.g. `US-IAC`, `US-UiA`); `dataset_url` is a DOI `https://doi.org/10.17190/AMF/<OSTI id>` (e.g. `https://doi.org/10.17190/AMF/2586672`).
- The DOI redirects via OSTI to `https://ameriflux.lbl.gov/doi/AmeriFlux/US-IAC`. Site page: `https://ameriflux.lbl.gov/sites/siteinfo/<SITE_ID>`.
- bioenergy.org: 10 CABBI records (US-IAB/IAC/IAM, US-UiA…UiG), all labelled `AmeriFlux`.

## Get metadata and file lists
- All site metadata (lat/long, IGBP, climate, start/end years), public JSON, ~860 sites; filter client-side:
  ```
  curl -s https://amfcdn.lbl.gov/api/v1/site_display/AmeriFlux \
   | python3 -c "import json,sys;print([s for s in json.load(sys.stdin) if s['SITE_ID']=='US-IAC'])"
  ```
- Which years are published per product (`BASE-BADM` or `FLUXNET`; license segment `CCBY4.0`):
  ```
  curl -s https://amfcdn.lbl.gov/api/v1/data_availability/AmeriFlux/BASE-BADM/CCBY4.0 \
   | python3 -c "import json,sys;print([s for s in json.load(sys.stdin) if s['SITE_ID']=='US-IAC'])"
  ```
  An unknown product returns every site with `publish_years: []`, so empty does not always mean "no data".
- DOI metadata (title, publisher): `curl -s https://api.datacite.org/dois/10.17190/AMF/2586672`.

## Download
- Browser: log in at ameriflux.lbl.gov, then use the site page or `https://ameriflux.lbl.gov/data/download-data/` (the page loads; the download flow behind the login was not run). Choose a product (BASE-BADM or FLUXNET) and accept the data policy.
- Programmatic: the AmeriFlux download endpoint `POST https://amfcdn.lbl.gov/api/v1/data_download` exists (an empty body returns 400) but needs a registered user ID and email in the request (unverified, not run here). Use `amerifluxr` or the web UI.

## Optional tools
- `amerifluxr` (R, CRAN `install.packages("amerifluxr")`) provides site info, availability, and authenticated BASE downloads. (not run here; not installed)

## Gotchas
- The `identifier` is the site ID, not the DOI. A site DOI covers that site's BASE product across versions, and new versions are released periodically, so record the version/date you download.
- FLUXNET product years can lag BASE years. On the check date 272 sites differed, e.g. US-UMB had BASE through 2026 but FLUXNET only through 2021. The CABBI sites matched.
- `amfcdn.lbl.gov/api/v1/site_info/<SITE>` returns "Not Found", so use `site_display` and filter it.
- Downloads are tied to a personal account. An agent cannot fetch data without the user's AmeriFlux username and email; ask the user, or give them the site link.

Checked: 2026-12-04
