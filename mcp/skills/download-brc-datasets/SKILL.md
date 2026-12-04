---
name: download-brc-datasets
description: Retrieve the data files behind bioenergy.org dataset records from the external repositories that host them (NCBI, Zenodo, JGI, PRIDE, Illinois Data Bank, and the other repositories named in the bioenergy.org schema). Use when the user wants to download, list files for, or programmatically access datasets found on bioenergy.org, not just browse their metadata.
---

# Download data behind bioenergy.org datasets

bioenergy.org holds **metadata only**. Each record's `repository` field names the external repository holding the data, and every repository has its own identifiers, APIs, login rules and tools. Each repository has a short guide under `references/`. Read only the guides for the repositories the user's datasets actually use.

## Workflow

1. **Pin down the datasets.** Use the `search_datasets` or `get_dataset` tools on this server. Note each dataset's `uid`, `title`, `repository`, `identifier` and `dataset_url`; search results already include all five. Call `get_dataset` only when you also need `has_related_ids` or `relatedItem`.
2. **Work out where each dataset really lives.** The `repository` label is a hint, and many labels are wrong or missing.
   - Trim whitespace from identifiers; some have trailing spaces.
   - Trust the `dataset_url` host or the identifier's DOI prefix over the label. For example, a "GitHub" record with a `10.11578/dc.*` DOI belongs to DOE CODE (see `references/osti.md`).
   - `repository` is null (all CBI records and most JBEI ones): use the `dataset_url` host. `osti.gov` → `references/osti.md`. A journal DOI usually means the data is in the paper's supplement; say so rather than guess.
   - No URL and an opaque identifier (`text:…`, `jbei:folder:…`, a bare number): the guide for the labelled repository says what to try. Otherwise report the dataset as unresolvable.
3. **Read only the guides you need.** Look up each repository in the table below and read just those `references/*.md` files.
4. **Show a plan before downloading.** Give one line per dataset: repository, method, whether a login is needed, and size if known. Ask the user before you:
   - download more than about 1 GB in total, or any single file over 500 MB;
   - install any tool or package. Prefer the `curl` and Python-standard-library routes in the guides. Heavy tools (`sra-tools`, Aspera, Globus) are optional; offer them only when the plain route can't do the job;
   - use credentials. Never ask for passwords in chat; point the user to the repository's own login or token setup.
5. **Retrieve and report.** Use one directory per dataset, named from a filesystem-safe version of the `uid`. At the end, list each dataset with its source URL, the files fetched, sizes, and which checksums were verified, plus the datasets you could not retrieve and why.

## Helper script

`scripts/list_files.py` uses only the Python standard library. It lists the files for a Zenodo, Figshare (including institutional portals), Dryad or Illinois Data Bank DOI or URL, and can optionally download them. If the script is not already on disk, read the resource `skill://download-brc-datasets/scripts/list_files.py` and save it locally first.

```bash
python3 scripts/list_files.py 10.5281/zenodo.7757660
python3 scripts/list_files.py <doi-or-url> --download ./data/<uid> --max-bytes 500000000
```

It prints JSON: `{repository, record, landing, files: [{name, size, url, checksum}]}`. For anything it doesn't recognize, it exits non-zero with a JSON error naming its best guess of the repository; then use that repository's guide.

## Repositories

Names match the schema's `RepositoryEnum`, the values of the dataset `repository` field. "Bot check" means the site refused plain automated requests on the date checked. Don't try to get around it; give the user the landing page instead.

| Repository | Guide | Access (schema rules, corrected by checks on 2026-12-04) |
|---|---|---|
| AmeriFlux | `references/ameriflux.md` | Free account to download |
| Bio-Protocol | `references/protocols.md` | Free to read; site blocks scripts, so use Europe PMC |
| Dryad | `references/dryad.md` | File lists public; downloads need an API token |
| EDI Data Portal | `references/edi.md` | API refused anonymous calls; metadata via DataONE |
| European Nucleotide Archive | `references/ena.md` | Public |
| FigShare | `references/figshare.md` | Public |
| GenBank | `references/ncbi.md` | Public |
| GEO | `references/ncbi.md` | Public |
| GitHub | `references/github.md` | Public |
| GLBRC Land Atlas | `references/glbrc.md` | Public layers; some files need GLBRC login |
| GLBRC Sustainability | `references/glbrc.md` | Metadata public; login to download |
| ICE | `references/ice.md` | Public registry readable; ice.jbei.org needs login |
| Illinois Data Bank | `references/illinois-databank.md` | Public, but blocks some automated clients |
| Interactive Tree of Life | `references/itol.md` | Public shared projects |
| Iowa State University FigShare | `references/figshare.md` | Public |
| iProX | `references/proteomics.md` | Public files downloaded over HTTP without login (schema says login + Aspera) |
| JGI Data Portal | `references/jgi.md` | Login to download; bot check blocks scripts; some files archived |
| JGI Genome Portal | `references/jgi.md` | Deprecated; bot check blocks scripts |
| JGI Gold | `references/jgi.md` | Bot check blocks scripts |
| JGI MycoCosm | `references/jgi.md` | Login to download; bot check blocks scripts |
| JGI Phytozome | `references/jgi.md` | Login to download; bot check blocks scripts |
| jPOST | `references/proteomics.md` | Public |
| MassIVE | `references/proteomics.md` | Public; rate-limited, and FTP was unreachable |
| Mendeley Data | `references/other-general.md` | Public |
| MetaboLights | `references/metabolomics.md` | Public |
| Metabolomics Workbench | `references/metabolomics.md` | Public |
| National Microbiome Data Collaborative | `references/nmdc.md` | Public |
| NCBI BioProject | `references/ncbi.md` | Public |
| NCBI SRA | `references/ncbi.md` | Public |
| Open Science Framework | `references/other-general.md` | Public |
| ORNL DAAC | `references/ornl-daac.md` | NASA Earthdata login to download |
| OSTI | `references/osti.md` | Public JSON API; E-Link 2.0 needs an API key |
| PanoramaPublic | `references/proteomics.md` | Most public; some folders need login |
| PeptideAtlas | `references/proteomics.md` | Public; per-dataset FTP login shown on the dataset page |
| PISCES | `references/pisces.md` | Public |
| PRIDE | `references/proteomics.md` | Public |
| Princeton Data Commons | `references/other-general.md` | Public; catalog JSON and Globus HTTPS work, landing page has a bot check |
| Protein Data Bank | `references/structure.md` | Public |
| Protocols.io | `references/protocols.md` | Pages and PDFs public; API needs a token |
| The Cambridge Crystallographic Data Centre | `references/structure.md` | Some data needs login |
| Yoda | `references/other-general.md` | Metadata public; data host shows a bot check |
| Zenodo | `references/zenodo.md` | Public |

## Boundaries

- Read-only: never modify bioenergy.org records.
- Don't reimplement a repository's full API. Follow the guide, and if a guide proves wrong or out of date, say so in your report so it can be fixed.
- Respect each repository's rate limits and data-use terms.
