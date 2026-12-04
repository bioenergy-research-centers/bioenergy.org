# ICE (JBEI Inventory of Composable Elements)

JBEI's registry of plasmids, strains, and DNA parts, grouped into per-paper folders. The **public registry** (`public-registry.jbei.org`) lets anonymous users list public folders and download sequences. The internal instance `ice.jbei.org` was unreachable here (HTTP 522). Many JBEI plasmids are also at Addgene.

## Recognize it
- `identifier` is `jbei:folder:<NNNNN>` (zero-padded ICE folder id, e.g. `jbei:folder:00610` is folder `610`, "Iwai et al., 2020"). `dataset_url` is null.
- If present, `bibliographicCitation` is `https://public-registry.jbei.org/folders/<id>`. The server returns 404 for that path when it is fetched directly, so use the REST calls below.
- One record has an opaque `text:572b4344f132`. Its citation also points to folder 456, the same folder as `jbei:folder:00456`, but it cites a different paper (AEM.01665-20 instead of mec.2019.e00098).
- `has_related_ids` usually holds the paper DOI, and records carry `plasmid_features` (backbone, ori, markers).
- bioenergy.org: 31 JBEI records labelled ICE. Separately, 11 records with `repository: null` (9 CBI `pACB…`/`pSN95` plasmids, 2 JBEI) have an `addgene.org` `dataset_url`.

## Get metadata and file lists
Base `https://public-registry.jbei.org/rest` (JSON, no login).
- All public folders (id, `folderName`, entry `count`): `curl -s https://public-registry.jbei.org/rest/folders/public`
- Entries in a folder (paged with `offset` and `limit`; `limit=500` returned all 482 entries of folder 277):
  ```
  curl -s "https://public-registry.jbei.org/rest/folders/610/entries?offset=0&limit=100"
  ```
  Each entry has `id` (numeric), `partId` (`JPUB_017498`), `type` (e.g. `PLASMID`), `name`, `hasSequence`, and `fields` (summary, status, and so on).

## Download
- Sequence per entry (numeric id or partId), anonymous:
  ```
  curl -s https://public-registry.jbei.org/rest/file/17498/sequence/genbank
  ```
  `fasta` also works in place of `genbank`. Loop over the folder's entries with `hasSequence: true` (strain entries usually have none; 17 of 27 in folder 355). Sizes and checksums are not known until fetched. The GenBank `LOCUS` name is cut to 10 characters (`JPUB_01025`), so name saved files from `partId` or the `ACCESSION` line.
- No anonymous bulk export endpoint was found. Search (`/rest/search`) and part details (`/rest/parts/<id>`) return 403 without login.
- Physical material: search Addgene by the plasmid name or the paper (Addgene pages such as `https://www.addgene.org/63674/` are public), or contact the JBEI authors in `creator`.

## Optional tools
- None needed; curl and the JSON above are enough. Browse visually at `https://public-registry.jbei.org/` (single-page app; navigate from the root).

## Gotchas
- Folders 763 ("Zhan et al. 2022") and 771 ("pGinger Suite") are in the feed but returned **403** anonymously, and they are not in `/rest/folders/public`. They may be private or not yet released. Use the paper (`has_related_ids` / `relatedItem`) and its supplementary data or Addgene instead.
- Folder ids in identifiers are zero-padded. Strip the zeros for the API (`00610` becomes `610`).
- Folder names in ICE match the bioenergy.org `title`. Use that title to cross-check when an id is missing.
- Addgene-hosted records have `repository: null` and the Addgene URL in `dataset_url`. The CBI ones also have an OSTI URL in `identifier`. Treat them as Addgene, not ICE.

Checked: 2026-12-04
