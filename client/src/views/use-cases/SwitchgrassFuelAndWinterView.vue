<script setup>
import { computed, ref } from 'vue';
import HeaderView from '@/views/HeaderView.vue';
import CenterCounts from '@/components/use-cases/CenterCounts.vue';
import GardenPicker from '@/components/use-cases/GardenPicker.vue';
import GroupKey from '@/components/use-cases/GroupKey.vue';
import NotebookActions from '@/components/use-cases/NotebookActions.vue';
import NotebookCell from '@/components/use-cases/NotebookCell.vue';
import ScatterPlot from '@/components/use-cases/ScatterPlot.vue';
import StudySource from '@/components/use-cases/StudySource.vue';
import SwitchgrassMap from '@/components/use-cases/SwitchgrassMap.vue';
import { useStepView } from '@/composables/useStepView';
import { parseNotebook } from '@/utils/notebook';
import { GARDENS, GROUP_COLORS, plantList } from '@/utils/switchgrass';
import data from '@/examples/switchgrass-fuel-and-winter/switchgrass_fuel_and_winter.json';
import session from '@/examples/switchgrass-fuel-and-winter/mcp_session.json';
import notebookText from '@/examples/switchgrass-fuel-and-winter/switchgrass_fuel_and_winter.ipynb?raw';
import notebookUrl from '@/examples/switchgrass-fuel-and-winter/switchgrass_fuel_and_winter.ipynb?url';

const cells = parseNotebook(notebookText);
const view = ref('yield');
const garden = ref('Texas');
const steps = useStepView(view);

const [panelSearch, panelRecord, fuelSearch, fuelRecord] = session.calls;
const [panel, fuel] = data.sources;
const recordTotal = Object.values(session.switchgrass_records).reduce((sum, count) => sum + count, 0);
const sessionDate = new Date(`${session.date}T12:00:00`)
  .toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

const plants = plantList(data);
const number = (value) => Math.round(value).toLocaleString('en-US');
const percent = (share) => `${Math.round(share * 100)}%`;
const dollars = (price) => `$${price.toFixed(2)}`;
const [gulf, , midwest] = data.groups;

// Yields run from a few grams to several kilograms, so both axes are logarithmic.
const gardenNames = data.gardens.map((item) => item.name);
const r2 = Object.fromEntries(data.gardens.map((item) => [item.name, item.r2]));
const GRAMS = [[1, '1 g'], [10, '10 g'], [100, '100 g'], [1000, '1 kg'], [10000, '10 kg']];
const predictedAxis = { title: 'Predicted dry weight per plant', min: 100, max: 10000, log: true, ticks: GRAMS.slice(2) };
const measuredAxis = { title: 'Measured dry weight per plant', min: 1, max: 10000, log: true, ticks: GRAMS };
const predictions = computed(() => plants
  .filter((plant) => plant.predicted[garden.value] !== null)
  .map((plant) => {
    const [predicted, measured] = [plant.predicted[garden.value], plant.yields[garden.value]];
    return {
      x: predicted,
      y: measured,
      color: GROUP_COLORS[plant.group],
      reading: `${plant.id}: predicted ${number(predicted)} g, measured ${number(measured)} g`,
    };
  }));

const both = plants.filter((plant) => plant.price !== null && plant.survival !== null);
const hardy = data.best.map((best) => ({ ...plants.find((plant) => plant.id === best.id), kind: best.kind }));
const [kanlow] = hardy;
const secondKanlow = hardy.find((plant) => plant.id === 'J016.B');
const cheapest = both.reduce((best, plant) => (plant.price < best.price ? plant : best));
const survivalAxis = {
  title: 'Copies that survived the winter of 2018–2019', min: -0.03, max: 1.03,
  ticks: [0, 0.25, 0.5, 0.75, 1].map((share) => [share, percent(share)]),
};
const priceAxis = {
  title: 'Estimated ethanol price (US dollars per gallon)', min: 2.1, max: 2.8,
  ticks: [2.2, 2.4, 2.6, 2.8].map((price) => [price, dollars(price)]),
};
const prices = both.map((plant) => ({
  x: plant.survival,
  y: plant.price,
  color: GROUP_COLORS[plant.group],
  pale: plant.survival < 1,
  name: plant.id === kanlow.id ? 'Kanlow' : undefined,
  reading: `${plant.id}: ${dollars(plant.price)} a gallon, ${percent(plant.survival)} survived`,
}));
</script>

<template>
  <HeaderView />
  <main id="main-content" class="scroll-offset">
    <div class="container">
      <nav aria-label="Breadcrumb" class="mt-4">
        <router-link :to="{ name: 'integrations' }">Integrations &amp; Use Cases</router-link>
      </nav>
      <h2 class="title">Which switchgrass makes cheap fuel and survives the winter?</h2>
      <p class="lead intro">
        One study measured how well hundreds of switchgrass plants grew and whether they lived through
        a northern winter. Another estimated what fuel from some of the same plants would cost. Find
        both through Bioenergy.org, then join them in a notebook.
      </p>
      <NotebookActions
        :href="notebookUrl" example="switchgrass-fuel-and-winter" notebook="switchgrass_fuel_and_winter.ipynb"
      />

      <div class="row g-lg-5">
        <div class="col-lg-6 order-lg-2">
          <SwitchgrassMap v-model:view="view" v-model:garden="garden" :plants="plants" :sources="data.sources" class="scene" />
        </div>

        <div ref="steps" class="col-lg-6 order-lg-1">
          <section data-view="yield">
            <h3>1. Ask your assistant</h3>
            <p>
              Connect your AI assistant to the Bioenergy.org MCP server at
              <code>{{ session.server }}</code>. The
              <router-link :to="{ name: 'mcpDocs' }">MCP Docs</router-link> show how. Then describe
              what you need:
            </p>
            <blockquote class="prompt">
              Use the Bioenergy.org tools to find open field data on many kinds of switchgrass: where
              each plant came from, its yield, and whether it survived the winter. Then look for a
              second study of the same plants that estimates fuel cost. Save each study in its own
              folder in data/published, with a README that says where each file came from and its
              license.
            </blockquote>
          </section>

          <section data-view="yield">
            <h3>2. It finds two studies</h3>
            <p>
              One search covers all four Bioenergy Research Centers. On {{ sessionDate }},
              “switchgrass” matched {{ recordTotal }} records:
            </p>
            <CenterCounts :counts="session.switchgrass_records" caption="Records matching “switchgrass” at each center" />
            <p>These are real tool calls from that day:</p>
            <ol class="calls">
              <li>
                <code>{{ panelSearch.tool }}("{{ panelSearch.arguments.q }}")</code>
                <p>
                  {{ panelSearch.total_results }} records. GWAS stands for genome-wide association
                  study: grow many different plants, then look for the genes behind the differences.
                </p>
              </li>
              <li>
                <code>{{ panelRecord.tool }}("{{ panelRecord.arguments.uid }}")</code>
                <p>
                  From {{ panel.center }}: where each plant came from, its genetic group, its yield in
                  three states and its winter survival. See the <a :href="panel.data">data</a> and
                  the <a :href="panel.paper">paper</a>.
                </p>
              </li>
              <li>
                <code>{{ fuelSearch.tool }}("{{ fuelSearch.arguments.q }}", brc: {{ fuelSearch.arguments.brc[0] }})</code>
                <p>{{ fuelSearch.total_results }} records from {{ fuel.center }}.</p>
              </li>
              <li>
                <code>{{ fuelRecord.tool }}("{{ fuelRecord.arguments.uid }}")</code>
                <p>
                  From {{ fuel.center }}: estimated fuel prices for 84 plants. See the
                  <a :href="fuel.data">data</a> and the <a :href="fuel.paper">paper</a>.
                </p>
              </li>
            </ol>
          </section>

          <section data-view="yield">
            <h3>3. It saves the files in folders</h3>
            <p>
              Each study gets its own folder, and the README keeps the sources, versions, licenses and
              checksums. Neither download needs an account.
            </p>
            <pre class="tree">data/
  published/
    README.md
    switchgrass_panel/
      pvdiv_metadata.rda
      pvdiv_phenotypes.rda
    switchgrass_fuel/
      Happs_2023_SWG Composition Yield
        for selected genotypes.xlsx</pre>
            <p>
              The first study's files are in R's own format. The notebook reads them in Python, and R
              opens them directly.
            </p>
          </section>

          <section data-view="yield">
            <h3>4. Southern plants grow the most</h3>
            <p>
              The first study gathered plants from across the United States and northern Mexico,
              copied them, and grew the copies side by side in test gardens. Within one garden, the
              soil and weather are the same, so differences in yield come mostly from the plants. The
              open files include yields from three gardens, in Texas, Missouri and Michigan.
            </p>
            <p>
              On the map, each column stands where a plant came from, and its height is how much that
              plant grew in the test garden you choose. Plants from the Gulf group come out ahead in
              all three gardens, and by the most in Texas.
            </p>
            <div class="table-responsive">
              <table class="table table-sm results">
                <caption>Median dry weight per plant in each test garden, and average winter survival</caption>
                <thead>
                  <tr>
                    <th scope="col">Genetic group</th>
                    <th v-for="name in gardenNames" :key="name" scope="col">{{ name }} garden</th>
                    <th scope="col">Copies that survived</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="group in data.groups" :key="group.name">
                    <th scope="row">{{ group.name }}</th>
                    <td v-for="(grams, i) in group.median_g" :key="i">{{ number(grams) }} g</td>
                    <td>{{ percent(group.survival) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p class="source">Source: <StudySource :source="panel" /></p>
          </section>

          <section data-view="survival">
            <h3>5. But many die in a northern winter</h3>
            <p>
              On average, {{ percent(gulf.survival) }} of the copies of a Gulf plant lived through the
              winter of 2018–2019 in three northern test gardens: Brookings, South Dakota; Lincoln,
              Nebraska; and Columbia, Missouri. For Midwest plants it was {{ percent(midwest.survival) }}.
            </p>
            <NotebookCell :cell="cells.groups" label="From the notebook" />
            <p>
              This also affects the yields. The Missouri garden has none for plants that survived
              nowhere in the north, so its figures describe the survivors.
            </p>
          </section>

          <section data-view="yield">
            <h3>6. Origin predicts yield in the Texas garden, but not farther north</h3>
            <p>
              If you know the climate a plant came from and its genetic group, can you predict its
              yield? The notebook fits a simple model, then tests it on plants from places the model
              never saw.
            </p>
            <ScatterPlot
              :title="`Predicted and measured dry weight in the ${GARDENS[garden].town}, test garden`"
              :hint="`${predictions.length} plants. The model explains ${percent(r2[garden])} of the differences. Point at a dot to see its plant.`"
              :description="`Scatter plot of ${predictions.length} plants grown in ${GARDENS[garden].town}. The model explains ${percent(r2[garden])} of the differences in yield.`"
              :points="predictions" :x-axis="predictedAxis" :y-axis="measuredAxis" diagonal
            >
              <GardenPicker v-model="garden" :gardens="gardenNames" class="my-2" />
              <GroupKey />
              <template #source>
                <StudySource :source="panel" :columns="[GARDENS[garden].column]" />
                Predictions: the notebook.
              </template>
            </ScatterPlot>
            <p>
              A perfect prediction would sit on the dashed line. The model explains
              {{ percent(r2.Texas) }} of the differences in the Texas garden, but only
              {{ percent(r2.Missouri) }} in Missouri and {{ percent(r2.Michigan) }} in Michigan.
              Farther north, there is no substitute for growing the plants.
            </p>
          </section>

          <section data-view="both">
            <h3>7. Add the second study</h3>
            <p>
              The second study picked 84 plants that did well in Georgia and Tennessee, then estimated
              the lowest price at which ethanol made from each could be sold. The two studies write
              plant names a little differently, so the notebook changes a dash to a dot and joins them.
            </p>
            <NotebookCell :cell="cells.join" label="From the notebook" />
            <ScatterPlot
              title="Fuel price and winter survival"
              :hint="`${both.length} plants. The best are at the lower right. Point at a dot to see its plant.`"
              :description="`Scatter plot of ${both.length} plants. ${hardy.length} survived every northern trial, and Kanlow has the lowest fuel price of those, at ${dollars(kanlow.price)} a gallon.`"
              :points="prices" :x-axis="survivalAxis" :y-axis="priceAxis"
            >
              <GroupKey class="mt-1" />
              <template #source>
                <StudySource :source="fuel" :columns="['MFSP Gal']" />
                <StudySource :source="panel" :columns="['FRAC_SRV_THREE']" />
              </template>
            </ScatterPlot>
          </section>

          <section data-view="both">
            <h3>8. The best candidate is Kanlow</h3>
            <p>
              Every copy survived for only {{ hardy.length }} of the {{ both.length }} plants. The
              cheapest of those, at {{ dollars(kanlow.price) }} a gallon, is {{ kanlow.id }}: a Kanlow
              plant, from a cultivar that began near Wetumka, Oklahoma. The cheapest plant of all, {{ cheapest.id }} from {{ cheapest.state }}, came to
              {{ dollars(cheapest.price) }}, but every copy of it died in the north.
            </p>
            <div class="table-responsive">
              <table class="table table-sm results hardy">
                <caption>Plants whose copies all survived, cheapest fuel first</caption>
                <thead>
                  <tr>
                    <th scope="col">Plant</th>
                    <th scope="col">Ethanol price (US$ per gallon)</th>
                    <th scope="col">Farm yield (dry metric tons per hectare)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="plant in hardy" :key="plant.id">
                    <th scope="row">
                      {{ plant.id }}
                      <span class="text-muted">{{ plant.kind.toLowerCase() }}, {{ plant.state ?? 'origin not recorded' }}</span>
                    </th>
                    <td>{{ dollars(plant.price) }}</td>
                    <td>{{ plant.tons.toFixed(1) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p class="source">
              Prices and yields are estimates. Source: <StudySource :source="fuel" />
              Survival: <StudySource :source="panel" />
            </p>
            <p>
              {{ secondKanlow.id }} is also Kanlow, and it came to {{ dollars(secondKanlow.price) }}.
              That gap shows how much single plants vary, so treat this list as candidates to test.
            </p>
          </section>
        </div>
      </div>

      <section class="credit">
        <h3>Credit and limits</h3>
        <p>
          Origins, yields and survival are from Lovell, J. T., MacQueen, A. H., Mamidi, S., et al.
          (2021), “Genomic mechanisms of climate adaptation in polyploid bioenergy switchgrass,”
          <i>Nature</i>, 590, 438–444. <a :href="panel.paper">{{ panel.paper }}</a>. Data: the
          switchgrassGWAS R package by Alice MacQueen, GPL version 2 or later,
          <a :href="panel.data">{{ panel.data }}</a>.
        </p>
        <p>
          Fuel prices are from Happs, R. M., Hanes, R. J., Bartling, A. W., et al. (2024), “Economic
          and Sustainability Impacts of Yield and Composition Variation in Bioenergy Crops:
          Switchgrass (<i>Panicum virgatum</i> L.),” <i>ACS Sustainable Chemistry &amp;
          Engineering</i>, 12(5), 1897–1910. <a :href="fuel.paper">{{ fuel.paper }}</a>. Data:
          <a :href="fuel.data">{{ fuel.data }}</a>.
        </p>
        <p>
          The yields are from one season and the survival from one winter, with few copies of each
          plant. The fuel prices come from a model based on yields in Georgia and Tennessee. A plant
          that survives farther north would not necessarily make fuel at that price there.
        </p>
        <p>State outlines: U.S. Census Bureau. Mexico: Natural Earth.</p>
      </section>
    </div>
  </main>
</template>

<style scoped src="@/assets/use-case.css"></style>
<style scoped>
.source {
  font-size: 0.8125rem;
}
.results caption {
  caption-side: top;
  color: #212529;
  font-weight: bold;
}
.hardy th span {
  display: block;
  font-size: 0.875rem;
}
</style>
