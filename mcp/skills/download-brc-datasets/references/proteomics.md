# Proteomics repositories (ProteomeXchange: PRIDE, MassIVE, jPOST, iProX, Panorama Public, PeptideAtlas)

Mass-spectrometry datasets: raw files, peak lists, search results and Skyline documents. Most are ProteomeXchange (PX) members, so a `PXD` accession works from any of them. Metadata is public everywhere. Downloads are anonymous for public data, except older non-public Panorama folders.

## Start here: ProteomeXchange (any PXD)
ProteomeCentral tells you which repository hosts a PXD (`datasetSummary.hostingRepository`), plus its FTP/landing links and often the full file list:
```
curl -s https://proteomecentral.proteomexchange.org/api/proxi/v0.1/datasets/PXD049389
#  .title, .datasetSummary.hostingRepository ("PRIDE"), .fullDatasetLinks[] (FTP location, project URI),
#  .datasetFiles[].value (per-file ftp:// URIs; can be empty, e.g. for jPOST and some MassIVE-hosted PXDs)
```
(`/cgi/GetDataset?ID=<PXD>&outputMode=json` redirects here.) List by repository: `.../api/proxi/v0.1/datasets?pageSize=3&repository=iProX`.

## Recognize it
In the current feeds: 46 PRIDE, 18 MassIVE, 13 PanoramaPublic and 3 PeptideAtlas records. There are 0 jPOST and 0 iProX records.
- PRIDE: `PXD\d{6}` as `identifier` (CABBI/GLBRC), or `https://www.ebi.ac.uk/pride/archive/projects/PXD049389`, or DOI `10.6019/PXD…` (JBEI). One legacy numeric id: `…/projects/17168`.
- MassIVE: `MSV\d{9}`, `…/ProteoSAFe/dataset.jsp?accession=MSV000094089`, `…/static/massive.jsp?accession=…`, DOI `10.25345/C5…` (resolves to `dataset.jsp?accession=MSV…`), or a task hash `dataset.jsp?task=3349af89…` (that page names `MSV000096316`). Many MassIVE records are **GNPS metabolomics**, not proteomics.
- Panorama Public: `https://panoramaweb.org/<short-name>.url`, `…/labkey/project/JBEI/…`, or `goo.gl` short links.
- PeptideAtlas: `PASS\d{5}` (e.g. `PASS00294`, `PASS00906`, `PASS00908`).
- jPOST: `JPST\d{6}` (example JPST000200 = PXD005159). iProX: `IPX\d{10}` (example IPX0018707000 = PXD082106).
- Check `has_related_ids` for a PXD/MSV/PASS. Panorama and PRIDE records often cross-reference each other.

## PRIDE (EBI)
```
curl -s https://www.ebi.ac.uk/pride/ws/archive/v3/projects/PXD049389            # metadata (v2 path also works)
curl -s https://www.ebi.ac.uk/pride/ws/archive/v3/projects/PXD049389/files/count # 18
curl -s https://www.ebi.ac.uk/pride/ws/archive/v3/projects/PXD049389/files/all   # fileName, fileSizeBytes, fileCategory.value, publicFileLocations[] (FTP + Aspera)
curl -s "https://www.ebi.ac.uk/pride/ws/archive/v3/search/projects?keyword=dehydroshikimate&pageSize=3"
```
Paged files: `.../files?pageSize=100&page=0`. Older projects have empty `checksum` fields (0 of 24 for PXD001795). For PRIDE-generated `.gz` files under `generated/`, `fileSizeBytes` is the uncompressed size (3,869,323 listed vs 503,277 on the server), so take real sizes from `curl -sI` `Content-Length`. Download over FTP or the same path over HTTPS: `ftp://ftp.pride.ebi.ac.uk/pride/data/archive/2024/10/PXD049389/` = `https://ftp.pride.ebi.ac.uk/pride/data/archive/2024/10/PXD049389/<file>` (HTTPS range GET works). For bulk, use Aspera (`prd_ascp@fasp.ebi.ac.uk:pride/data/archive/...`, needs `ascp`, not run here).

## MassIVE (UCSD)
```
curl -s https://massive.ucsd.edu/ProteoSAFe/proxi/v0.1/datasets/MSV000094089   # title, datasetLink[] incl. FTP location
curl -s "https://datasetcache.gnps2.org/datasette/database/filename.csv?dataset__exact=MSV000094089&_size=max"  # file list with sizes (GNPS2 cache)
```
Use `_size=max` (the server caps it; 65 rows came back in one page here) and follow `next` in the `.json` form if present; `_size=50` silently cuts at 50. The cache has no checksums, and it can list the same runs under both `ccms_peak/` and `peak/`, so dedupe before summing sizes. The MassIVE PROXI response is ISO-8859-1 encoded, so decode it as latin-1 (it is not valid UTF-8). FTP paths carry a volume prefix: take the exact path from `datasetLink`, e.g. `ftp://massive.ucsd.edu/v07/MSV000094089`, not `ftp://massive.ucsd.edu/MSV000094089`. ProteomeCentral may give the same path on `massive-ftp.ucsd.edu`. The FTP was not usable from the test hosts (port 21 timeout once, `421` refusal another time) `(unverified)`. The HTTPS single-file endpoint `…/ProteoSAFe/DownloadResultFile?file=f.<MSV>/<path>&forceDownload=true` returned HTTP 429 in every test, so no scripted download route was confirmed. Give the user the FTP path for a desktop FTP client, plus the dataset page. Human page: `https://massive.ucsd.edu/ProteoSAFe/dataset.jsp?accession=<MSV>`.

## jPOST
```
curl -s https://repository.jpostdb.org/xml/JPST000200.0.xml   # Project pxid/doi, <File name=… type=raw>
```
Anonymous FTP: `ftp://ftp.jpostdb.org/JPST000200/` (listing verified). Page: `https://repository.jpostdb.org/entry/JPST000200`.

## iProX
Public files are listed in the ProteomeCentral record (`datasetFiles`) as `http://download.iprox.org/IPX…/IPX…/<file>`. A range GET on one public file returned 206 with **no login** and no Aspera. This was a single observation, and the schema says iProX needs a login plus the IBM Aspera Connect client, so expect that for private or large data. iProX PROXI: `https://www.iprox.cn/proxi/datasets/PXD082106?resultType=full`.

## Panorama Public (panoramaweb.org, LabKey)
- `<name>.url` short links redirect to `…/Panorama Public/<year>/<folder>/project-begin.view` (the `Location` may be relative and end in `begin.view?`). Follow the redirect with `curl -sI`.
- File listing (JSON) for public folders: `https://panoramaweb.org/_webdav/Panorama%20Public/<year>/<folder>/@files/?method=JSON` (`.files[]` has `text`, `href`, `size`, `collection`). Recurse into subfolders (`RawFiles/`, …). Download with a GET on `https://panoramaweb.org` + `href` (verified with a range GET). WebDAV `PROPFIND` returned 401 anonymously, so use `?method=JSON`.
- Older JBEI folders (`/labkey/project/JBEI/…`, and both `goo.gl` targets) are **not** under Panorama Public. They show a Sign In page or 404 anonymously. Look for a PXD in `has_related_ids`/paper and use PRIDE or ProteomeCentral instead.

## PeptideAtlas (PASS)
- Working metadata page: `https://db.systemsbiology.net/sbeams/cgi/PeptideAtlas/PASS_View?identifier=PASS00294`. It shows the title, submitter, file listing, and the **per-dataset FTP username/password** for `ftp.peptideatlas.org`. Read the credentials from that page and don't hard-code them. The FTP itself was not tested `(unverified)`.
- `http://www.peptideatlas.org/PASS/<id>` (feed URLs) redirected but never served content, and `db.systemsbiology.net/sashimi/repository/PASS00908` returns 404.

## Optional tools
- `ppx` (pip; PRIDE/MassIVE file listing and download) `(not run here)`.
- `pridepy` (pip; PRIDE client with FTP/Aspera/Globus) `(not run here)`.
- IBM Aspera `ascp` for PRIDE/iProX bulk transfers `(not run here)`. It is heavy and needs a separate install.

## Gotchas
- Repository label ≠ host. One JBEI "PRIDE" record points to `http://fgcz-atproteome.unizh.ch/index.php` (pep2pro, Arabidopsis), which is dead. The `uzh.ch` host now redirects to `https://www.pep2pro.org/`, and the data there was not checked. One JBEI "MassIVE" `dataset_url` is a task hash, not an MSV.
- PRIDE legacy numeric ids (`17168`, `17169`, `17170`) return 404 on the v3 API. The web page loads (it is a single-page app). Fall back to the paper in `relatedItem`.
- `has_related_ids` can list a *different* PXD than the URL (e.g. record `PXD062361` lists `PXD059132`, and both share one title). Treat both as candidates.
- `goo.gl` links still redirected on the check date, but Google has been retiring them. If one dies, search panoramaweb.org by title.
- Rate limits: panoramaweb.org and massive.ucsd.edu both returned HTTP 429, once after only two requests a minute apart (other agents may share your IP). Wait at least 60 s after a 429 and make one retry, then report the access path instead.
- Prefer the PX record over the repository UI for "which files exist". Each file's `ftp://` URI is listed there.

Checked: 2026-12-04
