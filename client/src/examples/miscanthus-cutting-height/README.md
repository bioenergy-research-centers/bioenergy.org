# How much miscanthus is left in the field?

A worked example that goes from a question to a result: an AI assistant finds published data through the Bioenergy.org MCP server and saves it in folders, and a Jupyter notebook compares it with a field of your own.

The illustrated version is at <https://bioenergy.org/use-cases/miscanthus-cutting-height>.

## Files

| Path | What it is |
|---|---|
| `miscanthus_cutting_height.ipynb` | The notebook |
| `data/published/` | Published measurements, with their [source and license](data/published/README.md) |
| `data/my_field/stubble_heights_MADE_UP.csv` | **Made-up** stubble heights. Replace them with your own. |
| `miscanthus_cutting_height.json` | The combined results. The notebook writes this file and the web page reads it. |
| `mcp_session.json` | The MCP searches shown on the web page, and what they returned on 2026-12-23 |

## Run it

```bash
pip install notebook requests pandas matplotlib openpyxl
```

```bash
jupyter notebook miscanthus_cutting_height.ipynb
```

To use your own field, make a CSV file with the columns `field` and `stem_height` (in cm), one row per stem, and point `MY_FIELD` in the notebook at it.

## Gather the data yourself

[Connect your assistant to the MCP server](https://bioenergy.org/mcp-docs), then ask:

> Use the Bioenergy.org tools to find open data on how cutting height affects miscanthus yield. Save the data files in data/published, with a README that says where each file came from and its license.

Results can differ from the ones here as the catalog grows and as assistants vary. Check the source and license of whatever yours saves.
