<script setup>
// Side view of every stubble height in the use case: 48 published, then 24 made up.
import { COLORS } from '@/utils/stubbleScene';
import example from '@/examples/miscanthus-cutting-height/miscanthus_cutting_height.json';

const GROUND = 214;
const stems = example.fields
  .flatMap((field) => field.cut_cm.map((height) => ({ height, color: COLORS[field.source === 'published' ? 'published' : 'new'] })))
  .map((stem, i) => ({ ...stem, x: 20 + i * 7.8 }));
</script>

<template>
  <svg viewBox="0 0 600 240" role="img" aria-label="Side view of miscanthus stubble: 48 stems from commercial fields in green, and 24 shorter and taller stems from a made-up field in orange.">
    <rect width="600" height="240" fill="#f3f6ec" />
    <rect
      v-for="(stem, i) in stems" :key="i"
      :x="stem.x" :y="GROUND - stem.height * 3.6" width="5" :height="stem.height * 3.6" :fill="stem.color"
    />
    <rect :y="GROUND" width="600" height="26" fill="#d8ccb4" />
  </svg>
</template>
