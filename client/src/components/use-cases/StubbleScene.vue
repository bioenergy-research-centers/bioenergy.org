<script setup>
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from 'vue';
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

const labels = ref([]);
const labelText = (key) => {
  if (key === 'meter') return { name: '1 meter' };
  if (key === 'cut') return { name: `${cut.value} cm` };
  const field = props.data.fields.find((item) => item.name === key);
  return { name: key, value: `${field.left_pct.toFixed(1)}% left` };
};

const stage = ref(null);
const canvas = ref(null);
const failed = ref(false);
const scene = shallowRef(null);
let observer = null;
let unmounted = false;

onMounted(async () => {
  try {
    const [THREE, { OrbitControls }] = await Promise.all([
      import('three'),
      import('three/examples/jsm/controls/OrbitControls.js'),
    ]);
    if (unmounted) return;
    scene.value = createStubbleScene({
      THREE,
      OrbitControls,
      canvas: canvas.value,
      data: props.data,
      reducedMotion: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
    });
  } catch (error) {
    // No WebGL, or the library did not load. The chart and table carry the same numbers.
    console.error('3D view unavailable', error);
    failed.value = true;
    return;
  }
  scene.value.onRender((marks) => { labels.value = marks; });
  observer = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (width && height) scene.value.resize(width, height, window.devicePixelRatio);
  });
  observer.observe(stage.value);
  scene.value.setCut(cut.value);
  scene.value.setView(view.value);
});

onBeforeUnmount(() => {
  unmounted = true;
  observer?.disconnect();
  scene.value?.dispose();
});

watch(view, (value) => scene.value?.setView(value));
watch(cut, (value) => scene.value?.setCut(value));
</script>

<template>
  <section class="viewer" aria-label="3D view of the data">
    <div class="btn-group w-100" role="group" aria-label="Choose what to show">
      <button
        v-for="item in VIEWS" :key="item.id" type="button"
        class="btn view-button" :class="{ active: view === item.id }"
        :aria-pressed="view === item.id"
        @click="view = item.id"
      >
        {{ item.name }}
      </button>
    </div>

    <div ref="stage" class="stage">
      <p v-if="failed" class="fallback">
        Your browser can't show the 3D view. The chart and table on this page have the same numbers.
      </p>
      <template v-else>
        <canvas ref="canvas" role="img" :aria-label="description"></canvas>
        <span
          v-for="mark in labels" :key="mark.key"
          class="scene-label" :class="{ field: view === 'compare', height: mark.key === 'cut' }"
          :style="{ transform: `translate(${mark.left}px, ${mark.top}px)` }"
          aria-hidden="true"
        >
          <span>
            {{ labelText(mark.key).name }}
            <b v-if="labelText(mark.key).value">{{ labelText(mark.key).value }}</b>
          </span>
        </span>
      </template>
    </div>

    <div class="caption">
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
    </div>
  </section>
</template>

<style scoped>
.viewer {
  background: #fff;
  border: 1px solid #ddd;
  display: flex;
  flex-direction: column;
}
.view-button {
  border: 0;
  border-bottom: 3px solid transparent;
  border-radius: 0;
  padding: 0.75rem 0.25rem;
  color: #212529;
}
.view-button:hover {
  background: #f3f6ec;
}
.view-button.active {
  border-bottom-color: #04652f;
  color: #04652f;
  font-weight: bold;
}
.stage {
  position: relative;
  flex: 1 1 auto;
  height: 340px;
  overflow: hidden;
  background: linear-gradient(#f3f7fa, #f3f6ec);
}
canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  cursor: grab;
}
canvas:active {
  cursor: grabbing;
}
.scene-label {
  position: absolute;
  top: 0;
  left: 0;
  pointer-events: none;
}
.scene-label > span {
  display: block;
  transform: translate(-50%, 0);
  font-size: 0.8125rem;
  line-height: 1.2;
  text-align: center;
  white-space: nowrap;
}
.scene-label.height > span {
  transform: translate(0.4rem, -50%);
  font-weight: bold;
}
.scene-label.field > span {
  width: 5.25rem;
  white-space: normal;
}
.scene-label b {
  display: block;
}
.fallback {
  padding: 2rem;
}
.caption {
  padding: 0.875rem 1rem;
  font-size: 0.9375rem;
  border-top: 1px solid #eee;
  min-height: 7.5rem;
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
  .scene-label.field > span {
    width: 3.4rem;
    font-size: 0.6875rem;
  }
}
</style>
