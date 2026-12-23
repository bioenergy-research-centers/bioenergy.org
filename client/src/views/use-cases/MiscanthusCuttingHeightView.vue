<script setup>
import { computed, ref } from 'vue';
import HeaderView from '@/views/HeaderView.vue';
import CenterCounts from '@/components/use-cases/CenterCounts.vue';
import CuttingHeightChart from '@/components/use-cases/CuttingHeightChart.vue';
import NotebookActions from '@/components/use-cases/NotebookActions.vue';
import NotebookCell from '@/components/use-cases/NotebookCell.vue';
import StudySource from '@/components/use-cases/StudySource.vue';
import StubbleScene from '@/components/use-cases/StubbleScene.vue';
import { useStepView } from '@/composables/useStepView';
import { parseNotebook } from '@/utils/notebook';
import data from '@/examples/miscanthus-cutting-height/miscanthus_cutting_height.json';
import session from '@/examples/miscanthus-cutting-height/mcp_session.json';
import notebookText from '@/examples/miscanthus-cutting-height/miscanthus_cutting_height.ipynb?raw';
import notebookUrl from '@/examples/miscanthus-cutting-height/miscanthus_cutting_height.ipynb?url';

const cells = parseNotebook(notebookText);
const view = ref('stand');
const cut = ref(30);

const [broadSearch, narrowSearch, getDataset] = session.calls;
const biomassTotal = Object.values(session.biomass_records).reduce((sum, count) => sum + count, 0);
const sessionDate = new Date(`${session.date}T12:00:00`)
  .toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;
const fields = data.fields.map((field) => ({
  ...field,
  meanCut: mean(field.cut_cm),
  tons: (field.left_pct / 100) * data.standing_t_ha,
}));
const [usual, lowered] = fields.filter((field) => field.source !== 'published');
const saved = computed(() => (usual.tons - lowered.tons).toFixed(1));

const steps = useStepView(view);
</script>

<template>
  <HeaderView />
  <main id="main-content" class="scroll-offset">
    <div class="container">
      <nav aria-label="Breadcrumb" class="mt-4">
        <router-link :to="{ name: 'integrations' }">Integrations &amp; Use Cases</router-link>
      </nav>
      <h2 class="title">How much miscanthus is left in the field?</h2>
      <p class="lead intro">
        Start with a question, and let an AI assistant find published data through the Bioenergy.org
        MCP server. Save the data to folders, then compare it with your own field in a notebook.
      </p>
      <NotebookActions :href="notebookUrl" example="miscanthus-cutting-height" notebook="miscanthus_cutting_height.ipynb" />

      <div class="row g-lg-5">
        <div class="col-lg-6 order-lg-2">
          <StubbleScene v-model:view="view" v-model:cut="cut" :data="data" class="scene" />
        </div>

        <div ref="steps" class="col-lg-6 order-lg-1">
          <section data-view="stand">
            <h3>1. Ask your assistant</h3>
            <p>
              Connect your AI assistant to the Bioenergy.org MCP server at
              <code>{{ session.server }}</code>. The
              <router-link :to="{ name: 'mcpDocs' }">MCP Docs</router-link> show how. Then ask in
              plain words, and say where you want the files:
            </p>
            <blockquote class="prompt">
              Use the Bioenergy.org tools to find open data on how cutting height affects miscanthus
              yield. Save the data files in data/published, with a README that says where each file
              came from and its license.
            </blockquote>
          </section>

          <section data-view="stand">
            <h3>2. It finds the data</h3>
            <p>
              One search covers all four Bioenergy Research Centers. On {{ sessionDate }},
              “biomass” matched {{ biomassTotal.toLocaleString('en-US') }} records:
            </p>
            <CenterCounts :counts="session.biomass_records" caption="Records matching “biomass” at each center" />
            <p>So the assistant narrows down. These are real tool calls from that day:</p>
            <ol class="calls">
              <li>
                <code>{{ broadSearch.tool }}("{{ broadSearch.arguments.q }}")</code>
                <p>{{ broadSearch.total_results }} records. Still too many.</p>
              </li>
              <li>
                <code>{{ narrowSearch.tool }}("{{ narrowSearch.arguments.q }}")</code>
                <p>
                  {{ narrowSearch.total_results }} records, both from the same study. One copy is on
                  GitHub and the other is in Illinois Data Bank.
                </p>
              </li>
              <li>
                <code>{{ getDataset.tool }}("{{ getDataset.arguments.uid }}")</code>
                <p>
                  The full record for the GitHub copy, with links to the
                  <a :href="data.source.data">data</a> and the <a :href="data.source.paper">paper</a>.
                </p>
              </li>
            </ol>
            <p>
              <strong>Why the GitHub copy?</strong> Bioenergy.org describes datasets but doesn't hold
              the files, so how you get them depends on the repository. An assistant can download from
              open ones such as GitHub, Zenodo and Figshare. Illinois Data Bank needs a person with a
              browser.
            </p>
          </section>

          <section data-view="stand">
            <h3>3. It saves the files in folders</h3>
            <p>
              Published data goes in one folder and yours in another, so it's always clear which is
              which. The README keeps the source, version, license and checksums with the files.
            </p>
            <pre class="tree">data/
  published/
    README.md
    LICENSE
    cutting_height_experiment_obs.xlsx
    cutting_height_obs.csv
  my_field/
    stubble_heights_MADE_UP.csv</pre>
            <p>
              Researchers took stems from eight trial plots in southeast Iowa, cut them into 4 cm
              slices, and dried and weighed each slice. They also measured 48 stubble stems in four
              commercial fields in eastern Iowa.
            </p>
            <p>The notebook reads those folders. If you prefer R, a script can read the same files.</p>
          </section>

          <section data-view="cut">
            <h3>4. The notebook measures the loss</h3>
            <p>
              Add up the slices from the ground to any height, and you have the share of the stem left
              behind if you cut there. The commercial fields were typically cut at 30 cm.
            </p>
            <NotebookCell :cell="cells.profile" label="From the notebook" />
            <CuttingHeightChart v-model:cut="cut" :data="data" />
            <p>
              The paper reports a loss of about 15% at 30 cm. It rounds to 0.5% of the stem for each
              centimeter. Adding up the slices gives a little more, because stems are heaviest at the
              base.
            </p>
          </section>

          <section data-view="compare">
            <h3>5. Add your own field</h3>
            <p>
              Measure some stubble with a ruler and put the heights in a CSV file, one row per stem.
              The published curve turns them into an estimate of what was left behind, with no
              weighing.
            </p>
            <p class="made-up">
              <strong>The new field here is made up.</strong> It stands in for one field cut at two
              header settings. Replace it with your own.
            </p>
            <NotebookCell :cell="cells.new" label="From the notebook" />
          </section>

          <section data-view="compare">
            <h3>6. Compare</h3>
            <p>
              At its usual setting, the made-up field loses about as much as the commercial ones.
              Cutting about {{ Math.round(usual.meanCut - lowered.meanCut) }} cm lower would keep about
              {{ saved }} more metric tons per hectare.
            </p>
            <div class="table-responsive">
              <table class="table table-sm results">
                <caption>Stubble height and estimated loss in each field</caption>
                <thead>
                  <tr>
                    <th scope="col">Field</th>
                    <th scope="col">Average stubble height</th>
                    <th scope="col">Stem weight left behind</th>
                    <th scope="col">Left behind (dry metric tons per hectare)</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="field in fields" :key="field.name">
                    <th scope="row">
                      {{ field.name }}<span v-if="field.source !== 'published'" class="text-muted"> (made up)</span>
                    </th>
                    <td>{{ field.meanCut.toFixed(1) }} cm</td>
                    <td>{{ field.left_pct.toFixed(1) }}%</td>
                    <td>{{ field.tons.toFixed(1) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p class="source">
              Losses are estimates. Source: <StudySource :source="data.source" :columns="['stem_height']" />
              The new field is made up.
            </p>
            <p>
              The tons assume every field stood at the trial's average of
              {{ data.standing_t_ha.toFixed(1) }} dry metric tons per hectare. If you know your own yield,
              use that.
            </p>
          </section>
        </div>
      </div>

      <section class="credit">
        <h3>Credit and limits</h3>
        <p>
          The published measurements are from Petersen, B., Emran, S., Miguez, F., Heaton, E., &amp;
          VanLoocke, A. (2025), “Approximately 15% of <i>Miscanthus</i> yield is lost at current
          commercial cutting heights in Iowa,” <i>Agrosystems, Geosciences &amp; Environment</i>, 8(1),
          e70039. <a :href="data.source.paper">{{ data.source.paper }}</a>. Data:
          <a :href="data.source.data">{{ data.source.data }}</a>, {{ data.source.license }}.
        </p>
        <p>
          The slices come from one trial of one five-year-old stand, and cover stems only. Stems
          elsewhere may carry their weight differently, and cutting lower has costs of its own, such as
          wear on equipment.
        </p>
      </section>
    </div>
  </main>
</template>

<style scoped src="@/assets/use-case.css"></style>
<style scoped>
.made-up {
  background: #fdf0e5;
  padding: 0.75rem 1rem;
}
</style>
