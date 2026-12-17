# Interactive Tree of Life (iTOL)

iTOL is a web viewer for annotated phylogenetic trees hosted by EMBL. Public shared trees and projects can be viewed and exported without logging in.

## Recognize it
- bioenergy.org has 1 record, from GLBRC: `identifier` = `1gT26PPKrO3dq`, `dataset_url: null`, title "Small signaling peptides, phylogenetic analysis".
- That 13-character string is a **shared-project ID**, not a tree ID: `https://itol.embl.de/tree/1gT26PPKrO3dq` returns 404, while `https://itol.embl.de/shared/1gT26PPKrO3dq` lists the project.
- Individual tree IDs are long numbers, e.g. `4721923813977751737170639` (CLE.tree). Their pages are `https://itol.embl.de/tree/<id>`.

## Get metadata and file lists
- The shared-project page embeds a JSON list of trees: id, name `t`, a size field `s`, and dates. This stdlib snippet was run here and lists the 37 trees:
  ```python
  import json, re, urllib.request
  h = urllib.request.urlopen("https://itol.embl.de/shared/1gT26PPKrO3dq").read().decode()
  for o in re.findall(r'\{(?:[^{}]|\{[^{}]*\})*\}', h):
      if '.tree"' in o:
          t = json.loads(o); print(t["id"], t["t"], t.get("s"))
  ```
  The project description is in the same page (`shared_projects` → `"d"`).
- No JSON metadata endpoint was found; scraping the page is the light route.

## Download
- The batch downloader takes a **tree ID** and needs no login:
  ```
  curl -s "https://itol.embl.de/batch_downloader.cgi?tree=4721923813977751737170639&format=newick"
  ```
  The `format=nexus` and `format=phyloxml` options were also verified. Passing the project ID instead returns "Failed to read the Newick string from database."
- Loop over the IDs from the snippet above to export every tree in the project.
- Image exports (`format=svg|pdf|png`) and annotated exports use the same endpoint with more parameters (unverified here).

## Optional tools
- `ete3` (pip) or `Bio.Phylo` (`biopython`) parse the Newick or phyloXML output. (not run here)

## Gotchas
- Annotation datasets (colors, labels) shown in the viewer are not included in plain Newick. Only the topology, branch lengths and support values are.
- Shared projects belong to a user account. If the owner unshares them, the page and downloads disappear, so cite the linked paper as a fallback.

Checked: 2026-12-04
