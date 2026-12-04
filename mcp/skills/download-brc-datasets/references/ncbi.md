# NCBI (GenBank, SRA, GEO, BioProject)

NCBI's archives for sequences (GenBank/nuccore), raw reads (SRA), expression studies (GEO) and the projects that group them (BioProject). All public and login-free; one REST API (E-utilities) covers metadata for all four.

## Recognize it
Check `identifier` and `dataset_url` first; the `repository` label is only a hint.
- **GenBank** (148 records): `nuccore/<acc>` URLs or bare accessions, e.g. `https://www.ncbi.nlm.nih.gov/nuccore/BX831739`, `OL757543.1`, `nuccore/PX522301`, WGS/TSA masters like `JBGIYV000000000`, `GLHE00000000`, complete genomes `CP001628`, RefSeq `NC_012803`/`NM_113018`. A few use `/protein/`, `/nucest/`, `/nucgss/` or `/datasets/`.
- **SRA** (45): `/sra/<acc>` or `/sra/?term=<acc>` with study `SRP…`/`SRA…` (submission, e.g. `SRA010300.1`), experiment `SRX…`, run `SRR…`; some point to `/bioproject/PRJNA…`.
- **GEO** (62): `geo/query/acc.cgi?acc=GSE6893` (series) or `GPL4105` (platform); GLBRC gives bare `GSE…` with no URL.
- **BioProject** (153): `/bioproject/PRJNA738506`, bare `PRJNA…` (often with a trailing space), numeric UIDs (`bioproject/1273943`), one `PRJEB63270`.
- All GLBRC NCBI records have `dataset_url: null`; build the URL from the accession.

## Get metadata and file lists
E-utilities base: `E=https://eutils.ncbi.nlm.nih.gov/entrez/eutils`. Add `&retmode=json` to esearch/esummary/elink.
- **GenBank**: esummary and efetch accept accessions directly.
  ```
  curl -s "$E/esummary.fcgi?db=nuccore&id=BX831739&retmode=json"
  curl -s "$E/efetch.fcgi?db=nuccore&id=BX831739&rettype=fasta&retmode=text"   # or rettype=gb
  ```
  For a WGS/TSA master (`JBGIYV000000000`), `rettype=gb` returns a short record with a `WGS JBGIYV010000001-JBGIYV010000268` contig range and `DBLINK` to BioProject/BioSample, not the sequence.
- **GEO platforms** (`GPL4105`): `acc.cgi?acc=GPL4105&targ=self&form=text&view=brief` returns the SOFT header.
- **GEO**: esearch needs the entry-type filter, otherwise you get samples too (47 hits instead of 1). GSE UIDs are `200000000 + N`.
  ```
  curl -s "$E/esearch.fcgi?db=gds&term=GSE6893%5BACCN%5D+AND+gse%5BETYP%5D&retmode=json"   # -> 200006893
  curl -s "$E/esummary.fcgi?db=gds&id=200006893&retmode=json"   # title, n_samples, ftplink, suppfile, bioproject
  curl -s "https://www.ncbi.nlm.nih.gov/geo/query/acc.cgi?acc=GSE6893&targ=self&form=text&view=brief"  # SOFT header
  ```
- **SRA run table** (one row per run: Run, spots, bases, size_MB, LibraryStrategy, BioProject, BioSample, download_path):
  - SRR or SRX accession works directly:
    `curl -s "$E/efetch.fcgi?db=sra&id=SRR21166602&rettype=runinfo&retmode=text"`
  - Study/submission/project accessions (`SRP…`, `SRA…`, `PRJNA…`) do NOT work as `id=` ("ID list is empty"). Search first, then fetch via history:
    ```
    curl -s "$E/esearch.fcgi?db=sra&term=PRJNA738506&usehistory=y&retmode=json"   # gives webenv + querykey
    curl -s "$E/efetch.fcgi?db=sra&query_key=1&WebEnv=<webenv>&rettype=runinfo&retmode=text"
    ```
  - ENA mirror, often simpler and gives FASTQ URLs + sizes (works for SRA, SRP, PRJNA accessions):
    ```
    curl -s -m 60 "https://www.ebi.ac.uk/ena/portal/api/filereport?accession=SRA010300&result=read_run&fields=run_accession,library_strategy,fastq_ftp,fastq_bytes,fastq_md5&format=tsv"
    ```
- **BioProject**: PRJ accession → UID via esearch, then summary and links.
  ```
  curl -s "$E/esearch.fcgi?db=bioproject&term=PRJNA738506&retmode=json"        # -> 738506
  curl -s "$E/esummary.fcgi?db=bioproject&id=738506&retmode=json"
  curl -s "$E/elink.fcgi?dbfrom=bioproject&db=sra&id=738506&retmode=json"       # linkname bioproject_sra (SRA UIDs; for a run table use the esearch+history recipe above)
  curl -s "$E/elink.fcgi?dbfrom=bioproject&db=biosample&id=738506&retmode=json" # bioproject_biosample
  ```
  Numeric identifiers (`1273943`) are already UIDs: `esummary db=bioproject id=1273943` → `PRJNA1273943`.
  Compare the esummary `project_title` with the bioenergy.org title. A mismatch can mean the record points at a sibling project (for example the fungal ITS project on a "bacterial communities" record); tell the user.
- **Assemblies** (`GCA_…`/`GCF_…`): NCBI Datasets v2 REST, no install:
  `curl -s "https://api.ncbi.nlm.nih.gov/datasets/v2/genome/accession/GCA_012851095/dataset_report"`

## Download
- **GenBank**: efetch `rettype=fasta|gb` as above; batch with comma-separated `id=BX831739,EF413031`. Batches work for `runinfo` too (`id=SRX…,SRX…`), but count the rows against your input and re-query any missing accession alone. One trial run dropped two of five once, though a re-run returned all five. NCBI publishes no checksums for efetch output. For WGS sets, fetch contigs by the range in the master record (`id=JBGIYV010000001`), or use the assembly (`GCA_`) via Datasets: `https://api.ncbi.nlm.nih.gov/datasets/v2/genome/accession/<GCA>/download?include_annotation_type=GENOME_FASTA` (returns a zip).
- **GEO supplementary files**: HTTPS (or FTP) directory per series; replace the last 3 digits with `nnn` (`GSE6893` → `GSE6nnn`, `GSE218642` → `GSE218nnn`):
  ```
  https://ftp.ncbi.nlm.nih.gov/geo/series/GSE6nnn/GSE6893/suppl/               # listing
  https://ftp.ncbi.nlm.nih.gov/geo/series/GSE6nnn/GSE6893/suppl/filelist.txt   # only when a _RAW.tar exists; 404 otherwise
  ```
  The directory listing rounds sizes (`4.1M`); for exact bytes, read `Content-Length` from `curl -sI`. GEO publishes no checksums.
  Siblings: `matrix/` (series matrix), `soft/`, `miniml/`. `https://www.ncbi.nlm.nih.gov/geo/download/?acc=GSE6893&format=file` redirects to `suppl/GSE6893_RAW.tar` (209 MB here; check size first). Raw reads behind GEO are in SRA (follow the `bioproject` field).
- **SRA reads**:
  - Light: FASTQ from the ENA mirror (`fastq_ftp` column; prefix `https://`, e.g. `https://ftp.sra.ebi.ac.uk/vol1/fastq/SRR032/SRR032208/SRR032208.fastq.gz`). Not every NCBI run is mirrored.
  - Locate the `.sra` object on NCBI's cloud: `curl -s "https://locate.ncbi.nlm.nih.gov/sdl/2/retrieve?acc=SRR14833173&location=s3.us-east-1"` → `https://sra-pub-run-odp.s3.amazonaws.com/sra/SRR14833173/SRR14833173` (public, plain HTTPS GET; size and md5 included).
  - The runinfo `download_path` points to the SRA "Lite" object (`…SRR25533788.lite.1`), which has simplified quality scores. For original qualities use the ENA FASTQ or the normalized `.sra` from the locate call above.
  - Heavy: sra-tools `prefetch SRR… && fasterq-dump SRR…` converts `.sra` to FASTQ (needs disk ~ several × `size_MB`).

## Optional tools
- `sra-tools` (`prefetch`, `fasterq-dump`): conda `bioconda::sra-tools` or https://github.com/ncbi/sra-tools. Heavy-data path. (not run here)
- NCBI `datasets` CLI: conda `conda-forge::ncbi-datasets-cli`; e.g. `datasets download genome accession GCA_012851095`. (not run here)
- EDirect (`esearch`, `efetch`, `elink`): https://www.ncbi.nlm.nih.gov/books/NBK179288/; e.g. `esearch -db sra -query PRJNA738506 | efetch -format runinfo`. (not run here)
- `pysradb` (pip) for SRA/GEO metadata tables; `GEOparse` (pip) for SOFT files. (not run here)

## Gotchas
- **Rate limit**: 3 requests/s without a key (response header `x-ratelimit-limit: 3` seen). NCBI documents 10/s with `&api_key=<key>` from an NCBI account (not tested here). Sleep ≥0.34 s between unkeyed calls; also pass `&tool=…&email=…` for heavy use.
- Labels mislead: `AAK83577` is a protein but its URL says `/nuccore/` (efetch from `db=nuccore` errors; use `db=protein`). Six CABBI "GEO" records are actually BioProjects (`PRJNA1042643`); some "NCBI SRA" records point to BioProjects, and some "NCBI BioProject" records use `/sra/?term=PRJNA…` URLs.
- Strip whitespace from identifiers (GLBRC has `'PRJNA298917 '`). Drop version suffixes for SRA (`SRA010300.1` → `SRA010300`).
- Related accessions can live only in `has_related_ids` (e.g. the SRP288871 record lists 15 SRPs (SRP288871–SRP288885), `NCBI BioProject 41493` style strings, GPL platforms for a GSE).
- Opaque IDs (`text:34c42ceb9b8e`) with no URL: use the DOI in `has_related_ids`/`relatedItem`, find the paper's data-availability accessions, or esearch by title words.
- `10.82250/…` identifiers on some CABBI records are OSTI DOIs (`10.82250/17427135` → `osti.gov/servlets/purl/17427135`), not NCBI accessions; the real accession is in `dataset_url`.
- GEO `_RAW.tar` and SRA runs are often hundreds of MB to many GB: read `filelist.txt` / `size_MB` / `fastq_bytes` before downloading.

Checked: 2026-12-04
