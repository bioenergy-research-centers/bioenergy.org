# Protocols: Bio-Protocol and protocols.io

Both host lab protocols (text, sometimes with small attachments), not data files. Published protocols are free to read. Both use **Crossref** DOIs, not DataCite DOIs, so `api.datacite.org` returns 404 for them. Use Crossref or content negotiation instead.

## Recognize it
8 labeled records (JBEI 6 "Bio-Protocol", CABBI 1 "Bio-Protocol", GLBRC 1 "Protocols.io"). Some records with `repository: null` are protocols too: route by DOI prefix (`10.17504/` protocols.io, `10.21769/` Bio-Protocol).
- Bio-Protocol DOI: `10.21769/BioProtoc.4862` → `https://bio-protocol.org/en/bpdetail?id=4862&type=0` (short form `bio-protocol.org/e4862`).
- protocols.io DOI: `10.17504/protocols.io.dm6gpmr55gzp/v2` → `https://www.protocols.io/view/<slug>-dm6gpmr55gzp/v2`. The DOI suffix need not match the URL slug (`protocols.io.bf9xjr7n` → `.../targeted-proteomic-lc-ms-ms-analysis-n2bvjyeo5vk5/v1`).
- **Label mismatch**: two JBEI records labeled "Bio-Protocol" are protocols.io DOIs.
- **Opaque**: four JBEI "Bio-Protocol" records have `identifier: text:<hash>`, `dataset_url: null`, e.g. `text:36911b179a68` "Protocol for high-throughput chloroform-methanol protein extraction for gram-negative bacteria". These describe methods from the paper in `relatedItem` / `has_related_ids` (e.g. `10.1128/aem.00852-23`). Read that paper's Methods, or search protocols.io by title in a browser.

## Get metadata
- Any DOI, via content negotiation:
  ```
  curl -LH "Accept: application/vnd.citationstyles.csl+json" https://doi.org/10.17504/protocols.io.dm6gpmr55gzp/v2
  ```
- Crossref: `curl -s https://api.crossref.org/works/10.21769/BioProtoc.4862` (title, authors, publisher, links).
- Bio-Protocol articles are also in PubMed Central:
  ```
  curl -s 'https://www.ebi.ac.uk/europepmc/webservices/rest/search?query=DOI:10.21769/BioProtoc.4862&format=json&resultType=lite'
  ```
  gives PMCID `PMC10632168`. Fetch the full text as JATS XML with `curl -s https://www.ebi.ac.uk/europepmc/webservices/rest/PMC10632168/fullTextXML`.

## Download (the protocol text)
- protocols.io: append `.pdf` to the view URL:
  `curl -L -o protocol.pdf 'https://www.protocols.io/view/draft-genome-of-the-switchgrass-head-smut-pathogen-dm6gpmr55gzp/v2.pdf'` (returned `application/pdf`). The HTML page is public, but its JSON-LD carries only summary metadata, not the steps.
- Bio-Protocol: use the Europe PMC full text above. bio-protocol.org returned a bot-check status (468) or timed out for scripts, so direct it to a person's browser.

## Optional tools
- protocols.io API (`https://www.protocols.io/api/v3|v4/protocols/<id>`) **requires a bearer token** even for public protocols. Unauthenticated calls returned `status_code 1218 "Authorization token is not correct"`. A free account can create a token (not tested here).

## Gotchas
- Don't look for data files here. If the user wants data, follow `relatedItem` to the paper and its data-availability statement.
- protocols.io versions (`/v1`, `/v2`) are separate DOIs; keep the one in the record.
- One CBI record with an unlabeled `osti.gov/biblio` URL turned out to be a Bio-Protocol paper (`10.21769/bioprotoc.5214`); see `references/osti.md`.

Checked: 2026-12-04
