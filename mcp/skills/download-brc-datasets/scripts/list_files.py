#!/usr/bin/env python3
"""List (and optionally download) the files behind a dataset DOI or URL.

Supported: Zenodo, Figshare (figshare.com and institutional/publisher portals
such as iastate.figshare.com, acs.figshare.com, Ag Data Commons), Dryad, and
Illinois Data Bank. Standard library only.

Usage:
    python3 list_files.py <doi-or-url> [--download DIR] [--max-bytes N]

Prints JSON: {"repository", "record", "landing", "files": [{name, size, url,
checksum}]}. With --download, files are saved under DIR; any file larger than
--max-bytes (default 500 MB) is refused. Anything unrecognized prints a JSON
error (with the repository guessed from the DOI's redirect or DataCite) and
exits non-zero.

Known limits (checked 2026-12-04):
- Dryad lists files openly, but its file downloads return 401 without an API
  bearer token, so --download stops with an error for Dryad.
- Illinois Data Bank returned 403 to every automated request from our test
  host. The endpoints used here (/datasets/<key>.json, /datafiles/<web_id>/
  download) come from its source code (github.com/medusa-project/databank)
  and were not confirmed live.
- Figshare private links (figshare.com/s/<hash>) have no public API.
"""
import argparse, json, os, re, sys, urllib.error, urllib.parse, urllib.request

UA = "list_files.py (dataset file lister; python-urllib)"
TIMEOUT = 120  # Zenodo and Dryad APIs sometimes take 10-50 s
FIGSHARE = "https://api.figshare.com/v2"


class Fail(Exception):
    pass


def get_json(url, data=None, timeout=TIMEOUT):
    """GET (or POST `data` as JSON) and decode the JSON reply."""
    h = {"User-Agent": UA, "Accept": "application/json"}
    if data is not None:
        data, h["Content-Type"] = json.dumps(data).encode(), "application/json"
    try:
        req = urllib.request.Request(url, data=data, headers=h)
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return json.loads(r.read())
    except urllib.error.HTTPError as e:
        raise Fail(f"HTTP {e.code} from {e.geturl() or url}")


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def location(url):
    """Return the Location of one redirect hop from url, or None. Landing
    pages are often slow or bot-protected, so they are never fetched."""
    req = urllib.request.Request(url, method="HEAD", headers={"User-Agent": UA})
    try:
        urllib.request.build_opener(_NoRedirect).open(req, timeout=TIMEOUT)
    except urllib.error.HTTPError as e:
        if e.code in (301, 302, 303, 307, 308):
            return urllib.parse.urljoin(url, e.headers["Location"])
        raise Fail(f"HTTP {e.code} from {url}")
    return None


def normalize(arg):
    """Return (doi or None, url or None)."""
    s = arg.strip().split("#")[0]
    s = re.sub(r"^(https?://)?(dx\.)?doi\.org/", "", s, flags=re.I)
    s = re.sub(r"^(doi:|(https?://)?zenodo\.org/doi/)", "", s, flags=re.I)
    if s.lower().startswith("dryad."):     # bare forms seen in the GLBRC feed
        s = "10.5061/" + s
    elif s.lower().startswith("zenodo."):
        s = "10.5281/" + s
    if s.startswith("10."):
        return s, None
    if not s.startswith("http"):
        s = "https://" + s
    if "." not in urllib.parse.urlparse(s).netloc:   # e.g. text:f474..., bare numbers
        raise Fail("not a DOI or URL: check has_related_ids, relatedItem, or "
                   "search the repository by title")
    return None, s


# ---------------------------------------------------------------- Zenodo
def zenodo(rec_id):
    d = get_json(f"https://zenodo.org/api/records/{rec_id}")  # concept ids redirect
    files = [{"name": f["key"], "size": f["size"], "url": f["links"]["self"],
              "checksum": f.get("checksum")} for f in d.get("files", [])]
    return "Zenodo", str(d["id"]), d["links"].get("self_html"), files


# ---------------------------------------------------------------- Figshare
def figshare_files(art_id):
    fs = get_json(f"{FIGSHARE}/articles/{art_id}/files?page_size=1000")
    return [{"name": f["name"], "size": f["size"], "url": f["download_url"],
             "checksum": "md5:" + f["computed_md5"] if f.get("computed_md5") else None}
            for f in fs]


def figshare_group(kind, gid):
    arts = get_json(f"{FIGSHARE}/{kind}/{gid}/articles?page_size=1000")
    return [dict(f, name=f"{a['id']}/{f['name']}") for a in arts for f in figshare_files(a["id"])]


def figshare_by_doi(doi):
    bare = re.sub(r"\.v\d+$", "", doi.lower())
    for a in get_json(f"{FIGSHARE}/articles/search", {"doi": doi}):
        if re.sub(r"\.v\d+$", "", a["doi"].lower()) == bare:
            return a["id"]
    return None


def figshare(doi, url):
    if url and "/s/" in urllib.parse.urlparse(url).path:
        raise Fail("Figshare private link (/s/<hash>): no public API; open it in a "
                   "browser or find the published DOI via the related paper")
    if m := re.search(r"figshare\.c\.(\d+)", doi or ""):
        return "Figshare", "collection " + m.group(1), None, figshare_group("collections", m.group(1))
    if m := re.search(r"/projects/[^/]+/(\d+)", url or ""):
        return "Figshare", "project " + m.group(1), url, figshare_group("projects", m.group(1))
    m = re.match(r"10\.6084/m9\.figshare\.(\d+)", doi or "")
    art = m.group(1) if m else (figshare_by_doi(doi) if doi else None)
    if art is None and (m := re.search(r"/articles/.*?/(\d+)(?:/\d+)?/?$", url or "")):
        art = m.group(1)
    if not art:
        raise Fail("could not determine the Figshare article id")
    d = get_json(f"{FIGSHARE}/articles/{art}")
    return "Figshare", str(art), d.get("url_public_html"), figshare_files(art)


# ---------------------------------------------------------------- Dryad
def dryad(doi):
    base = "https://datadryad.org"
    enc = urllib.parse.quote("doi:" + doi, safe="")
    d = get_json(f"{base}/api/v2/datasets/{enc}")
    if "_links" not in d:
        raise Fail(f"Dryad: {d.get('message') or d.get('error') or 'no record'}")
    nxt, files = d["_links"]["stash:version"]["href"] + "/files", []
    while nxt:
        page = get_json(base + nxt)
        for f in page.get("_embedded", {}).get("stash:files", []):
            files.append({"name": f["path"], "size": f["size"],
                          "url": base + f["_links"]["stash:download"]["href"],
                          "checksum": f"{f.get('digestType')}:{f['digest']}" if f.get("digest") else None})
        nxt = page.get("_links", {}).get("next", {}).get("href")
    return "Dryad", d["identifier"], f"{base}/dataset/{d['identifier']}", files


# ---------------------------------------------------------------- Illinois Data Bank
def illinois(key):
    base = "https://databank.illinois.edu"
    landing = f"{base}/datasets/{key}"
    try:
        d = get_json(landing + ".json")
    except Fail as e:
        raise Fail(f"Illinois Data Bank: {e}; open {landing} in a browser")
    files = [{"name": f["binary_name"], "size": f.get("binary_size"),
              "url": f"{base}/datafiles/{f['web_id']}/download", "checksum": None}
             for f in d.get("datafiles", [])]
    return "Illinois Data Bank", key, landing, files


# ---------------------------------------------------------------- dispatch
def identify(doi, url):
    if doi:
        if m := re.match(r"10\.5281/zenodo\.(\d+)$", doi, re.I):
            return zenodo(m.group(1))
        if re.match(r"10\.5061/dryad\.", doi, re.I):
            return dryad(doi)
        if m := re.match(r"10\.13012/B2(IDB-\d+)", doi, re.I):
            return illinois(m.group(1).upper())
        if re.match(r"10\.6084/m9\.figshare\.", doi, re.I):
            return figshare(doi, None)
        try:
            url = location("https://doi.org/" + doi)
        except Fail as e:
            raise Fail(f"DOI {doi} does not resolve at doi.org ({e})")
    host, path = urllib.parse.urlparse(url).netloc.lower(), urllib.parse.unquote(url)
    if host.endswith("zenodo.org") and (m := re.search(r"/records?/(\d+)", url)):
        return zenodo(m.group(1))
    if host.endswith("datadryad.org"):
        for _ in range(3):                       # private-share link -> landing/show?id=doi:...
            if "/share/" not in path or not (url := location(url)):
                break
            path = urllib.parse.unquote(url)
        if m := re.search(r"doi:(10\.[^&?#\s]+)", path):
            return dryad(doi or m.group(1))
    if host.endswith("databank.illinois.edu") and (m := re.search(r"(IDB-\d+)", url)):
        return illinois(m.group(1))
    if "figshare" in host or (doi and figshare_by_doi(doi)):  # incl. portals on own domains
        return figshare(doi, url)
    raise Fail("unsupported repository", url)


def guess_repo(doi, url):
    """Best-effort name for an unsupported record: DataCite publisher, else host.
    (DataCite only knows DataCite DOIs; Crossref DOIs such as journal SI fall
    back to the landing host.)"""
    if doi:
        try:
            a = get_json("https://api.datacite.org/dois/" + doi, timeout=15)["data"]["attributes"]
            return a.get("publisher"), a.get("url") or url
        except Exception:
            pass
    return urllib.parse.urlparse(url or "").netloc or None, url


def safe_path(root, name):
    # Drop empty, "." and ".." segments, and neutralize ":" (a Windows drive or stream).
    parts = [p.replace(":", "_") for p in re.split(r"[\\/]", name) if p not in ("", ".", "..")]
    return os.path.join(root, *parts) if parts else None


def download(files, root, max_bytes):
    for f in files:
        dest, size = safe_path(root, f["name"]), f.get("size") or 0
        if not dest or size > max_bytes:
            f["status"] = f"skipped: {size} bytes > --max-bytes {max_bytes}" if dest else "skipped: bad name"
            continue
        os.makedirs(os.path.dirname(dest), exist_ok=True)
        req = urllib.request.Request(f["url"], headers={"User-Agent": UA})
        got = 0
        try:
            with urllib.request.urlopen(req, timeout=TIMEOUT) as r, open(dest, "wb") as out:
                while chunk := r.read(1 << 20):
                    got += len(chunk)
                    if got > max_bytes:
                        raise Fail(f"exceeded --max-bytes {max_bytes} while streaming")
                    out.write(chunk)
            f["status"], f["path"] = "downloaded", dest
        except (Fail, OSError) as e:
            if os.path.exists(dest):
                os.remove(dest)
            f["status"] = f"failed: {e}"


def main():
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("target", help="DOI (10.x/..., doi:..., https://doi.org/...) or landing URL")
    ap.add_argument("--download", metavar="DIR", help="download files into DIR")
    ap.add_argument("--max-bytes", type=int, default=500 * 1024 ** 2,
                    help="refuse any single file larger than this (default 500 MB)")
    a = ap.parse_args()
    doi = url = None
    try:
        doi, url = normalize(a.target)
        repo, rec, landing, files = identify(doi, url)
    except Fail as e:
        out = {"error": str(e.args[0]), "input": a.target}
        if e.args[0] == "unsupported repository":
            out["guessed_repository"], out["landing"] = guess_repo(doi, e.args[1])
        print(json.dumps(out, indent=2))
        return 2
    except OSError as e:  # URLError, timeouts
        print(json.dumps({"error": f"network error: {e}", "input": a.target}, indent=2))
        return 2
    result = {"repository": repo, "record": rec, "landing": landing, "files": files}
    if a.download:
        if repo == "Dryad":
            result["error"] = ("Dryad file downloads require an API bearer token (HTTP 401 "
                               "without one); download from the landing page in a browser")
        else:
            download(files, a.download, a.max_bytes)
    print(json.dumps(result, indent=2))
    return 1 if "error" in result or any(f.get("status", "").startswith("failed") for f in files) else 0


if __name__ == "__main__":
    sys.exit(main())
