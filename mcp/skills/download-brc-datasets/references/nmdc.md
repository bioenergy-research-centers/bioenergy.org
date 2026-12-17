# National Microbiome Data Collaborative (NMDC)

Standardized metadata for microbiome studies, biosamples, and processed omics outputs (assemblies, annotations, MAGs, and so on). Everything is public. The runtime API needs no auth, and data object URLs download directly.

## Recognize it
- `identifier` is an NMDC CURIE: study `nmdc:sty-11-<8 chars>` (e.g. `nmdc:sty-11-vh2hty57`). `dataset_url` is `https://data.microbiomedata.org/details/study/<id>`.
- Other prefixes: `nmdc:bsm-` biosample, `nmdc:dgns-` data generation, `nmdc:dobj-` data object.
- bioenergy.org: 1 CABBI record labelled NMDC. NMDC ids also appear in `has_related_ids` of other records, e.g. GLBRC `PRJNA800073` (NCBI BioProject) has `nmdc:sty-11-e4yb9z58`.

## Get metadata and file lists
Base `https://api.microbiomedata.org` (JSON, no key).
- Study: `curl -s https://api.microbiomedata.org/studies/nmdc:sty-11-vh2hty57` gives the name and `insdc_bioproject_identifiers` (here `bioproject:PRJNA601860`).
- Biosamples (paged; `meta.count` gives the total):
  ```
  curl -s "https://api.microbiomedata.org/biosamples?filter=associated_studies:nmdc:sty-11-vh2hty57&per_page=100&page=1"
  ```
  Each biosample has `insdc_biosample_identifiers` (SAMN…), `env_medium`, and so on. This study has 696.
- Files, grouped by biosample:
  ```
  curl -s https://api.microbiomedata.org/data_objects/study/<study id>
  ```
  This returns `[{biosample_id, data_objects:[{id, name, data_object_type, file_size_bytes, md5_checksum, url}]}]`. Example with data (not a bioenergy.org record): `nmdc:sty-11-aygzgv51` has 84 biosamples and about 4000 files.
- Generic filtered queries: `/data_objects?filter=data_object_type:<type>&per_page=N`, and `/nmdcschema/data_generation_set?filter={"associated_studies":"<study id>"}` (URL-encode the JSON).

## Download
- `url` fields point to `https://data.microbiomedata.org/data/<omprc id>/<workflow id>/<file>` (pattern seen). Plain HTTPS works with no login (a HEAD returned 200). Use `file_size_bytes` to warn before large pulls, and verify with `md5_checksum`.
- Web portal: `dataset_url` lets you select samples and bulk-download a zip (needs ORCID login for bulk; not run here).
- If NMDC has no processed files for a study, fetch raw reads from SRA/ENA using the study's `insdc_bioproject_identifiers` or the biosamples' `insdc_biosample_identifiers`.

## Optional tools
- `nmdc_api_utilities` (Python, `pip install nmdc_api_utilities`) is a thin client for the same API. (not run here; curl is sufficient)

## Gotchas
- **An empty `/data_objects/study/` result is normal.** Both bioenergy.org-linked studies (`sty-11-vh2hty57`, `sty-11-e4yb9z58`) returned `[]`. vh2hty57 has biosample metadata only (sequence data is in NCBI `PRJNA601860`). e4yb9z58 has data-generation records, and the two sampled had no `has_output`. Fall back to the INSDC ids.
- The `/studies?filter=...` and `/biosamples?filter=...` filters use `field:value` syntax, not JSON. `/nmdcschema/<collection>` takes a JSON `filter` and pages with `next_page_token`.
- Files can be superseded. `/data_objects?filter=` automatically excludes objects with `superseded_by` set or with `qc_status: fail`.

Checked: 2026-12-04
