<script setup>
// The use case's Cut view: one square meter of the trial, cut at the usual commercial height.
import example from '@/examples/miscanthus-cutting-height/miscanthus_cutting_height.json';
import { squareMeter } from '@/utils/cuttingHeight';
import { COLORS } from '@/utils/stubbleScene';

const CUT = 30;             // cm, the median commercial cut
const MEASURED = 44;
const LIFT = 10;            // gap opened above the cut
const SCALE = 2.6;          // pixels per cm
const [TURN, TILT] = [0.53, 0.19];      // camera angles, in radians
const SOIL = 53;            // half the width
const BLADE = 60;

const flat = (x, up, z) => [
  300 + (x * Math.cos(TURN) - z * Math.sin(TURN)) * SCALE,
  192 + ((x * Math.sin(TURN) + z * Math.cos(TURN)) * Math.sin(TILT) - up * Math.cos(TILT)) * SCALE,
];
const square = (half, up) => [[-half, -half], [half, -half], [half, half], [-half, half]]
  .map(([x, z]) => flat(x, up, z).map((n) => n.toFixed(1)).join(',')).join(' ');

const mix = (share) => `#${[1, 3, 5].map((i) => {
  const [light, dark] = [COLORS.light, COLORS.dark].map((color) => parseInt(color.slice(i, i + 2), 16));
  return Math.round(light + (dark - light) * share).toString(16).padStart(2, '0');
}).join('')}`;

const meter = squareMeter(example.plots)
  .map((stem) => ({ ...stem, grams: stem.slices.reduce((sum, g) => sum + g, 0) }));
const heaviest = Math.max(...meter.map((stem) => stem.grams));
const stems = meter.map(({ x, z, grams }) => {
  const [left, ground] = flat(x, 0, z);
  const y = (up) => flat(x, up, z)[1];
  return {
    left: left - 3, ground, cut: y(CUT), lifted: y(CUT + LIFT), measured: y(MEASURED + LIFT), color: mix(grams / heaviest),
  };
}).sort((a, b) => a.ground - b.ground);     // the nearest ones are drawn last
</script>

<template>
  <svg viewBox="0 0 600 240" role="img" aria-label="Miscanthus stems on a square of soil, cut at 30 centimeters. An orange sheet marks the cut, with the stubble below it and the harvested stems lifted above.">
    <rect width="600" height="240" fill="#f3f6ec" />
    <polygon :points="square(SOIL, -3)" fill="#b9a988" />
    <polygon :points="square(SOIL, 0)" fill="#d8ccb4" />
    <rect
      v-for="(stem, i) in stems" :key="`stubble-${i}`"
      :x="stem.left" :y="stem.cut" width="6" :height="stem.ground - stem.cut" :fill="stem.color"
    />
    <polygon :points="square(BLADE, CUT)" :fill="COLORS.cut" fill-opacity="0.25" :stroke="COLORS.cut" stroke-width="2" />
    <g v-for="(stem, i) in stems" :key="`harvest-${i}`" opacity="0.6">
      <rect :x="stem.left" y="0" width="6" :height="stem.measured" fill="#c9cfae" />
      <rect :x="stem.left" :y="stem.measured" width="6" :height="stem.lifted - stem.measured" :fill="stem.color" />
    </g>
  </svg>
</template>
