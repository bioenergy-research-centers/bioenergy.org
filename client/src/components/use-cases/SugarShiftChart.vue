<script setup>
// What drought did to the sorghum's soluble sugar and its starch, at both field sites. One thin
// line per cultivar, with their average drawn over the top: the point is that nearly all of
// them lean the same way, not which cultivar is which.
import { computed } from 'vue';
import StudySource from '@/components/use-cases/StudySource.vue';

const props = defineProps({
  rows: { type: Array, required: true },       // the notebook's forage.rows
  gain: { type: Number, required: true },      // and the shift it measured, in points of dry biomass
  loss: { type: Number, required: true },
  source: { type: Object, required: true },
});

const SITES = [
  { id: 'KARE', name: 'Parlier (KARE)' },
  { id: 'WREC', name: 'Five Points (WREC)' },
];
const MEASURES = [
  { id: 'WSC', name: 'Soluble sugar', color: '#d9650b' },
  { id: 'Starch', name: 'Starch', color: '#2f6fd0' },
];
const STEPS = [
  { water: 'Control', name: 'Watered' },
  { water: 'Pre', name: 'Drought' },
];

const WIDTH = 580;
const HEIGHT = 340;
const PANEL = { width: 232, height: 118 };
const GAP = { x: 46, y: 46 };
const LEFT = 58;               // room for the tick numbers and the axis title beside them
const TOP = 30;
const MAX = 32;                                // percent of dry biomass, both measures

const panelAt = (row, column) => ({
  x: LEFT + column * (PANEL.width + GAP.x),
  y: TOP + row * (PANEL.height + GAP.y),
});
const xOf = (panel, step) => panel.x + (step ? PANEL.width * 0.78 : PANEL.width * 0.22);
const yOf = (panel, value) => panel.y + PANEL.height - (value / MAX) * PANEL.height;

const cultivars = computed(() => [...new Set(props.rows.map((row) => row.cultivar))]);
const valueOf = (site, water, measure, cultivar) =>
  props.rows.find((row) => row.site === site && row.water === water && row.cultivar === cultivar)?.[measure];

const panels = computed(() => MEASURES.flatMap((measure, row) => SITES.map((site, column) => {
  const panel = panelAt(row, column);
  const lines = cultivars.value.map((cultivar) => {
    const values = STEPS.map((step) => valueOf(site.id, step.water, measure.id, cultivar));
    return {
      cultivar,
      points: values.map((value, step) => `${xOf(panel, step).toFixed(1)},${yOf(panel, value).toFixed(1)}`),
      values,
    };
  });
  const mean = STEPS.map((step, i) =>
    lines.reduce((sum, line) => sum + line.values[i], 0) / lines.length);
  return {
    key: `${measure.id}-${site.id}`,
    title: `${measure.name} \u00b7 ${site.name}`,
    color: measure.color,
    panel,
    lines,
    mean,
    meanPoints: mean.map((value, step) => `${xOf(panel, step).toFixed(1)},${yOf(panel, value).toFixed(1)}`),
    ticks: [0, 10, 20, 30].map((value) => ({ value, y: yOf(panel, value) })),
    steps: STEPS.map((step, i) => ({ ...step, x: xOf(panel, i) })),
  };
})));

</script>

<template>
  <figure class="mb-4">
    <figcaption>
      <strong>What drought left in the biomass</strong>
      <span class="reading">
        Averaged over six cultivars, soluble sugar rose {{ gain }} points of dry biomass while
        starch fell {{ loss }}.
      </span>
    </figcaption>
    <svg
      :viewBox="`0 0 ${WIDTH} ${HEIGHT}`" role="img"
      aria-label="Four small charts, one for each of soluble sugar and starch at each of two field sites. In every panel a thin line per cultivar runs from the watered plots to the drought plots. Soluble sugar rises at both sites; starch falls."
    >
      <g v-for="panel in panels" :key="panel.key">
        <text :x="panel.panel.x" :y="panel.panel.y - 10" class="panel-title">{{ panel.title }}</text>
        <g v-for="tick in panel.ticks" :key="tick.value">
          <line
            :x1="panel.panel.x" :x2="panel.panel.x + PANEL.width"
            :y1="tick.y" :y2="tick.y" class="grid"
          />
          <text :x="panel.panel.x - 8" :y="tick.y + 4" text-anchor="end">{{ tick.value }}</text>
        </g>
        <polyline v-for="line in panel.lines" :key="line.cultivar" :points="line.points.join(' ')" class="one" />
        <polyline :points="panel.meanPoints.join(' ')" class="mean" :style="{ stroke: panel.color }" />
        <circle
          v-for="(point, i) in panel.meanPoints" :key="i"
          :cx="point.split(',')[0]" :cy="point.split(',')[1]" r="4"
          class="dot" :style="{ fill: panel.color }"
        />
        <text
          v-for="step in panel.steps" :key="step.water"
          :x="step.x" :y="panel.panel.y + PANEL.height + 18" text-anchor="middle"
        >
          {{ step.name }}
        </text>
      </g>
      <text
        class="axis-title" :transform="`translate(14 ${HEIGHT / 2}) rotate(-90)`"
        text-anchor="middle"
      >
        Percent of dry biomass
      </text>
    </svg>
    <p class="key">
      Thin lines: each of the six cultivars. Thick line: their average. Soluble sugar is the
      water-soluble carbohydrate (WSC) column; “Drought” is the treatment that withheld water
      before flowering.
    </p>
    <p class="source">
      Source: <StudySource :source="source" :columns="['WSC', 'Starch']" />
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
}
text {
  font-size: 13px;
  fill: #5a6268;
}
.panel-title {
  fill: #212529;
  font-weight: bold;
}
.grid { stroke: #e5e5e5; }
.one { fill: none; stroke: #adb5bd; stroke-width: 1.25; }
.mean { fill: none; stroke-width: 2.5; stroke-linecap: round; }
.dot { stroke: #fff; stroke-width: 1.5; }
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
