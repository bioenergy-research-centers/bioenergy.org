<script setup>
import { computed, ref } from 'vue';
import HeaderView from '@/views/HeaderView.vue';
import ConversionGrid from '@/components/use-cases/ConversionGrid.vue';
import LiveCounts from '@/components/use-cases/LiveCounts.vue';
import NotebookActions from '@/components/use-cases/NotebookActions.vue';
import NotebookCell from '@/components/use-cases/NotebookCell.vue';
import StudySource from '@/components/use-cases/StudySource.vue';
import SugarShiftChart from '@/components/use-cases/SugarShiftChart.vue';
import { useStepView } from '@/composables/useStepView';
import { RESULT_WORDS } from '@/utils/droughtScene';
import data from '@/examples/drought-and-fuel/drought_and_fuel.json';
import session from '@/examples/drought-and-fuel/mcp_session.json';
import cells from '@/examples/drought-and-fuel/drought_and_fuel.ipynb?cells';
import notebookUrl from '@/examples/drought-and-fuel/drought_and_fuel.ipynb?url';

const view = ref('tested');
const steps = useStepView(view);

const [broadSearch, fuelSearch, switchgrassRecord, oilcaneRecord, sorghumSearch] = session.calls;
const sessionDate = new Date(`${session.date}T12:00:00`)
  .toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

const [switchgrass, sorghum, oilcane] = data.sources;
const sourceFor = (center) => data.sources.find((source) => source.center === center);
const studyFor = (crop) => data.studies.find((study) => study.crop === crop);

const sugarSteps = computed(() => data.anova.filter((row) => row.step === 'Sugar released'));
const movedSteps = computed(() => data.anova.filter((row) => row.significant));
const open = computed(() =>
  data.crops.length * data.pretreatments.length - data.studies.length);

// The notebook rounds every figure it writes, so these only have to be formatted.
const percent = (change) => `${change > 0 ? '+' : ''}${change.toFixed(1)}%`;
// Units read "mg <molecule> per g", so the molecule is the second word.
const molecule = (unit) => unit.split(' ')[1];
const bagasse = computed(() => data.oilcane.stages.filter((stage) => stage.stage.includes('bagasse')));
const juice = computed(() => data.oilcane.stages.filter((stage) => stage.stage.includes('juice')));
</script>

<template>
  <HeaderView />
  <main id="main-content" class="scroll-offset">
    <div class="container">
      <nav aria-label="Breadcrumb" class="mt-4">
        <router-link :to="{ name: 'integrations' }">Integrations &amp; Use Cases</router-link>
      </nav>
      <h2 class="title">Does drought affect conversion, or only yield?</h2>
      <p class="lead intro">
        Drought reduces biomass yield. Whether it also changes how that biomass converts to
        fuel is a separate question, and three Bioenergy Research Centers have measured it in
        three crops, with three different outcomes. This walkthrough locates all three records
        through Bioenergy.org and compares their reported numbers in a notebook.
      </p>
      <NotebookActions :href="notebookUrl" example="drought-and-fuel" notebook="drought_and_fuel.ipynb" />

      <div class="row g-lg-5">
        <div class="col-lg-6 order-lg-2">
          <ConversionGrid
            v-model:view="view" :crops="data.crops" :pretreatments="data.pretreatments"
            :studies="data.studies" class="scene"
          />
        </div>

        <div ref="steps" class="col-lg-6 order-lg-1">
          <section data-view="tested">
            <h3>1. Define the question</h3>
            <p>
              The Department of Energy's 2026 workshop report on resilient bioenergy crops defines
              resilience as stable yield <em>and</em> stable biomass composition under stress, and
              calls for data that can be compared across studies. Composition under stress is the
              less documented half of that definition.
            </p>
            <p>
              Point an MCP-capable AI assistant at the Bioenergy.org server at
              <code>{{ session.server }}</code>; the
              <router-link :to="{ name: 'mcpDocs' }">MCP Docs</router-link> cover the setup. Each
              step below gives the prompt that produced it. They assume an agentic coding session —
              one that can call the catalog and run Python against the files it downloads — and
              none of them is specific to a particular assistant.
            </p>
            <blockquote class="prompt">
              <span class="ask">Prompt</span>
              Use the Bioenergy.org tools to find studies that grew a bioenergy crop under drought
              and then measured how well the biomass converted to fuel — sugar release,
              fermentation, ethanol or another fuel molecule. I want more than one crop and more
              than one research center. For each, tell me the crop, the pretreatment, the microbe,
              and what happened to conversion.
            </blockquote>
          </section>

          <section data-view="tested">
            <h3>2. Locate the studies</h3>
            <LiveCounts query="drought" :recorded="session.drought_records" :date="sessionDate" />
            <p>
              Most of those records stop at field measurements. A small number carry the biomass
              through pretreatment and fermentation, and those are the ones this question needs.
              The assistant narrowed the set in five calls, recorded here as of {{ sessionDate }}:
            </p>
            <ol class="calls">
              <li>
                <code>{{ broadSearch.tool }}("{{ broadSearch.arguments.q }}")</code>
                <p>{{ broadSearch.total_results }} records across all four centers — too many to read.</p>
              </li>
              <li>
                <code>{{ fuelSearch.tool }}("{{ fuelSearch.arguments.q }}")</code>
                <p>
                  {{ fuelSearch.total_results }} records. Two of them are field trials:
                  {{ switchgrass.center }}'s switchgrass and {{ oilcane.center }}'s oilcane.
                </p>
              </li>
              <li>
                <code>{{ switchgrassRecord.tool }}("{{ switchgrassRecord.arguments.uid }}")</code>
                <p>
                  From {{ switchgrass.center }}: switchgrass under rainout shelters at five marginal
                  sites in Michigan and Wisconsin. See the <a :href="switchgrass.paper">paper</a>.
                </p>
              </li>
              <li>
                <code>{{ oilcaneRecord.tool }}("{{ oilcaneRecord.arguments.uid }}")</code>
                <p>
                  From {{ oilcane.center }}: one oilcane line in Florida, irrigated and rainfed,
                  followed from the field to ethanol. See the <a :href="oilcane.data">data</a>.
                </p>
              </li>
              <li>
                <code>{{ sorghumSearch.tool }}("{{ sorghumSearch.arguments.q }}")</code>
                <p>
                  {{ sorghumSearch.total_results }} records from {{ sorghum.center }}. The second is
                  six sorghum cultivars under three irrigation regimes in California, with the
                  statistics for every step. See the <a :href="sorghum.paper">paper</a>.
                </p>
              </li>
            </ol>
          </section>

          <section data-view="tested">
            <h3>3. Retrieve the data</h3>
            <p>
              Unlike the other examples on this site, this notebook does not download its own
              inputs. The Illinois Data Bank and the publisher hosting the sorghum statistics both
              serve files to people rather than to scripts. The first cell lists every file it
              needs and where that file lives; you retrieve them once in a browser and place them
              under <code>data/published</code>.
            </p>
            <pre class="tree">data/
  published/
    README.md
    sorghum/
      sc4c05826_si_001.pdf
    oilcane/
      Table1_OilcaneCompositionalAnalysis.csv
      Fig1_NonIrrigationImpactSugar.csv
      ... 14 more files</pre>
            <p>
              The switchgrass data is on Dryad and is not read here. That result comes from its
              Bioenergy.org record and its publication, which is a stated limit of the comparison
              rather than a gap in it.
            </p>
          </section>

          <section data-view="result">
            <h3>4. Compare the three studies</h3>
            <p>
              Each center ran one crop through one pretreatment chemistry and one fermentation
              organism. Tabulated side by side, the three report different outcomes.
            </p>
            <blockquote class="prompt">
              <span class="ask">Prompt</span>
              Build a table of these three studies: crop, center, pretreatment chemistry,
              fermentation organism, the product each one measured, and the direction conversion
              moved under drought. Then lay the crops against the pretreatments as a grid, so I can
              see which combinations have been run and which have not.
            </blockquote>
            <NotebookCell :cell="cells.grid" label="From the notebook" />
            <div class="table-responsive">
              <table class="table table-sm results studies">
                <caption>Study design and reported outcome</caption>
                <thead>
                  <tr>
                    <th scope="col">Crop</th>
                    <th scope="col">Pretreatment</th>
                    <th scope="col">Microbe</th>
                    <th scope="col">Fuel per gram under drought</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="study in data.studies" :key="study.crop">
                    <th scope="row">
                      {{ study.crop }}
                      <span class="text-muted">{{ study.center }}</span>
                    </th>
                    <td>{{ study.pretreatment }}</td>
                    <td><i>{{ study.microbe }}</i></td>
                    <td>{{ study.finding }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p class="source">
              Sources:
              <template v-for="(source, i) in data.sources" :key="source.center">
                <template v-if="i"> </template><StudySource :source="source" />
              </template>
            </p>
            <p>
              No two of them share a chemistry or a microbe, so which one is doing the work — the
              crop or the process — is still an open question.
            </p>
          </section>

          <section data-view="result">
            <h3>5. Separate yield from conversion</h3>
            <p>
              The sorghum study measured every step on the same plants, so its own statistics can
              separate the two. Its analysis of variance tests, for each response, whether the
              irrigation treatments differ by more than the variation between plots.
            </p>
            <blockquote class="prompt">
              <span class="ask">Prompt</span>
              Open the sorghum Supporting Information PDF and pull the irrigation row out of the
              Table S1 analysis of variance for biomass yield, glucose release, xylose release and
              bisabolene titer. Give me F and p for each, and mark which are significant at 0.05.
            </blockquote>
            <div class="table-responsive">
              <table class="table table-sm results anova">
                <caption>Effect of the irrigation treatment, step by step</caption>
                <thead>
                  <tr>
                    <th scope="col">Step</th>
                    <th scope="col">Measured as</th>
                    <th scope="col">F</th>
                    <th scope="col">p</th>
                    <th scope="col">Significant at 0.05</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(row, i) in data.anova" :key="i">
                    <th scope="row">{{ row.step }}</th>
                    <td>{{ row.unit }}</td>
                    <td>{{ row.f }}</td>
                    <td>{{ row.p }}</td>
                    <td :class="row.significant ? 'changed' : 'steady'">
                      {{ row.significant ? 'Yes' : 'No' }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p class="source">Source: <StudySource :source="sorghum" :columns="['Table S1']" /></p>
            <p>
              Irrigation treatment significantly affected biomass yield and the
              {{ molecule(movedSteps.at(-1).unit) }} made from each gram of biomass. It did not
              significantly affect sugar release from that gram — glucose
              p&nbsp;=&nbsp;{{ sugarSteps[0].p }}, xylose p&nbsp;=&nbsp;{{ sugarSteps[1].p }}. The
              paper reports the {{ molecule(movedSteps.at(-1).unit) }} change as an
              <em>increase</em>.
            </p>
          </section>

          <section data-view="result">
            <h3>6. Find what changed instead</h3>
            <p>
              Sugar release held steady, so the question is what moved instead. The same supplement
              carries a full forage analysis: six cultivars, three irrigation treatments, two field
              sites. Under water deficit a plant converts stored starch into soluble sugar for
              osmotic adjustment. Soluble sugar is not cell wall, so it does not count toward
              enzymatic sugar release — but it still enters the reactor.
            </p>
            <blockquote class="prompt">
              <span class="ask">Prompt</span>
              From Table S2 in the same PDF, extract water-soluble carbohydrate and starch for all
              six cultivars at both sites, under full irrigation and under pre-flowering drought.
              Plot each cultivar as its own line with the mean drawn over it, and tell me how many
              cultivar-by-site pairs moved in each direction.
            </blockquote>
            <NotebookCell :cell="cells.forage" label="From the notebook" />
            <SugarShiftChart
              :rows="data.forage.rows" :gain="data.forage.gain" :loss="data.forage.loss"
              :source="sorghum"
            />
            <p>
              Soluble sugar rose in {{ data.forage.rose }} of the {{ data.forage.pairs }} cultivar
              and site pairs, by {{ data.forage.gain }} points of dry biomass on average, while
              starch fell by {{ data.forage.loss }}.
            </p>
            <p>
              This is what connects the two studies. The published explanation for the switchgrass
              result is that soluble sugar accumulated under drought degrades during
              <em>ammonia</em> pretreatment into compounds that inhibit yeast. The sorghum
              accumulated comparable soluble sugar with no such effect — and it has not been run
              through ammonia.
            </p>
          </section>

          <section data-view="result">
            <h3>7. Test the hypothesis against a third crop</h3>
            <p>
              Oilcane is a sugarcane, so most of its soluble sugar is pressed out as juice before
              the fiber is pretreated. That makes it the opposite case: here the soluble sugar is
              removed rather than accumulated, and the CABBI deposit reports a number at every
              stage.
            </p>
            <blockquote class="prompt">
              <span class="ask">Prompt</span>
              The oilcane deposit has one CSV per published figure and table. Follow the crop
              through its four stages — sugar in the pressed juice, ethanol from that juice, sugar
              released from the bagasse, ethanol from that bagasse — irrigated against rainfed, and
              give me the percent change at each. Then compare the raw bagasse composition.
            </blockquote>
            <NotebookCell :cell="cells.oilcane" label="From the notebook" />
            <div class="table-responsive">
              <table class="table table-sm results">
                <caption>Oilcane, irrigated against rainfed, at each stage</caption>
                <thead>
                  <tr>
                    <th scope="col">Stage</th>
                    <th scope="col">Irrigated</th>
                    <th scope="col">Rainfed</th>
                    <th scope="col">Change</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="stage in data.oilcane.stages" :key="stage.stage">
                    <th scope="row">{{ stage.stage }}</th>
                    <td>{{ stage.irrigated }} g/L</td>
                    <td>{{ stage.rainfed }} g/L</td>
                    <td :class="Math.abs(stage.change) < 2 ? 'steady' : 'changed'">
                      {{ percent(stage.change) }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p class="source">Source: <StudySource :source="oilcane" /></p>
            <p>
              The juice loses {{ Math.abs(juice[0].change).toFixed(1) }}% of its sugar, so the ethanol made from
              it drops. The fiber behind it is unchanged: the same sugar comes out
              ({{ percent(bagasse[0].change) }}) and the same ethanol goes in
              ({{ percent(bagasse[1].change) }}). The raw bagasse itself is the same material
              either way —
              <template v-for="(part, i) in data.oilcane.composition" :key="part.part">
                <template v-if="i">, </template>{{ part.part.toLowerCase() }}
                {{ part.irrigated }}% against {{ part.rainfed }}%</template>.
            </p>
          </section>

          <section data-view="gap">
            <h3>8. Which experiments would fill the gaps</h3>
            <p>
              Taken together, the three results support a testable hypothesis: drought-stressed
              biomass is not inherently harder to convert. The penalty appears when the
              pretreatment chemistry degrades the soluble sugar the plant accumulated into
              compounds that inhibit the fermentation organism.
            </p>
            <p>
              The design that would test it is straightforward:
              <strong>one drought-stressed feedstock through all three pretreatments, fermented by
              a single organism,</strong> with soluble sugar measured going in. Of the
              {{ data.crops.length }} × {{ data.pretreatments.length }} combinations in the grid,
              {{ open }} are still open.
            </p>
            <blockquote class="prompt">
              <span class="ask">Prompt</span>
              Which crop and pretreatment combinations in this grid have no record in
              Bioenergy.org? For each one, search the catalog again with the crop and the chemistry
              named, in case the work exists under different wording.
            </blockquote>
            <div class="table-responsive">
              <table class="table table-sm results">
                <caption>Coverage by crop and pretreatment</caption>
                <thead>
                  <tr>
                    <th scope="col">Crop</th>
                    <th v-for="pretreatment in data.pretreatments" :key="pretreatment" scope="col">
                      {{ pretreatment }}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="crop in data.crops" :key="crop">
                    <th scope="row">{{ crop }}</th>
                    <td v-for="pretreatment in data.pretreatments" :key="pretreatment">
                      <span v-if="studyFor(crop).pretreatment === pretreatment" class="done">
                        {{ studyFor(crop).center }}
                      </span>
                      <span v-else class="todo">open</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p>
              An empty cell means no such record was found in Bioenergy.org. Some of that work may
              already exist under wording this search did not match, which is why the last prompt
              checks each gap individually.
            </p>
          </section>
        </div>
      </div>

      <section class="credit">
        <h3>Credit and scope</h3>
        <p>
          Switchgrass: <StudySource :source="sourceFor('GLBRC')" /> Data on Dryad under CC0, not
          read here. The result quoted is the one its record and publication state:
          {{ RESULT_WORDS[studyFor('Switchgrass').conversion] }}, at three of five sites.
        </p>
        <p>
          Sorghum: <StudySource :source="sourceFor('JBEI')" /> CC BY 4.0. The notebook reads
          Tables S1 and S2 from the Supporting Information PDF. The paper reports the bisabolene
          change as an increase; its magnitude is not quoted here, only the direction and the
          Table S1 statistics.
        </p>
        <p>
          Oilcane: <StudySource :source="sourceFor('CABBI')" /> CC BY 4.0.
        </p>
        <p>
          The open question comes from U.S. Department of Energy (2026),
          <i>Resilient Crop Production for the Bioeconomy</i>, DOE/SC-2028,
          <a href="https://doi.org/10.2172/3017648">https://doi.org/10.2172/3017648</a>.
        </p>
        <p>
          Two of the sorghum cultivars read 0.01% soluble sugar at Parlier under full irrigation,
          more likely a detection limit than a true zero, so those increases start from a floor.
          The oilcane figures are one line, one season, one site. The grid holds three studies,
          not a survey: it shows what these records cover, which is not the same as what the field
          has done.
        </p>
      </section>
    </div>
  </main>
</template>

<style scoped src="@/assets/use-case.css"></style>
<style scoped>
.studies th span {
  display: block;
  font-size: 0.875rem;
}
.anova td:last-child,
.results .done,
.results .todo {
  font-weight: bold;
}
.changed { color: #d9650b; }
.steady { color: #5a6268; }
.done { color: #04652f; }
.todo {
  color: #5a6268;
  font-weight: normal;
  font-style: italic;
}
</style>
