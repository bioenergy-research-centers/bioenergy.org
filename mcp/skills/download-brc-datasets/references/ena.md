# European Nucleotide Archive (ENA)

EMBL-EBI's archive of reads, assemblies and annotated sequences; it mirrors NCBI/DDBJ (INSDC), so the same accessions work at NCBI. Public, no login; two REST APIs (Portal API for search and file reports, Browser API for records).

## Recognize it
- bioenergy.org has 14 ENA-labelled records; **13 have `dataset_url: null`**, so work from `identifier`.
- 12 GLBRC records are genome assemblies: `GCA_964263485`, `GCA_012851095`, sometimes versioned (`GCA_964263435.1`).
- 1 GLBRC study: `PRJEB48264`.
- 1 JBEI record has `identifier`/URL `http://sugarcane-genome.cirad.fr` (an external genome hub, not ENA); its ENA accession `ERZ654945` is only in `has_related_ids`.
- Other ENA accessions you may meet: `PRJEB…`/`ERP…` (study), `ERR…`/`SRR…` (run), `ERZ…` (analysis), WGS prefixes like `CAXVVL01`.

## Get metadata and file lists
Portal API: `P=https://www.ebi.ac.uk/ena/portal/api`. Always pass `-m 60`; some calls stall.
- Assembly summary (strip any `.1` version: the portal search returns nothing for `GCA_964263485.1`):
  ```
  curl -s -m 60 "$P/search?result=assembly&query=accession=%22GCA_964263485%22&fields=accession,scientific_name,assembly_name,study_accession&format=tsv"
  ```
- Full assembly record, including WGS FTP links (`<URL>ftp://ftp.ebi.ac.uk/pub/databases/ena/wgs/public/cax/CAXVVL01.fasta.gz`):
  `curl -s -m 60 "https://www.ebi.ac.uk/ena/browser/api/xml/GCA_964263485"`
- Study summary: `curl -s -m 60 "https://www.ebi.ac.uk/ena/browser/api/summary/PRJEB48264"`
- What a study contains, by `result` type (`read_run`, `assembly`, `wgs_set`, `analysis`):
  ```
  curl -s -m 60 "$P/filereport?accession=PRJEB48264&result=assembly&format=tsv"   # GCA_918251765 ...
  curl -s -m 60 "$P/filereport?accession=PRJEB48264&result=wgs_set&format=tsv"    # CAKJXV010000000 ...
  ```
  PRJEB48264 has assemblies and WGS sets but no `read_run` rows; try each type before concluding a study is empty.
- Reads with direct FASTQ links (also works for NCBI SRA/SRP/PRJNA accessions):
  `curl -s -m 60 "$P/filereport?accession=SRA010300&result=read_run&fields=run_accession,fastq_ftp,fastq_bytes,fastq_md5&format=tsv"`

## Download
- FTP paths returned by the APIs also work over HTTPS: prefix `https://` (e.g. `https://ftp.ebi.ac.uk/pub/databases/ena/wgs/public/cax/CAXVVL01.fasta.gz`, `https://ftp.sra.ebi.ac.uk/vol1/fastq/SRR032/SRR032208/SRR032208.fastq.gz`). HEAD (`curl -I`) returned nothing on these hosts; probe with `curl -s -r 0-100 -D - -o /dev/null <url>` instead. The total size is the number after `/` in `Content-Range` (`bytes 0-100/2849534`). That is the only size source for WGS files.
- Single sequence FASTA: `curl -s "https://www.ebi.ac.uk/ena/browser/api/fasta/BX831739"`.
- Whole assembly FASTA: `https://www.ebi.ac.uk/ena/browser/api/fasta/GCA_964263485.1` works but **ignores Range** and streams the whole genome (9 MB here); prefer the WGS `.fasta.gz` link.
- Alternative for `GCA_` assemblies: NCBI Datasets v2 (`https://api.ncbi.nlm.nih.gov/datasets/v2/genome/accession/GCA_964263485/dataset_report`, `/download?include_annotation_type=GENOME_FASTA` gives a zip). See `references/ncbi.md`.

## Optional tools
- `enaBrowserTools` (`enaDataGet`, `enaGroupGet`): https://github.com/enasequence/enaBrowserTools. (not run here)
- `pysradb` (pip) and `ffq` (pip) also query ENA metadata. (not run here)

## Gotchas
- `ERZ654945` (the sugarcane record's related ID) returned 404 from the Browser API and nothing from the Portal API: it may be suppressed or private. Use the paper DOI in `has_related_ids` and the CIRAD hub URL instead.
- An ENA-labelled record may point somewhere else entirely (CIRAD); always check `identifier`/`dataset_url` first.
- `filereport` returns only a header line when the `result` type is wrong; that is not an error.
- Checksums: `fastq_md5` covers FASTQ runs; WGS `.fasta.gz`/`.dat.gz` files have none published. Check those against the contig count and total length from the assembly report (NCBI Datasets `dataset_report`).
- Many FASTQ/assembly files are large: read `fastq_bytes`/`submitted_bytes` before downloading.

Checked: 2026-12-04
