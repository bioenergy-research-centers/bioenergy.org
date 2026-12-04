# JGI family (Data Portal, Genome Portal, GOLD, MycoCosm, Phytozome)

The DOE Joint Genome Institute hosts the sequencing reads, assemblies, annotations and (via IMG) metagenomes produced for BRC proposals. Metadata is public. Downloads from the Data Portal and Phytozome need a free JGI account (JGI SSO), and some Data Portal files sit on tape and must be restored first.

**Access warning:** on the check date every `*.jgi.doe.gov` host (data, files, genome, img, gold, gold-ws, mycocosm, phytozome-next) answered plain `curl` with a Cloudflare bot challenge (HTTP 403, "Just a moment..."). No JGI endpoint below could be run from a script. Don't try to get around the challenge. Use a browser for JGI pages, use the open mirrors listed under "Get metadata" (NCBI, Crossref/OSTI), or have the user download with their JGI login.

## Recognize it
Current feeds hold 84 JGI-family records: Genome Portal 41, Data Portal 33, GOLD 8, MycoCosm 1 and Phytozome 1. The label often doesn't match the URL, so classify by `dataset_url`/`identifier`:
- `data.jgi.doe.gov/search?datasets=OTHER_AP-1282261`: Data Portal; the number is a JGI project/analysis id (CABBI).
- Bare numbers as `identifier` with `dataset_url: null` (GLBRC, e.g. `1051031`, `1454838`, `503249`): JGI project or proposal ids. The type is not stated, so search both.
- `10.46936/10.25585/6000xxxx` (GLBRC identifiers; also in `has_related_ids`): an OSTI **award DOI for a JGI proposal**, not a dataset.
- `genome.jgi.doe.gov/<Portal>/<Portal>.home.html` or `.info.html`, `genome.jgi.doe.gov/portal/<Portal>/…`, `genome.jgi-psf.org/…`: old Genome Portal.
- `mycocosm.jgi.doe.gov/<Portal>` (e.g. `Penbre1`, `Neocon1`): MycoCosm fungal genomes. Many carry the "JGI Genome Portal" label.
- `phytozome-next.jgi.doe.gov/info/<Genus_v#_#>` (e.g. `Msinensis_v7_1`, `Pvirgatum_v5_1`); the older form is `phytozome.jgi.doe.gov/pz/portal.html#!info?alias=Org_Sbicolor`.
- `img.jgi.doe.gov/cgi-bin/m|mer/main.cgi?section=TaxonDetail&taxon_oid=3300000145`: IMG/M genome or metagenome. A 10-digit `taxon_oid` (`33000…` metagenomes, `2…` isolates) also appears bare or as "Taxon Object ID 3300002523" in `has_related_ids`.
- GOLD ids: `Gs0142514` (`gold.jgi.doe.gov/studies?id=…`), `Gc01746`, `Gi0021863` (`gold.jgi.doe.gov/project?id=…`), `Gm00278`, `Gb0051458…`, and `Gp0586831` (seen in NCBI). Gs is a study and Gp a sequencing project (Ga is an analysis project). Gc/Gi/Gm/Gb are older GOLD id forms (prefix meanings not re-checked here).
- `has_related_ids` strings such as `"Project ID: 1126255"`, `"Proposal ID: 503004"`, `"project ID 1036230"`: JGI sequencing-project and proposal numbers. Strip the label and keep the number.
- Check `bibliographicCitation`: for some GLBRC records it holds the only concrete link (`data.jgi.doe.gov/search?...expanded=OTHER_AP-1317813`), with the analysis-project id.
- Opaque ids (`text:f474419dc65f`) or generic URLs (`http://jgi.doe.gov`, `https://img.jgi.doe.gov/`, `http://genome.jgi.doe.gov/`, `perma.cc/…`): the record doesn't say where the data is. Use `has_related_ids` (IMG taxon ids, project or proposal ids, INSDC accessions) and the paper in `relatedItem`.

## Get metadata and file lists
Verified, no login (runs outside Cloudflare):
```
# INSDC copies: many JGI genomes are mirrored at NCBI/ENA; has_related_ids often carries WGS/PRJNA/SAMN ids
curl -s "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=bioproject&term=PRJNA970850&retmode=json"
curl -s "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=bioproject&id=970850" | grep -i -E "jgi|gold"
#   -> gold.jgi.doe.gov/project?id=Gp0586831 and genome.jgi.doe.gov/portal/lookup?keyName=jgiProjectId&keyValue=1289921...
# JGI proposal DOI -> proposal number and portal short name
curl -s https://api.crossref.org/works/10.46936/10.25585/60001026      # type "grant", award "1338", "Sorghum GENCODE Project"
curl -sL https://doi.org/10.46936/10.25585/60001026                    # OSTI page lists Site Award URL .../portal/SorGENProject/...
```
JGI Data Portal API (from the published OpenAPI spec at `https://files.jgi.doe.gov/apidoc/`; **not run**, because curl is blocked):
- `GET https://files.jgi.doe.gov/search/?q=<text|id>&p=<page>&x=<per_page>&api_version=2`: organisms and files with `file_status`. Also `/mycocosm_file_list/?organism=<Portal>`, `/phytozome_file_list/?organism=…`, `/img_file_list/?img_taxon_oid=…`. The spec applies a Bearer header globally, but anonymous search may work in a browser.
- `POST /request_archived_files/` (header `Authorization: Bearer <JGI session token>`, body `ids`) restores tape files. Track it with `/request_archived_files/requests/{request_id}`.
- Downloads are served by a separate host (`files-download.jgi.doe.gov`, per the spec) with the same session token `(unverified)`.

## Download
- **Data Portal** (`data.jgi.doe.gov`): log in with a JGI account, search by project id, proposal id or organism, select files, then download (small selections as a zip; large ones by email link or Globus). Files marked archived/purged must be **restored** first; restores take hours to days and send an email when done `(unverified)`.
- **Phytozome**: genome pages are public; file downloads need a JGI login (via the Data Portal or the Phytozome "Download" link) `(unverified)`.
- **MycoCosm**: browse at `mycocosm.jgi.doe.gov/<Portal>`; download files through the Data Portal (`mycocosm_file_list`) with a login `(unverified)`.
- **IMG/M**: open the `taxon_oid` page in a browser. Bulk data is again through the Data Portal with a login `(unverified)`.
- **Bulk**: Globus transfer from the Data Portal for large selections (Globus account needed) `(unverified)`.
- **No login needed**: if the record lists INSDC accessions (WGS `MSFM00000000`, `JABWAI000000000`, `PRJNA…`, `SRP…`), fetch those from NCBI/ENA instead (see `references/ncbi.md` and `references/ena.md`). These often contain the assembly or reads but not JGI's annotation files.

## Moving off the deprecated Genome Portal
`genome.jgi.doe.gov` is being retired in favour of the Data Portal (schema note). Use the portal short name in the old URL:
- Fungal (`Aspcam1`, `Theau2`, `Xylariales`): open `https://mycocosm.jgi.doe.gov/<Portal>`, or search the Data Portal for that name.
- Plant (`Orysatspilot…`, `Org_Sbicolor`): look up the organism on `phytozome-next.jgi.doe.gov`.
- Project/proposal portals (`RNAofexinplants`, `SorGENProject`): search the Data Portal by the portal name, or by the proposal/project number from `has_related_ids` or the award DOI.
- `genome.jgi-psf.org/annotator/...` (e.g. `pDb=Selmo1`): an old annotation tool; use the MycoCosm/Phytozome organism page.
These mappings follow JGI naming conventions and were not checked live (Cloudflare).

## Optional tools
- Globus CLI (`pip install globus-cli`) for Data Portal Globus transfers `(not run here)`.
- GOLD has a web-service API (`gold-ws.jgi.doe.gov`) that needs a token `(unverified; curl also blocked)`. For metadata, prefer the NCBI BioProject cross-links above.

## Gotchas
- Cloudflare blocks scripted access to all JGI hosts; give the user browser links.
- Feed label ≠ portal: 41 "Genome Portal" records point to genome., img., mycocosm. and phytozome hosts, and both CABBI "Genome Portal" records point to data.jgi.doe.gov. One "JGI Data Portal" record points to `switchgrassgenomics.org`, and one to a CTAB protocol page on `my.jgi.doe.gov`.
- JGI ids don't line up across systems: for Penicillium biforme, the feed's related id `1289827` differs from the `jgiProjectId 1289921` in NCBI's link. Expect separate sequencing-project and analysis-project numbers, and try each.
- A proposal (`Proposal ID`, award DOI) covers many projects. Narrow it by organism or title.
- Don't search NCBI by a bare JGI number: `1317813` matched an unrelated BioProject (`PRJNA1317813`). JGI deposits public copies at NCBI, often one BioProject per sample. When `has_related_ids` has no INSDC accession, an SRA title search (`esearch db=sra term="<organism or project title>"`) found candidate JGI runs in the trial, but confirm the match (submitter JGI, same organism and proposal) before offering them.
- A bare IMG `taxon_oid` (`3300017790`) with no INSDC ids has no confirmed public route outside JGI's blocked hosts: give the user the IMG link for a browser session with a JGI login.
- `http://genomesonline.org/…` (GOLD's old domain) appears as an identifier. Use the GOLD ids in `has_related_ids`.

Checked: 2026-12-04
