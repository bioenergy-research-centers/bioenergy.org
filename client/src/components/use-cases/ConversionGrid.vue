<script setup>
import { computed } from 'vue';
import SceneViewer from '@/components/use-cases/SceneViewer.vue';
import { RESULT_COLOR, RESULT_WORDS, createDroughtScene } from '@/utils/droughtScene';

const props = defineProps({
  crops: { type: Array, required: true },
  pretreatments: { type: Array, required: true },
  studies: { type: Array, required: true },
});
const view = defineModel('view', { type: String, required: true });

const VIEWS = [
  { id: 'tested', name: 'Study coverage' },
  { id: 'result', name: 'Results' },
  { id: 'gap', name: 'Open combinations' },
];

const open = computed(() => props.crops.length * props.pretreatments.length - props.studies.length);

const heading = computed(() => ({
  tested: {
    title: `${props.studies.length} of ${props.crops.length * props.pretreatments.length} combinations have a study`,
    detail: 'Each center ran one crop through one pretreatment chemistry and one fermentation organism.',
  },
  result: {
    title: 'Three crops, three different outcomes',
    detail: 'Under drought, one crop made more fuel per gram, one the same, and one less.',
  },
  gap: {
    title: `${open.value} combinations remain open`,
    detail: 'Running one crop through more than one chemistry would separate the crop effect from the process effect.',
  },
}[view.value]));

const description = computed(() => ({
  tested: `3D grid of ${props.crops.length} bioenergy crops against ${props.pretreatments.length} pretreatments. Only ${props.studies.length} cells hold a study: ${props.studies.map((study) => `${study.crop} with ${study.pretreatment.toLowerCase()}`).join(', ')}.`,
  result: `3D grid showing what drought did to fuel yield per gram in each study: ${props.studies.map((study) => `${study.crop}, ${RESULT_WORDS[study.conversion]}`).join('; ')}.`,
  gap: `3D grid with the ${open.value} open crop and pretreatment combinations filled in as pale blocks. The table on this page has the same combinations.`,
}[view.value]));
</script>

<template>
  <SceneViewer v-model:view="view" :views="VIEWS" :build="(options) => createDroughtScene({ ...options, crops, pretreatments, studies })" :description="description">
    <template #heading>
      <p class="mb-0"><strong>{{ heading.title }}</strong></p>
      <p class="detail">{{ heading.detail }}</p>
    </template>

    <template #label="{ mark }">
      <span v-if="mark.crop" class="edge crop">{{ mark.crop }}</span>
      <span v-else-if="mark.pretreatment" class="edge">{{ mark.pretreatment }}</span>
      <span v-else-if="mark.study" class="tower" :style="{ color: RESULT_COLOR[mark.study.conversion] }">
        {{ mark.study.center }}
      </span>
    </template>

    <template #tip="{ item }">
      <template v-if="item.center">
        <strong>{{ item.crop }} &middot; {{ item.center }}</strong><br>
        {{ item.pretreatment }} pretreatment, {{ item.microbe }}<br>
        {{ item.finding }}
      </template>
      <template v-else>
        <strong>{{ item.crop }} &middot; {{ item.pretreatment }}</strong><br>
        Open &mdash; no study found in Bioenergy.org yet
      </template>
    </template>

    <dl class="key">
      <dt>Rows</dt>
      <dd>The crop grown, with and without irrigation</dd>

      <dt>Columns</dt>
      <dd>The pretreatment chemistry applied before enzymatic hydrolysis</dd>

      <template v-if="view === 'result'">
        <dt>Height</dt>
        <dd>
          Fuel made from each gram of biomass under drought, against the same crop well watered.
          The three studies measured different products, so only the direction compares.
        </dd>
        <dt>Color</dt>
        <dd>
          <span class="swatch" :style="{ background: RESULT_COLOR.up }"></span>More
          <span class="swatch ms-3" :style="{ background: RESULT_COLOR.flat }"></span>The same
          <span class="swatch ms-3" :style="{ background: RESULT_COLOR.down }"></span>Less
        </dd>
      </template>
      <template v-else-if="view === 'gap'">
        <dt>Pale blocks</dt>
        <dd>A crop and a chemistry that no Bioenergy.org record pairs up yet</dd>
      </template>
      <template v-else>
        <dt>Towers</dt>
        <dd>A study that grew the crop under drought and measured its conversion</dd>
      </template>

      <dt>Reading it</dt>
      <dd>
        An empty cell means no such record was found in Bioenergy.org. The work may exist
        elsewhere, and that is the first thing worth checking.
      </dd>
    </dl>
  </SceneViewer>
</template>

<style scoped src="@/assets/scene-key.css"></style>
<style scoped>
.edge,
.tower {
  display: block;
  font-size: 0.8125rem;
  line-height: 1.2;
  white-space: nowrap;
  transform: translate(-50%, -50%);
}
.edge {
  color: #5a6268;
}
.edge.crop {
  font-weight: bold;
  color: #212529;
}
.tower {
  padding: 0.075rem 0.3rem;
  background: rgb(255 255 255 / 88%);
  font-weight: bold;
  transform: translate(-50%, -150%);
}
.swatch {
  display: inline-block;
  width: 0.75rem;
  height: 0.75rem;
  border-radius: 50%;
  margin-right: 0.4rem;
}
@media (max-width: 575.98px) {
  .edge,
  .tower {
    font-size: 0.6875rem;
  }
}
</style>
