# Metabolomics repositories (MetaboLights, Metabolomics Workbench)

MetaboLights (EMBL-EBI, `MTBLS` ids) and the Metabolomics Workbench (NIH, `PR`/`ST`/`AN` ids) hold metabolomics studies: ISA-Tab or mwTab metadata, processed results tables and raw or mzML files. Public studies need no login for metadata or download.

## Recognize it
- MetaboLights: `MTBLS<n>`, e.g. GLBRC `MTBLS12808` (`dataset_url: null`). Page: `https://www.ebi.ac.uk/metabolights/MTBLS12808`.
- Metabolomics Workbench: project `PR00xxxx`, study `ST00xxxx`, analysis `AN00xxxx`. DOIs are `10.21228/<code>`, e.g. CABBI `identifier: M8KV8T`, `dataset_url: https://dx.doi.org/10.21228/m8kv8t`.
- A DOI on 10.21228 resolves to a **project** (PR), not a study: `10.21228/M8KV8T` → `PR002654` → study `ST004211` ("Lost and Found: Rediscovering Microbiome-Associated Phenotypes…", *Zea mays*, analyses `AN007004`, `AN007005`).
- One record per repository: these are 1 MetaboLights record (GLBRC) and 1 Workbench record (CABBI) in the current feeds.

## Get metadata and file lists
MetaboLights (JSON, no key):
```
curl -s https://www.ebi.ac.uk/metabolights/ws/studies/public/study/MTBLS12808      # title, organism, status
curl -s "https://www.ebi.ac.uk/metabolights/ws/studies/MTBLS12808/files?include_raw_data=false"   # .study[].file / .type
```
Metabolomics Workbench REST (`https://www.metabolomicsworkbench.org/rest/<context>/<input>/<value>/<output>`):
```
# DOI -> project: follow the redirect
curl -s -o /dev/null -w "%{redirect_url}\n" https://doi.org/10.21228/M8KV8T
#   ...DRCCMetadata.php?Mode=Project&ProjectID=PR002654
# PR -> ST/AN: there is no `rest/project` context; use the full id map (~630 KB) and grep
curl -s https://www.metabolomicsworkbench.org/rest/study/study_id/ST/available | grep -o '"project_id":"PR002654"[^}]*'
curl -s https://www.metabolomicsworkbench.org/rest/study/study_id/ST004211/summary
curl -s https://www.metabolomicsworkbench.org/rest/study/study_id/ST004211/analysis   # AN ids, instrument, ion mode
curl -s https://www.metabolomicsworkbench.org/rest/study/study_id/ST004211/mwtab      # full mwTab JSON (~25 KB here)
curl -s "https://www.metabolomicsworkbench.org/rest/study/study_title/Lost%20and%20Found/summary"   # title search
```

## Download
- MetaboLights: public study folder over HTTPS or FTP, no login:
  `https://ftp.ebi.ac.uk/pub/databases/metabolights/studies/public/MTBLS12808/` (ISA-Tab `i_`, `s_`, `a_`, `m_*_maf.tsv` at top; raw/mzXML under `FILES/`). Same path on `ftp://ftp.ebi.ac.uk/`.
- Workbench: the study's download page lists each file with its size and MD5:
  `https://www.metabolomicsworkbench.org/data/DRCCStudySummary.php?Mode=SetupRawDataDownload&StudyID=ST004211`
  Files are served at `https://www.metabolomicsworkbench.org/studydownload/<file>`, e.g. `ST004211_AN007004_Results.txt` (200 KB results table). Raw zips can be large: for ST004211, `ST004211_RP_Exudate.zip` is 8.4 GB.
- Workbench processed data tables are also available through REST outputs `data` and `datatable` (not run here; they can be large).
- Bulk: Workbench has an anonymous FTP at `ftp://www.metabolomicsworkbench.org/` (root listing verified). The per-study location under `Studies/` was not confirmed for ST004211 `(unverified)`.

## Optional tools
- `mwtab` (pip; parses mwTab files and fetches them by id) `(not run here)`.
- `isatools` (pip) for reading MetaboLights ISA-Tab files `(not run here)`. Plain `csv` with a tab delimiter is enough for the `s_`/`a_`/`m_` tables.

## Gotchas
- Workbench REST quirks: `rest/study/study_id/<anything>/available` ignores the id and returns the full PR/ST/AN map. Unknown outputs return an HTML-ish error string ("This output item does not exist…"), not JSON. Searching by `study_title` can return a malformed `study_url`. Build the URL as `DRCCMetadata.php?StudyID=<ST>`.
- A Workbench project can contain several studies. List all ST ids for the PR before picking one.
- Workbench licences differ by study (ST004211 is CC BY-NC-ND). Check `license` in `/summary`.
- MetaboLights JSON includes an `obfuscationCode` field. It is not needed for public data; ignore it.
- Cross-repository companions: `MTBLS12808` has the same title as PRIDE `PXD066951` (GLBRC). For metabolomics on MassIVE/GNPS (`MSV…`), see `references/proteomics.md`.
- If `identifier` is only a DOI suffix (like `M8KV8T`), prefix `10.21228/` and resolve it.

Checked: 2026-12-04
