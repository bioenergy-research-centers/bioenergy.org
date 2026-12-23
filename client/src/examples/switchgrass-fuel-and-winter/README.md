# Which switchgrass makes cheap fuel and survives the winter?

A worked example that joins data from two Bioenergy Research Centers. One study, cataloged by JBEI, recorded where hundreds of switchgrass plants came from, how much they grew in three test gardens, and whether they lived through a northern winter. Another, cataloged by CBI, estimated the price of fuel made from 84 of the plants. All of the data is real.

The illustrated version is at <https://bioenergy.org/use-cases/switchgrass-fuel-and-winter>.

## Files

| Path | What it is |
|---|---|
| `switchgrass_fuel_and_winter.ipynb` | The notebook |
| `data/published/` | Where the downloaded files go, with their [sources and licenses](data/published/README.md) |
| `switchgrass_fuel_and_winter.json` | The combined results. The notebook writes this file and the web page reads it. |
| `mcp_session.json` | The MCP searches shown on the web page, and what they returned on 2026-12-23 |

## Run it

```bash
pip install notebook requests pandas matplotlib openpyxl rdata scikit-learn
```

```bash
jupyter notebook switchgrass_fuel_and_winter.ipynb
```

The first run downloads three files, about 210 KB in all.

## Gather the data yourself

[Connect your assistant to the MCP server](https://bioenergy.org/mcp-docs), then ask:

> Use the Bioenergy.org tools to find open field data on many kinds of switchgrass: where each plant came from, its yield, and whether it survived the winter. Then look for a second study of the same plants that estimates fuel cost. Save each study in its own folder in data/published, with a README that says where each file came from and its license.

Results can differ from the ones here as the catalog grows and as assistants vary. Check the source and license of whatever yours saves.
