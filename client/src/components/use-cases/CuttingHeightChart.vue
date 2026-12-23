<script setup>
import { computed, ref } from 'vue';
import StudySource from '@/components/use-cases/StudySource.vue';
import { leftBehind } from '@/utils/cuttingHeight';

const props = defineProps({
  data: { type: Object, required: true },
  cut: { type: Number, required: true },
});
const emit = defineEmits(['update:cut']);

const WIDTH = 560;
const HEIGHT = 282;
const PLOT = { left: 44, right: 12, top: 26, bottom: 52 };
const MAX_CM = 50;
const MAX_PCT = 30;
const x = (cm) => PLOT.left + (cm / MAX_CM) * (WIDTH - PLOT.left - PLOT.right);
const y = (pct) => HEIGHT - PLOT.bottom - (pct / MAX_PCT) * (HEIGHT - PLOT.top - PLOT.bottom);

const line = (percents) =>
  props.data.heights_cm.map((cm, i) => `${x(cm).toFixed(1)},${y(percents[i]).toFixed(1)}`);
const average = computed(() => `M${line(props.data.left_pct).join('L')}`);
const band = computed(() =>
  `M${line(props.data.left_pct_max).join('L')}L${line(props.data.left_pct_min).reverse().join('L')}Z`);
const commercialCuts = computed(() =>
  props.data.fields.filter((field) => field.source === 'published').flatMap((field) => field.cut_cm));

// Pointing at the chart reads it at that height; clicking moves the cut there.
const pointed = ref(null);
const shown = computed(() => pointed.value ?? props.cut);
const at = (percents) => leftBehind(shown.value, props.data.heights_cm, percents);
const reading = computed(() => ({
  average: at(props.data.left_pct).toFixed(1),
  low: at(props.data.left_pct_min).toFixed(0),
  high: at(props.data.left_pct_max).toFixed(0),
}));

const svg = ref(null);
function heightAt(event) {
  const box = svg.value.getBoundingClientRect();
  const position = ((event.clientX - box.left) / box.width) * WIDTH;
  const cm = ((position - PLOT.left) / (WIDTH - PLOT.left - PLOT.right)) * MAX_CM;
  return Math.round(Math.min(Math.max(cm, 0), 44));
}
</script>

<template>
  <figure class="mb-4">
    <figcaption>
      <strong>Share of the stem weight left behind at each cutting height</strong>
      <span class="reading">
        Cut at {{ shown }} cm: {{ reading.average }}% left (plots ranged from {{ reading.low }}%
        to {{ reading.high }}%)
      </span>
    </figcaption>
    <svg
      ref="svg"
      :viewBox="`0 0 ${WIDTH} ${HEIGHT}`"
      role="img"
      :aria-label="`Line chart. The share of stem weight left behind rises steadily with cutting height, from 0% at the ground to ${data.left_pct.at(-1).toFixed(0)}% at 44 cm.`"
      @pointermove="pointed = heightAt($event)"
      @pointerleave="pointed = null"
      @click="emit('update:cut', heightAt($event))"
    >
      <text x="0" y="12">Stem dry weight left behind (%)</text>
      <g v-for="pct in [0, 10, 20, 30]" :key="pct">
        <line :x1="PLOT.left" :x2="WIDTH - PLOT.right" :y1="y(pct)" :y2="y(pct)" class="grid" />
        <text :x="PLOT.left - 8" :y="y(pct) + 4" text-anchor="end">{{ pct }}%</text>
      </g>
      <text v-for="cm in [0, 10, 20, 30, 40, 50]" :key="cm" :x="x(cm)" :y="y(0) + 30" text-anchor="middle">
        {{ cm }}
      </text>
      <text :x="WIDTH - PLOT.right" :y="HEIGHT - 4" text-anchor="end">Cutting height (cm)</text>
      <line
        v-for="(cm, i) in commercialCuts" :key="i"
        :x1="x(cm)" :x2="x(cm)" :y1="y(0) + 3" :y2="y(0) + 13" class="stem"
      />
      <path :d="band" class="band" />
      <path :d="average" class="average" />
      <line :x1="x(shown)" :x2="x(shown)" :y1="y(MAX_PCT)" :y2="y(0)" class="cut" />
      <circle :cx="x(shown)" :cy="y(Number(reading.average))" r="5" class="point" />
    </svg>
    <p class="key">
      Green line: average of eight trial plots, with their range shaded. Small green marks: stubble
      heights in the four commercial fields. Orange: your cut.
    </p>
    <p class="source">
      Source: <StudySource :source="data.source" :columns="['4 stem stem dry biomass (g)', 'stem_height']" />
    </p>
  </figure>
</template>

<style scoped>
figcaption strong,
.reading {
  display: block;
}
.reading {
  font-size: 0.9375rem;
}
svg {
  width: 100%;
  height: auto;
  cursor: crosshair;
}
text {
  font-size: 13px;
  fill: #5a6268;
}
.grid { stroke: #e5e5e5; }
.band { fill: #04652f; opacity: 0.1; }
.average { fill: none; stroke: #04652f; stroke-width: 2; stroke-linejoin: round; }
.stem { stroke: #04652f; stroke-width: 1.5; opacity: 0.45; }
.cut { stroke: #d9650b; stroke-width: 2; }
.point { fill: #d9650b; stroke: #fff; stroke-width: 2; }
.key {
  font-size: 0.8125rem;
  color: #5a6268;
  margin: 0;
}
.source {
  margin: 0.25rem 0 0;
  font-size: 0.8125rem;
}
</style>
