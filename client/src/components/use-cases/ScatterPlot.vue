<script setup>
// A scatter plot that reads out the point nearest the pointer.
//
// points: { x, y, color, reading, pale?, name? }. `name` prints beside the point.
// xAxis and yAxis: { title, min, max, ticks: [[value, text], ...], log? }
import { computed, ref } from 'vue';

const props = defineProps({
  title: { type: String, required: true },
  description: { type: String, required: true },
  hint: { type: String, required: true },
  points: { type: Array, required: true },
  xAxis: { type: Object, required: true },
  yAxis: { type: Object, required: true },
  diagonal: { type: Boolean, default: false },
});

const WIDTH = 560;
const HEIGHT = 340;
const PLOT = { left: 52, right: 24, top: 30, bottom: 48 };
const REACH = 24;

const share = (value, { min, max, log }) =>
  (log ? Math.log(value / min) / Math.log(max / min) : (value - min) / (max - min));
const x = (value) => PLOT.left + share(value, props.xAxis) * (WIDTH - PLOT.left - PLOT.right);
const y = (value) => HEIGHT - PLOT.bottom - share(value, props.yAxis) * (HEIGHT - PLOT.top - PLOT.bottom);

const drawn = computed(() => props.points.map((point) => ({ ...point, cx: x(point.x), cy: y(point.y) })));
const ends = computed(() => [
  Math.max(props.xAxis.min, props.yAxis.min), Math.min(props.xAxis.max, props.yAxis.max)]);

const svg = ref(null);
const pointer = ref(null);
const nearest = computed(() => {
  if (!pointer.value) return null;
  const away = (point) => Math.hypot(point.cx - pointer.value.x, point.cy - pointer.value.y);
  const closest = drawn.value.reduce((best, point) => (away(point) < away(best) ? point : best));
  return away(closest) <= REACH ? closest : null;
});
function follow(event) {
  const box = svg.value.getBoundingClientRect();
  const scale = WIDTH / box.width;
  pointer.value = { x: (event.clientX - box.left) * scale, y: (event.clientY - box.top) * scale };
}
</script>

<template>
  <figure class="mb-4">
    <figcaption>
      <strong>{{ title }}</strong>
      <span class="reading">{{ nearest?.reading ?? hint }}</span>
    </figcaption>
    <slot></slot>
    <svg
      ref="svg" :viewBox="`0 0 ${WIDTH} ${HEIGHT}`" role="img" :aria-label="description"
      @pointermove="follow" @pointerdown="follow" @pointerleave="pointer = null"
    >
      <g v-for="[value, text] in yAxis.ticks" :key="text">
        <line :x1="PLOT.left" :x2="WIDTH - PLOT.right" :y1="y(value)" :y2="y(value)" class="grid" />
        <text :x="PLOT.left - 8" :y="y(value) + 4" text-anchor="end">{{ text }}</text>
      </g>
      <text v-for="[value, text] in xAxis.ticks" :key="text" :x="x(value)" :y="HEIGHT - 28" text-anchor="middle">
        {{ text }}
      </text>
      <text x="0" y="14">{{ yAxis.title }}</text>
      <text :x="WIDTH - PLOT.right" :y="HEIGHT - 6" text-anchor="end">{{ xAxis.title }}</text>
      <line
        v-if="diagonal" class="diagonal"
        :x1="x(ends[0])" :y1="y(ends[0])" :x2="x(ends[1])" :y2="y(ends[1])"
      />
      <circle
        v-for="(point, i) in drawn" :key="i" class="point"
        :cx="point.cx" :cy="point.cy" r="4.5" :fill="point.color" :fill-opacity="point.pale ? 0.4 : 1"
      />
      <template v-for="(point, i) in drawn" :key="i">
        <text v-if="point.name" :x="point.cx - 10" :y="point.cy + 4" text-anchor="end" class="name">
          {{ point.name }}
        </text>
      </template>
      <circle v-if="nearest" class="nearest" :cx="nearest.cx" :cy="nearest.cy" r="7" />
    </svg>
    <p v-if="$slots.source" class="source">Source: <slot name="source"></slot></p>
  </figure>
</template>

<style scoped>
figcaption strong,
.reading {
  display: block;
}
.reading {
  font-size: 0.9375rem;
  min-height: 1.5em;
}
svg {
  width: 100%;
  height: auto;
}
text {
  font-size: 13px;
  fill: #5a6268;
}
.source {
  margin: 0.25rem 0 0;
  font-size: 0.8125rem;
}
.name {
  font-weight: bold;
  fill: #212529;
}
.grid { stroke: #e5e5e5; }
.diagonal { stroke: #5a6268; stroke-width: 1.5; stroke-dasharray: 5 4; }
.point { stroke: #fff; stroke-width: 1; }
.nearest { fill: none; stroke: #212529; stroke-width: 2; }
</style>
