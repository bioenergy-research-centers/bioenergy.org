<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import HeaderView from '@/views/HeaderView.vue';
import CuttingHeightChart from '@/components/use-cases/CuttingHeightChart.vue';
import NotebookCell from '@/components/use-cases/NotebookCell.vue';
import StubbleScene from '@/components/use-cases/StubbleScene.vue';
import { parseNotebook } from '@/utils/notebook';
import data from '@/examples/miscanthus-cutting-height/miscanthus_cutting_height.json';
import session from '@/examples/miscanthus-cutting-height/mcp_session.json';
import notebookText from '@/examples/miscanthus-cutting-height/miscanthus_cutting_height.ipynb?raw';
import notebookUrl from '@/examples/miscanthus-cutting-height/miscanthus_cutting_height.ipynb?url';

const REPO = 'bioenergy-research-centers/bioenergy.org';
const FOLDER = 'client/src/examples/miscanthus-cutting-height';
const folderUrl = `https://github.com/${REPO}/tree/main/${FOLDER}`;
const colabUrl = `https://colab.research.google.com/github/${REPO}/blob/main/${FOLDER}/miscanthus_cutting_height.ipynb`;

const cells = parseNotebook(notebookText);
const view = ref('stand');
const cut = ref(30);

const [broadSearch, narrowSearch, getDataset] = session.calls;
const centers = Object.entries(session.biomass_records);
const biomassTotal = centers.reduce((sum, [, count]) => sum + count, 0);
const largest = Math.max(...centers.map(([, count]) => count));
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

// On wide screens the 3D view stays beside the steps and follows them as you scroll.
const steps = ref(null);
let observer = null;
onMounted(() => {
  if (!window.matchMedia?.('(min-width: 992px)').matches) return;
  observer = new IntersectionObserver((entries) => {
    const current = entries.find((entry) => entry.isIntersecting);
    if (current) view.value = current.target.dataset.view;
  }, { rootMargin: '-45% 0px -50% 0px' });
  steps.value.querySelectorAll('[data-view]').forEach((step) => observer.observe(step));
});
onBeforeUnmount(() => observer?.disconnect());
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
      <p class="actions">
        <a :href="notebookUrl" download="miscanthus_cutting_height.ipynb" class="btn btn-success">Download the notebook</a>
        <a :href="colabUrl" class="btn btn-outline-secondary" target="_blank" rel="noopener noreferrer">Open in Colab</a>
        <a :href="folderUrl" class="btn btn-outline-secondary" target="_blank" rel="noopener noreferrer">See all files on GitHub</a>
      </p>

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
            <table class="centers">
              <caption class="visually-hidden">Records matching “biomass” at each center</caption>
              <tbody>
                <tr v-for="[center, count] in centers" :key="center">
                  <th scope="row">{{ center }}</th>
                  <td><span class="bar" :style="{ width: `${(count / largest) * 100}%` }"></span></td>
                  <td class="count">{{ count }}</td>
                </tr>
              </tbody>
            </table>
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
              Researchers cut miscanthus stems from eight trial plots into 4 cm slices and weighed
              them. They also measured 48 stubble stems in four commercial fields in Iowa.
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
                <thead>
                  <tr>
                    <th scope="col">Field</th>
                    <th scope="col">Average cut</th>
                    <th scope="col">Stem left</th>
                    <th scope="col">Metric tons per hectare</th>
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
            <p>
              The tons assume every field stood at the trial's average of
              {{ data.standing_t_ha.toFixed(1) }} metric tons per hectare. If you know your own yield,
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

<style scoped>
.title {
  color: #04652f;
  font-weight: 800;
  letter-spacing: -0.03em;
  font-size: clamp(2rem, 1.4rem + 2.4vw, 3.25rem);
  line-height: 1.1;
  margin: 0.5rem 0 1rem;
  text-wrap: balance;
}
.intro {
  max-width: 44rem;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.625rem;
  margin: 1.5rem 0 2.5rem;
}
.btn-success {
  background-color: #04652f;
  border-color: #04652f;
}
.btn-success:hover {
  background-color: #0a8843;
}
section h3 {
  color: #04652f;
  font-weight: 800;
  letter-spacing: -0.02em;
  margin-bottom: 0.75rem;
}
[data-view] {
  padding-bottom: 3.5rem;
}
.prompt {
  background: #fff;
  border: 1px solid #ddd;
  padding: 1rem 1.25rem;
  font-size: 1.0625rem;
  margin: 1.25rem 0;
}
.centers {
  width: 100%;
  margin-bottom: 1.25rem;
}
.centers th {
  width: 4.5rem;
  font-weight: normal;
}
.centers td {
  padding: 0.25rem 0;
}
.bar {
  display: block;
  height: 1rem;
  background: #04652f;
  border-radius: 0 4px 4px 0;
}
.centers .count {
  width: 3rem;
  text-align: right;
  font-variant-numeric: tabular-nums;
}
.calls {
  list-style: none;
  padding: 0;
}
.calls li {
  background: #fff;
  border: 1px solid #ddd;
  border-bottom: 0;
  padding: 0.75rem 1rem;
}
.calls li:last-child {
  border-bottom: 1px solid #ddd;
}
.calls code {
  color: #212529;
  font-weight: bold;
  overflow-wrap: anywhere;
}
.calls p {
  margin: 0.25rem 0 0;
}
.tree {
  background: #fff;
  border: 1px solid #ddd;
  padding: 0.875rem 1rem;
  font-size: 0.875rem;
  line-height: 1.6;
}
.made-up {
  background: #fdf0e5;
  padding: 0.75rem 1rem;
}
.results td,
.results thead th:not(:first-child) {
  text-align: right;
}
.results tbody th {
  font-weight: normal;
}
.results td {
  font-variant-numeric: tabular-nums;
}
.credit {
  max-width: 48rem;
  margin-top: 1rem;
}
.scene {
  margin-bottom: 2.5rem;
}
@media (min-width: 992px) {
  .scene {
    position: sticky;
    top: 7.5rem;
    height: min(calc(100vh - 9rem), 42rem);
  }
}
</style>
