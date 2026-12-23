<script setup>
import { computed, shallowRef, watch } from 'vue';
import SceneViewer from '@/components/use-cases/SceneViewer.vue';
import StudySource from '@/components/use-cases/StudySource.vue';
import { leftBehind } from '@/utils/cuttingHeight';
import { COLORS, createStubbleScene } from '@/utils/stubbleScene';

const props = defineProps({
  data: { type: Object, required: true },
});
const view = defineModel('view', { type: String, required: true });
const cut = defineModel('cut', { type: Number, required: true });

const VIEWS = [
  { id: 'stand', name: 'Standing' },
  { id: 'cut', name: 'Cut' },
  { id: 'compare', name: 'Compare fields' },
];

// What the study's files call the numbers drawn here.
const COLUMNS = {
  slices: ['4cm_stem_segments to 44cm_stem_segments', 'Stem Count (stems/m^2)'],
  stubble: ['stem_height'],
};

const left = computed(() => leftBehind(cut.value, props.data.heights_cm, props.data.left_pct));
const leftTons = computed(() => (left.value / 100) * props.data.standing_t_ha);
const stemCount = computed(() => Math.round(
  props.data.plots.reduce((sum, plot) => sum + plot.stems_per_m2, 0) / props.data.plots.length));
const sliceRange = computed(() => {
  const grams = props.data.plots.flatMap((plot) => plot.slice_g);
  return [Math.min(...grams).toFixed(1), Math.max(...grams).toFixed(1)];
});
const measured = computed(() => {
  const [published, madeUp] = [true, false].map((real) =>
    props.data.fields.filter((field) => (field.source === 'published') === real).flatMap((field) => field.cut_cm).length);
  return { published, madeUp };
});
const heading = computed(() => ({
  stand: {
    title: 'One square meter of miscanthus before harvest',
    detail: `${stemCount.value} stems, the average of ${props.data.plots.length} trial plots in southeast Iowa. Harvested in January 2021.`,
  },
  cut: {
    title: `${left.value.toFixed(1)}% of the stem weight stays in the field`,
    detail: `About ${leftTons.value.toFixed(1)} of ${props.data.standing_t_ha.toFixed(1)} dry metric tons per hectare`,
  },
  compare: {
    title: 'How high each stem was cut',
    detail: `${measured.value.published} stubble stems from four commercial fields in eastern Iowa, measured in April 2022, and ${measured.value.madeUp} made-up ones`,
  },
}[view.value]));
const description = computed(() => ({
  stand: `3D drawing of one square meter of miscanthus with ${stemCount.value} stems.`,
  cut: `3D drawing of one square meter of miscanthus cut at ${cut.value} cm. ${left.value.toFixed(1)}% of the stem mass is left behind.`,
  compare: '3D drawing of measured stubble in four commercial fields and two made-up fields. The table on this page has the same numbers.',
}[view.value]));

const labelText = (key) => {
  if (key === 'meter') return { name: '1 meter' };
  if (key === 'cut') return { name: `Cut at ${cut.value} cm` };
  const field = props.data.fields.find((item) => item.name === key);
  return { name: key, value: `${field.left_pct.toFixed(1)}%` };
};

const build = (options) => createStubbleScene({ ...options, data: props.data });
const scene = shallowRef(null);
watch([scene, cut], () => scene.value?.setCut(cut.value), { flush: 'sync' });
</script>

<template>
  <SceneViewer v-model:view="view" :views="VIEWS" :build="build" :description="description" @ready="scene = $event">
    <template #heading>
      <div v-if="view === 'cut'" class="mb-1">
        <label for="cut-height" class="d-flex justify-content-between">
          <span>Cutting height</span><strong>{{ cut }} cm</strong>
        </label>
        <input
          id="cut-height" v-model.number="cut" type="range" class="form-range"
          min="0" max="44" step="1"
        >
      </div>
      <p class="mb-0"><strong>{{ heading.title }}</strong></p>
      <p class="detail">{{ heading.detail }}</p>
    </template>
    <template #label="{ mark }">
      <span class="scene-label" :class="{ field: view === 'compare', height: mark.key === 'cut' }">
        {{ labelText(mark.key).name }}
        <b v-if="labelText(mark.key).value">{{ labelText(mark.key).value }}</b>
      </span>
    </template>

    <dl class="key">
      <dt>Height</dt>
      <dd v-if="view === 'stand'">
        Centimeters above the ground. Only the lowest 44 cm was sliced and weighed. The pale tops
        are not to scale.
      </dd>
      <dd v-else-if="view === 'cut'">
        Centimeters above the ground, up to the cut. The part above it is lifted to show the gap.
      </dd>
      <dd v-else>Centimeters from the ground to the top of one stubble stem</dd>

      <template v-if="view === 'compare'">
        <dt>Percent</dt>
        <dd>Estimated share of the stem weight left in the field</dd>
      </template>
      <template v-else>
        <dt>Width</dt>
        <dd>Heavier slices are wider. All stems are drawn thicker than life.</dd>
      </template>

      <dt>Color</dt>
      <dd v-if="view === 'compare'">
        <span class="swatch" :style="{ background: COLORS.published }"></span>Published
        <span class="swatch ms-3" :style="{ background: COLORS.new }"></span>Made up for this example
      </dd>
      <dd v-else>
        Dry weight of each 4 cm slice, from {{ sliceRange[0] }} g
        <span class="ramp" :style="{ background: `linear-gradient(90deg, ${COLORS.light}, ${COLORS.dark})` }"></span>
        to {{ sliceRange[1] }} g
      </dd>

      <dt>Position</dt>
      <dd v-if="view === 'compare'">Grouped by field, in the order the file lists them</dd>
      <dd v-else>Arbitrary. The study counted stems but didn't map them.</dd>

      <dt>Source</dt>
      <dd><StudySource :source="data.source" :columns="COLUMNS[view === 'compare' ? 'stubble' : 'slices']" /></dd>
    </dl>
  </SceneViewer>
</template>

<style scoped src="@/assets/scene-key.css"></style>
<style scoped>
.scene-label {
  display: block;
  transform: translate(-50%, 0);
  font-size: 0.8125rem;
  line-height: 1.2;
  text-align: center;
  white-space: nowrap;
}
.scene-label.height {
  position: absolute;
  bottom: 0.25rem;
  transform: none;
  padding: 0.125rem 0.4rem;
  background: rgb(255 255 255 / 88%);
  font-weight: bold;
}
.scene-label.field {
  width: 3.75rem;
  font-size: 0.75rem;
  white-space: normal;
}
.scene-label b {
  display: block;
}
.form-range::-webkit-slider-thumb { background: #d9650b; }
.form-range::-moz-range-thumb { background: #d9650b; }
.swatch {
  display: inline-block;
  width: 0.75rem;
  height: 0.75rem;
  border-radius: 50%;
  margin-right: 0.4rem;
}
.ramp {
  display: inline-block;
  width: 6rem;
  height: 0.625rem;
  margin: 0 0.25rem;
}
@media (max-width: 575.98px) {
  .scene-label.field {
    width: 2.7rem;
    font-size: 0.6875rem;
  }
}
</style>
