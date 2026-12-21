# GitHub

Source code, notebooks and sometimes small data files in git repositories. Public repos need no login. The REST API works unauthenticated, with a low rate limit.

## Recognize it
183 GitHub-labelled records; patterns vary by center:
- JBEI (89): full URLs such as `https://github.com/JBEI/clusterCAD`, and sometimes `.git` or `/tree/<branch>/<path>`. Some point to an org only (`http://github.com/synbiodex`), to `*.github.io` pages, or to non-GitHub sites (`http://pyrotagger.jgi-psf.org/`).
- CABBI (66): 44 identifiers are **DOE CODE DOIs** `10.11578/dc.YYYYMMDD.N`, usually with `dataset_url` `https://doi.org/10.11578/...`, which resolves to `osti.gov/doecode/biblio/<n>`. Others are a bare repo name (`pyFLANK`) plus a `github.com` URL. One Zenodo DOI (`10.5281/zenodo.14257493`) and one OSTI DOI (`10.82250/17430445`, which returns 404) are labelled GitHub.
- GLBRC (28): `owner/repo` text with **`dataset_url: null`**, sometimes with spaces or a subpath: `germs-lab / rethinking-soil-core-microbiome-analysis`, `Gian77/Published-R-Code /Bellucci_etal_2025_IsopreneEffectOnMicrobiome/`, `ShiuLab/Manuscript_Code/tree/master/2022_GP_in_Switchgrass`.

## Get metadata and file lists
Normalize to `owner/repo` first: strip spaces, `.git`, and `https://github.com/`. Keep any `/tree/<ref>/<path>` as a subpath.
- Repo metadata (default branch, size in KB, archived flag, last push):
  `curl -sL https://api.github.com/repos/JBEI/clusterCAD`
  Use `-L`: a renamed repository answers 301 with a "Moved Permanently" stub (e.g. `hsalis/ribosome-binding-site-calculator` → `hsalis/Ribosome-Binding-Site-Calculator-v1.0`). Use `full_name` from the final response afterwards.
- Full file list (one call; check `"truncated"`):
  `curl -s "https://api.github.com/repos/JBEI/clusterCAD/git/trees/master?recursive=1"`
- One directory: `curl -s https://api.github.com/repos/Gian77/Published-R-Code/contents/Bellucci_etal_2025_IsopreneEffectOnMicrobiome`
- Releases: `curl -s https://api.github.com/repos/SBRG/pymodulon/releases/latest`. The response has `tag_name`, `zipball_url` and `assets[]`. Releases are often absent or have no assets.
- Bare repo name only: `curl -s "https://api.github.com/search/repositories?q=pyFLANK+in:name"` (returns `ZhihaiZhang9/pyFLANK`).
- DOE CODE DOI to repo: `curl -sL https://doi.org/10.11578/dc.20251107.6 | grep -oE 'github\.com/[A-Za-z0-9_.-]+/[A-Za-z0-9_-]+' | sort -u` (gives `BioSTEAMDevelopmentGroup/BLocS`). The DOE CODE JSON API path `/doecode/api/docs/<n>` returned 404, so scrape the biblio page.
- Zenodo DOI to repo: `curl -s https://zenodo.org/api/records/14257493`. Read `metadata.related_identifiers` for the GitHub URL and `files[]` for the archived zip.

## Download
- Whole repo, no git needed (redirects to `codeload.github.com`; use `-L`):
  ```
  curl -L -o repo.zip https://github.com/JBEI/clusterCAD/archive/HEAD.zip                    # default branch
  curl -L -o repo.tar.gz https://github.com/JBEI/clusterCAD/archive/refs/heads/master.tar.gz
  curl -L -o repo.tar.gz https://api.github.com/repos/JBEI/clusterCAD/tarball                # API variant
  ```
  For a tag, use `archive/refs/tags/<tag>.zip`.
- Single file: `https://raw.githubusercontent.com/<owner>/<repo>/<ref>/<path>`, e.g. `https://raw.githubusercontent.com/JBEI/clusterCAD/master/README`.
- Large or versioned data: `git clone --depth 1` (not run here). Prefer the Zenodo or DOE CODE archive when a record cites one, because it is the frozen version tied to the paper.
- Estimating download size: the repo `size` (KB) counts the whole git history and can overstate an archive many times over (openVectorEditor: 865 MB `size`, 38.8 MB of current files). Sum `size` over the tree's `blob` entries instead.

## Optional tools
- `gh` CLI (https://cli.github.com): `gh repo clone`, `gh release download`. With a token it lifts the rate limit. (not run here)
- `git` itself for clones and history.

## Gotchas
- Checksums: the tree's `sha` values are git blob SHA-1s (computed over `blob <size>\0` + content), not plain file hashes. GitHub publishes no plain checksums for archives.
- **Rate limit**: unauthenticated `api.github.com` allows 60 requests/hour per IP, shared by every agent on that IP (response header `x-ratelimit-limit: 60`). A token (`Authorization: Bearer <token>`) raises it (documented 5000/h; not tested here). Prefer `github.com/.../archive/...` and `raw.githubusercontent.com` URLs, which are not `api.github.com` calls.
- The label is loose. Many CABBI "GitHub" records are DOE CODE or Zenodo DOIs, and some JBEI records are websites (`*.github.io`, `pyrotagger.jgi-psf.org`, which did not resolve). For those, use the DOI or `relatedItem` paper.
- Forks: `10.5281/zenodo.14257493` archives `jinyun1tang/ECOSYS` v1.1, while `dataset_url` is the fork `cabbi-bio/ECOSYS`. Say which one you fetched.
- Malformed URLs occur, for example `https://github.com/widdowquinn.pyani` (should be `widdowquinn/pyani`). Repair the URL and confirm with the API.
- `10.82250/...` identifiers are OSTI DOIs (they redirect to `osti.gov/servlets/purl/<n>`), but `10.82250/17430445` returns 404. Use `dataset_url`.
- Org-only URLs (`github.com/synbiodex`): list repos with `curl -s "https://api.github.com/users/synbiodex/repos?per_page=100"` and match by title.
- Repos can be renamed, deleted or archived. A rename gives a 301 (follow it); a 404 from the API means it is gone or private, so fall back to the paper's data/code availability statement.

Checked: 2026-12-04
