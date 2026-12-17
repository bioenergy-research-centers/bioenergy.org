# OSTI (OSTI.GOV, DOE Data Explorer, DOE CODE)

The DOE Office of Scientific and Technical Information **catalogs** DOE-funded output: journal articles, reports, datasets and software. It also mints DOIs for them (`10.11578/...`). For datasets and code, OSTI usually holds only a citation record; the files live at the originating site, which the record's `fulltext` link redirects to. No login needed.

## Recognize it
- Labeled "OSTI" (5 records, all odd): `2409191` (bare OSTI ID, GLBRC; DOI `10.11578/2409191`), `https://doi.org/10.25582/DATA.2020-09.2061884/1661467` (an EMSL dataset), `https://biositing.jbei.org/national` (a JBEI web tool), a dead `prod.sandia.gov` PDF, and the opaque `text:49d5c98a7ed0`.
- **All 619 CBI records are unlabeled (`repository: null`) and have `identifier: https://www.osti.gov/biblio/<id>`.** Look at `dataset_url` to split them:
  - 475 have `dataset_url` = the same `osti.gov/biblio` URL. These are *journal-article* entries (6 of 6 spot checks: `product_type: "Journal Article"`), with the paper DOI in `bibliographicCitation`. There is no separate dataset; read the paper's data-availability statement.
  - 144 have `dataset_url` pointing to the real host. The OSTI entry is a `Dataset` record (e.g. 3029056, DOI `10.25983/CBI/3029056`). Most point to ORNL LabKey (`labkey.ornl.gov/labkey/CBI/.../PUBLIC_DATA/.../project-begin.view?`); others to `fair.ornl.gov`, MassIVE (`doi.org/doi:10.25345/...`; the stray `doi:` still resolves), NCBI SRA/BioProject, PRIDE/ProteomeXchange, Zenodo, Figshare, Mendeley Data, Addgene, Code Ocean, and journal supplementary files. **Follow `dataset_url` and use that host's guide.**
- `10.11578/dc.<date>.<n>` (44 CABBI records labeled "GitHub"): DOE CODE software records, which redirect to `osti.gov/doecode/biblio/<n>`.

## Get metadata and file lists
- By OSTI ID:
  ```
  curl -s -H 'Accept: application/json' https://www.osti.gov/api/v1/records/2409191
  ```
  Returns a one-element list: `product_type`, `doi`, `title`, `authors`, `links[]` (`citation`, `fulltext`, `citation_doe_dataexplorer` / `citation_doe_code`).
- By DOI: `curl -s -H 'Accept: application/json' 'https://www.osti.gov/api/v1/records?doi=10.11578/dc.20251107.6'` (header `x-total-count`).
- By title: `.../records?title=NMR%20Database%20of%20Lignin&rows=5`, then filter `product_type` client-side (the `product_type=Dataset` query parameter returned nothing in testing).
- OSTI DOIs are DataCite DOIs: `curl -s https://api.datacite.org/dois/10.11578/2409191`. Content negotiation works for any DOI: `curl -LH "Accept: application/vnd.citationstyles.csl+json" https://doi.org/<doi>`.

## Download
- Follow the `fulltext` link `https://www.osti.gov/servlets/purl/<osti_id>`. It redirects to wherever the content lives:
  - `purl/2409191` → `https://www.glbrc.org/databases_and_software/nmrdatabase/`
  - `purl/1661467` → `https://release.my.emsl.pnnl.gov/released_data/2061884` (EMSL)
  - `purl/code-169860` → `https://github.com/BioSTEAMDevelopmentGroup/BLocS`
  Then use the guide for that host. For a journal-article record, `fulltext` is the paper itself (a PDF, HTTP 200) or 404 (`purl/1328560`), never data. Don't hand the paper over as the dataset.
- No bulk download from OSTI itself.
- A `dataset_url` that is a single file, such as a journal supplement (`static-content.springer.com/esm/…/MediaObjects/…xlsx`), is the data. Check its size with `curl -sI`, then fetch it with `curl -L -O`.

## ORNL LabKey (CBI)
72 CBI records have `dataset_url` on `labkey.ornl.gov/labkey/CBI/<group>/<public folder>/<dataset>/project-begin.view` (folder spelling varies: `PUBLIC_DATA`, `Public_Data`, `public_data`, `Public%20Data`). The page itself shows a Sign In link, but public folders list and download anonymously through LabKey's WebDAV JSON (checked on 5 random records, 2026-12-04):
```
# take the path between /labkey/ and /project-begin.view
curl -s "https://labkey.ornl.gov/labkey/_webdav/CBI/Tsai/public_data/Plant_sulfate_transporter_protein_sequences_for_phylogenetic_analysis/@files/?method=JSON"
```
- `.files[]` has `text` (name), `size`, `collection` (true for a subfolder), and `href`. Recurse into collections by adding the subfolder name before `/?method=JSON`.
- Download: `curl -L -o <name> "https://labkey.ornl.gov<href>"` (range requests work). No checksums are published.


## Optional tools
- None needed for a single record; the JSON API above is enough.
- **`brcschema` CLI** from the BRC schema project (https://github.com/bioenergy-research-centers/brc-schema). It works with three OSTI interfaces: the public OSTI.GOV records API, E-Link 2.0, and legacy E-Link 1. It also converts OSTI records to and from the bioenergy.org (xBRC) format. Use it for bulk retrieval by BRC, or when you need OSTI records in bioenergy.org's shape. It is **heavy** (it pulls `linkml`, `oaklib` and `elinkapi`) and is not on PyPI, so ask the user before installing. Run it without a permanent install through `uv`:
  ```
  B='uvx --from git+https://github.com/bioenergy-research-centers/brc-schema@main brcschema'
  $B retrieve-osti-site --site-code GLBRC --source public --rows 50 --limit 50 -o glbrc.json   # no key needed
  $B transform -T osti_to_brc -o glbrc_brc.yaml glbrc.json                                     # OSTI -> xBRC
  ```
  - `retrieve-osti-site`: site codes `GLBRC`, `CBI`, `CABBI` and `JBEI`. `--source public` needs no credentials. On 2026-12-04 it reported 326 GLBRC, 312 CABBI, 160 CBI and 2 JBEI records, mostly journal articles. Narrow results with `--entry-date-start`/`--entry-date-end`. `--product-type Dataset` returned 0 here, as the raw API did, so filter `product_type` in the output instead. `--source elink2` needs `OSTI_API_KEY`, and `--source legacy` needs `OSTI_LEGACY_USERNAME`/`OSTI_LEGACY_PASSWORD`.
  - `retrieve-osti --osti-ids <id>` or `--dois 10.11578/<id>` goes through **E-Link 2.0 and needs `OSTI_API_KEY`**. Without a key, even public record 2409191 returned "Access denied", and the command still exited 0 with an empty `records` list. Check the count it prints. With no key, use the public JSON API above.
  - `transform -T osti_to_brc` output declares the brc-schema version it was built with (0.2.4 here). bioenergy.org may not support that version yet.
  - The CLI also has `transmit-osti`, which **writes** to OSTI. Never use it from this skill.
  - Docs: [OSTI E-Link integration](https://bioenergy-research-centers.github.io/brc-schema/osti_elink_integration/), [OSTI to/from xBRC conversion](https://bioenergy-research-centers.github.io/brc-schema/osti_xbrc_conversion/), [CLI reference](https://bioenergy-research-centers.github.io/brc-schema/cli/). A Python example is in `examples/retrieve_osti_records.py` in that repository.

## Gotchas
- Do not treat an `osti.gov/biblio` URL as a dataset. Check `product_type` first.
- Several OSTI IDs can share a title (2409191 and 3003602 are both "NMR Database of Lignin and Cell Wall Model Compounds"). Prefer the one in the record.
- The API sometimes returns an empty body or times out (retry once). Some CBI OSTI IDs are 404 (`"No data found for record 3021378"`, persistent); fall back to `dataset_url` / `bibliographicCitation`.
- `www.osti.gov/biblio/<id>` HTML pages were flaky to curl (HTTP/2 errors); the JSON API was more dependable.
- For opaque identifiers (`text:...`), use `has_related_ids` / `relatedItem` (the paper DOI) and search OSTI by title.

Checked: 2026-12-04
