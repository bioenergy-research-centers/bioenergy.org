# Published data

The notebook downloads these files here. They are not kept in this repository.

## `switchgrass_panel/`

Origins, genetic groups, yields and winter survival.

| | |
|---|---|
| **Found through** | Bioenergy.org record [`JBEI_https://github.com/Alice-MacQueen/switchgrassGWAS`](https://bioenergy.org/datasets/JBEI_https%3A%2F%2Fgithub.com%2FAlice-MacQueen%2FswitchgrassGWAS) |
| **Paper** | Lovell, J. T., MacQueen, A. H., Mamidi, S., et al. (2021). *Nature*, 590, 438–444. <https://doi.org/10.1038/s41586-020-03127-1> |
| **Downloaded from** | [`Alice-MacQueen/switchgrassGWAS`](https://github.com/Alice-MacQueen/switchgrassGWAS/tree/33264dc7ba0b54aff031620af171aeedb4d8a82d/data), commit `33264dc` |
| **License** | GPL, version 2 or later, from the R package's `DESCRIPTION` file |

| File | What it holds | SHA-256 |
|---|---|---|
| `pvdiv_phenotypes.rda` | Climate of origin, winter survival, and dry weight in grams per plant in the Texas, Missouri and Michigan test gardens in 2019 | `9f5aa13347dd7273542cf1030e20f268f4bc1eb40374dbc51b090d755fdd50fa` |
| `pvdiv_metadata.rda` | Genetic group, and where each plant came from | `53c5de6fa85565f3fd3ef5dc9baee8b47424a1a25effce9924101ec9afc22a06` |

The package's [data.R](https://github.com/Alice-MacQueen/switchgrassGWAS/blob/33264dc7ba0b54aff031620af171aeedb4d8a82d/R/data.R) describes every column. The unit of dry weight comes from the paper's supplementary data description.

## `switchgrass_fuel/`

Estimated commercial yield and ethanol price for 84 plants.

| | |
|---|---|
| **Found through** | Bioenergy.org record [`CBI_https://www.osti.gov/biblio/2217356`](https://bioenergy.org/datasets/CBI_https%3A%2F%2Fwww.osti.gov%2Fbiblio%2F2217356) |
| **Data** | <https://doi.org/10.25983/2217356> |
| **Paper** | Happs, R. M., Hanes, R. J., Bartling, A. W., et al. (2024). *ACS Sustainable Chemistry & Engineering*, 12(5), 1897–1910. <https://doi.org/10.1021/acssuschemeng.3c05770> |
| **Downloaded from** | [CBI's LabKey server](https://labkey.ornl.gov/labkey/CBI/Field/PUBLIC_DATA/84_switchgrass_variants/project-begin.view?) at Oak Ridge National Laboratory |
| **License** | None stated with the data. The paper is CC BY 4.0. |

| File | What it holds | SHA-256 |
|---|---|---|
| `Happs_2023_SWG Composition Yield for selected genotypes.xlsx` | Yield, composition and modeled fuel price for each plant. The first row under the headings holds the units. | `76ecfd8ab8d819ba2cf666d6cb2f8334bd9f89aa57c985af70bd309fe87b5a42` |
