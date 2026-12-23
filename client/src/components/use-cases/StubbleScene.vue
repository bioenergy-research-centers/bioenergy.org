<script setup>
import { computed, shallowRef, watch } from 'vue';
import SceneViewer from '@/components/use-cases/SceneViewer.vue';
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

const left = computed(() => leftBehind(cut.value, props.data.heights_cm, props.data.left_pct));
const leftTons = computed(() => (left.value / 100) * props.data.standing_t_ha);
const stemCount = computed(() => Math.round(
  props.data.plots.reduce((sum, plot) => sum + plot.stems_per_m2, 0) / props.data.plots.length));
const sliceRange = computed(() => {
  const grams = props.data.plots.flatMap((plot) => plot.slice_g);
  return [Math.min(...grams).toFixed(1), Math.max(...grams).toFixed(1)];
});
const description = computed(() => ({
  stand: `3D drawing of one square meter of miscanthus with ${stemCount.value} stems.`,
  cut: `3D drawing of one square meter of miscanthus cut at ${cut.value} cm. ${left.value.toFixed(1)}% of the stem mass is left behind.`,
  compare: '3D drawing of measured stubble in four commercial fields and two made-up fields. The table on this page has the same numbers.',
}[view.value]));

const labelText = (key) => {
  if (key === 'meter') return { name: '1 meter' };
  if (key === 'cut') return { name: `${cut.value} cm` };
  const field = props.data.fields.find((item) => item.name === key);
  return { name: key, value: `${field.left_pct.toFixed(1)}% left` };
};

const build = (options) => createStubbleScene({ ...options, data: props.data });
const scene = shallowRef(null);
watch([scene, cut], () => scene.value?.setCut(cut.value), { flush: 'sync' });
</script>

<template>
  <SceneViewer v-model:view="view" :views="VIEWS" :build="build" :description="description" @ready="scene = $event">
    <template #label="{ mark }">
      <span class="scene-label" :class="{ field: view === 'compare', height: mark.key === 'cut' }">
        {{ labelText(mark.key).name }}
        <b v-if="labelText(mark.key).value">{{ labelText(mark.key).value }}</b>
      </span>
    </template>

    <template v-if="view === 'cut'">
      <label for="cut-height" class="d-flex justify-content-between">
        <span>Cutting height</span><strong>{{ cut }} cm</strong>
      </label>
      <input
        id="cut-height" v-model.number="cut" type="range" class="form-range"
        min="0" max="44" step="1"
      >
      <p class="mb-0">
        <strong>{{ left.toFixed(1) }}% of the stem stays in the field,</strong>
        about {{ leftTons.toFixed(1) }} of the {{ data.standing_t_ha.toFixed(1) }} metric tons
        of stems standing on each hectare.
      </p>
    </template>
    <template v-else-if="view === 'compare'">
      <p class="mb-1">
        <span class="swatch" :style="{ background: COLORS.published }"></span>Published, commercial fields
        <span class="swatch ms-3" :style="{ background: COLORS.new }"></span>Made up, your field
      </p>
      <p class="mb-0">Each stem is one measurement, drawn at the height it was cut.</p>
    </template>
    <template v-else>
      <p class="mb-1">
        Weight of each 4 cm slice: {{ sliceRange[0] }} g
        <span class="ramp" :style="{ background: `linear-gradient(90deg, ${COLORS.light}, ${COLORS.dark})` }"></span>
        {{ sliceRange[1] }} g
      </p>
      <p class="mb-0">
        One square meter with {{ stemCount }} stems, the trial average. Only the lowest 44 cm was
        sliced and weighed, so the tops are pale. Stems are drawn thicker than life.
      </p>
    </template>
  </SceneViewer>
</template>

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
  transform: translate(0.4rem, -50%);
  font-weight: bold;
}
.scene-label.field {
  width: 5.25rem;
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
    width: 3.4rem;
    font-size: 0.6875rem;
  }
}
</style>
