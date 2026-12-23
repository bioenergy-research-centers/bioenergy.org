# Does drought affect conversion, or only yield?

A worked example that sets three Bioenergy Research Centers' measurements of the same
question side by side, and ends on the experiment that would settle it.

Drought reduces biomass yield. Whether it also changes how that biomass converts to fuel is a
separate question. GLBRC reported switchgrass fermentation inhibited. JBEI reported sorghum
making *more* fuel molecule per gram. CABBI reported oilcane unchanged. No two used the same
pretreatment chemistry or the same fermentation organism, so the set cannot separate the crop
effect from the process effect.

All of the data is real. The illustrated version, which carries the prompt behind each step
alongside the notebook cell that answered it, is at
<https://bioenergy.org/use-cases/drought-and-fuel>.

## Files

| Path | What it is |
|---|---|
| `drought_and_fuel.ipynb` | The notebook |
| `data/published/` | Where the downloaded files go, with their [sources and licenses](data/published/README.md) |
| `drought_and_fuel.json` | The combined results. The notebook writes this file and the web page reads it. |
| `mcp_session.json` | The MCP searches shown on the web page, and what they returned on 2026-12-23 |

## Run it

```bash
pip install notebook pandas matplotlib pdfplumber
```

```bash
jupyter notebook drought_and_fuel.ipynb
```

**Get the two datasets first.** Unlike the other examples here, this notebook cannot download
them: the Illinois Data Bank and the publisher both serve files to people rather than to
scripts. The first cell names each file it wants and where it lives, and
[`data/published/README.md`](data/published/README.md) has the full details. About 570 KB in
all, fetched in a browser once.

## Gather the data yourself

[Connect your assistant to the MCP server](https://bioenergy.org/mcp-docs), then ask:

> Use the Bioenergy.org tools to find studies that grew a bioenergy crop under drought and then measured how well the biomass converted to fuel — sugar release, fermentation, ethanol or another fuel molecule. I want more than one crop and more than one research center. For each, tell me the crop, the pretreatment, the microbe, and what happened to conversion. Save what you can into its own folder under data/published with a README recording the source and license, and tell me which ones I have to fetch myself.

Results can differ from the ones here as the catalog grows and as assistants vary. Check the
source and license of whatever yours saves.

## What this example opens up

The three studies report three different outcomes, but they are not comparable in the way you
would need to explain the difference: each crop met a different chemistry and a different
fermentation organism. Six of the nine crop-and-pretreatment combinations in the grid are
open. The notebook ends by naming the design that would close them — one drought-stressed
feedstock through all three pretreatments, fermented by a single organism, with soluble sugar
measured going in.

An empty cell here means "not found in Bioenergy.org". Some of that work may exist under
wording the search did not match, which is worth checking first.
