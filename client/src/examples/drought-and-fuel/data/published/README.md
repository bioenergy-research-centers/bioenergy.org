# Published data

The notebook reads these files here. They belong to their authors, so they are not kept in
this repository — and unlike the other examples, **the notebook cannot download them for
you**. Both repositories serve files to people rather than to scripts, so fetch each one in a
browser.

## `sorghum/`

Six sorghum cultivars under three irrigation regimes at two California field stations, with
the statistics for every step from field to fuel molecule.

| | |
|---|---|
| **Found through** | Bioenergy.org record [`JBEI_https://doi.org/10.1021/acssuschemeng.4c05826`](https://bioenergy.org/datasets/JBEI_https%3A%2F%2Fdoi.org%2F10.1021%2Facssuschemeng.4c05826) |
| **Paper** | Dalton, J. C., Huntington, T., Pidatala, V., et al. (2024). *ACS Sustainable Chemistry & Engineering*, 12(42), 15613–15622. <https://doi.org/10.1021/acssuschemeng.4c05826> |
| **Download from** | The paper's page, under *Supporting Information*. A copy of the accepted manuscript is also at [OSTI 2476947](https://www.osti.gov/biblio/2476947). |
| **License** | CC BY 4.0, stated on the paper's page |

| File | What it holds | SHA-256 |
|---|---|---|
| `sc4c05826_si_001.pdf` | Table S1, the analysis of variance for biomass, glucose, xylose and bisabolene yields; Table S2, the forage analysis of all 36 cultivar, irrigation and site combinations | `0d8e382dc3b952a72e976ba5b6cacae37f34d0811a6fc37918f73a51fe490c53` |

The notebook reads both tables out of the PDF with `pdfplumber`. Table S2 prints each of its
eleven columns as an average followed by a standard error; the notebook keeps the averages.

## `oilcane/`

One oilcane line, irrigated and rainfed, followed from the field through pressing,
pretreatment, enzymes and two fermentations.

| | |
|---|---|
| **Found through** | Bioenergy.org record [`CABBI_10.13012/B2IDB-6728019_V1`](https://bioenergy.org/datasets/CABBI_10.13012%2FB2IDB-6728019_V1) |
| **Paper** | Deshavath, N. N., Kannan, B., Liu, H., et al. (2025). *Fuel*, 384, 134254. <https://doi.org/10.1016/j.fuel.2024.134254> |
| **Download from** | <https://doi.org/10.13012/B2IDB-6728019_V1> — the Illinois Data Bank blocks automated requests, so use a browser. "Download All Files" gives a zip of all 17. |
| **License** | CC BY 4.0 |

The notebook reads five of the files:

| File | What it holds |
|---|---|
| `Fig1_NonIrrigationImpactSugar.csv` | Fructose, glucose, sucrose and total sugar in the pressed juice |
| `Fig2a_IR-OCSugarYield.csv`, `Fig2b_NIR-OCSugarYield.csv` | Sugar released from the bagasse over the enzyme run, at five solid loadings |
| `Table1_OilcaneCompositionalAnalysis.csv` | Composition of raw and pretreated bagasse |
| `Table3_JuiceFermentationProfiles.csv`, `Table4_HydrolysateFermentationProfiles.csv` | Ethanol titer, yield and efficiency from the juice and from the bagasse |

The two `Fig2` files carry a title line above their headings. In `Table1`, the first block of
rows is the pretreatment liquor and has no raw-bagasse figures; the solids come after it.

## The third study

The switchgrass record this example cites,
[`GLBRC_10.5061/dryad.qnk98sfps`](https://bioenergy.org/datasets/GLBRC_10.5061%2Fdryad.qnk98sfps),
is on Dryad at <https://doi.org/10.5061/dryad.qnk98sfps> under CC0. Nothing here reads it: the
page and the notebook use only what its Bioenergy.org record and its paper state. If you want
to take this further, that is the first file to fetch.
