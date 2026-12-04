# Structure repositories (Protein Data Bank, CCDC)

**PDB** (via RCSB PDB) holds macromolecular structures: coordinates, structure factors, and links to cryo-EM maps in EMDB. It is fully public with a no-login REST API. **CCDC/CSD** holds small-molecule crystal structures. Individual structures are viewable on its access page, but the full CSD database needs a licence.

## Recognize it
- **PDB** (78 records):
  - JBEI: `https://www.rcsb.org/structure/3ez8`. Case varies, e.g. `3KTT`.
  - CABBI: structure DOIs `10.2210/pdb3tx9/pdb`, with URL `https://doi.org/10.2210/pdb3tx9/pdb`.
  - GLBRC: bare `9MPY` or extended IDs `pdb_00008ew9`, with no URL. The extended ID `pdb_0000XXXX` is equivalent to `XXXX` (`8EW9`).
  - `has_related_ids` may hold `EMD-5148` (EMDB map) or `3ez8sf` (structure factors).
- **CCDC** (3 records):
  - `10.5517/ccdc.csd.cc2dyxfq`, a DOI for CCDC deposition 2233284.
  - Bare deposition number `1989831`, with URL `https://doi.org/10.5517/ccdc.csd.cc24sl3n`.
  - A JBEI record whose URL is just `https://www.ccdc.cam.ac.uk`. Its deposition numbers (`2223455`, `2223456`, `2223457`) are in `has_related_ids`.

## Get metadata and file lists
- RCSB Data API (accepts `3EZ8` or `pdb_00008ew9`):
  ```
  curl -s https://data.rcsb.org/rest/v1/core/entry/3EZ8      # struct.title, rcsb_entry_info.experimental_method, release date
  ```
- Several entries at once (GraphQL over GET):
  ```
  curl -s 'https://data.rcsb.org/graphql?query=%7Bentries(entry_ids:%5B%223KTT%22,%227T1C%22%5D)%7Brcsb_id%20struct%7Btitle%7D%20rcsb_entry_container_identifiers%7Bemdb_ids%7D%7D%7D'
  ```
- PDB DOI → ID: strip `10.2210/pdb` and `/pdb` (`10.2210/pdb7t63/pdb` → `7T63`). doi.org redirects to `wwpdb.org/pdb?id=pdb_00003tx9`.
- CCDC deposition metadata (no login), from DataCite:
  ```
  curl -s https://api.datacite.org/dois/10.5517/ccdc.csd.cc2dyxfq     # title "CCDC 2233284: ...", relatedIdentifiers -> article DOI
  curl -s "https://api.datacite.org/dois?query=%22CCDC%202223455%22&client-id=ccdc.csd"   # number -> DOI (10.5517/ccdc.csd.cc2dmpc3)
  ```

## Download
- RCSB files (public, no login). These were verified for 3EZ8, 9MPY, 8EW9 and `pdb_00008ew9`:
  ```
  https://files.rcsb.org/download/3EZ8.cif        # mmCIF (preferred; .pdb missing for large entries)
  https://files.rcsb.org/download/3EZ8.cif.gz
  https://files.rcsb.org/download/3EZ8.pdb
  https://files.rcsb.org/download/3EZ8-sf.cif     # structure factors (X-ray); -sf.cif.gz also works
  ```
  Only the `.gz` downloads report `Content-Length` to `curl -sI`, so use them when you need sizes first. RCSB publishes no checksums; check that the mmCIF parses.
- wwPDB archive mirror for structure factors: `https://files.wwpdb.org/pub/pdb/data/structures/divided/structure_factors/ez/r3ez8sf.ent.gz`. The middle 2 letters of the ID form the subdirectory.
- Cryo-EM maps (EMDB): `https://files.wwpdb.org/pub/emdb/structures/EMD-5148/map/emd_5148.map.gz`. Maps can be large, so check `Content-Length` with `curl -I` first.
- CCDC: the structure-access page `https://www.ccdc.cam.ac.uk/structures/Search?Ccdcid=2233284&DatabaseToSearch=Published` loads without login. Its download control is JavaScript with a per-session `ccdc-check` token; a curl download was not attempted. Single-structure CIF download from that page needs no CSD licence according to CCDC (unverified here). Bulk or programmatic CSD access needs a licence and the CSD Python API. Supplementary CIFs are also often attached to the linked article.

## Optional tools
- `rcsb-api` (pip, official RCSB Python client), `biopython` (`Bio.PDB.PDBList`), and `gemmi` (pip) for parsing mmCIF. (not run here)
- CSD Python API (`ccdc` package), which needs a licensed CSD install. Heavy. (not run here)

## Gotchas
- Feed EMDB links may not match RCSB: the 3KTT record lists EMD-5145 and a "4.7 Å" title, but RCSB reports EMD-5148 (4.0 Å) for both 3KTT and 3IYG. Check the RCSB API.
- Normalize IDs: strip the DOI wrapper; the `pdb_0000` prefix is accepted by the data and file APIs but stripping it gives the familiar 4-character ID.
- `.pdb` format is not produced for very large structures; use `.cif`.
- A CCDC record with only the homepage URL: take deposition numbers from `has_related_ids`, map them to DOIs via DataCite, or use the article DOI.

Checked: 2026-12-04
