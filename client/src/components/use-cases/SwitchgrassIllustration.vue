<script setup>
// The use case's map seen at an angle: Texas yields, standing where each plant came from.
import map from '@/data/usMap.json';
import example from '@/examples/switchgrass-fuel-and-winter/switchgrass_fuel_and_winter.json';
import { GROUP_COLORS, placePlants, plantList, project } from '@/utils/switchgrass';

const SCALE = 0.142;      // pixels per kilometer
const TILT = 0.52;        // how much the angle shortens north to south
const TALLEST = 66;
const flat = ([east, north]) => [318 + east * SCALE, 126 - north * SCALE * TILT];

const land = map.states
  .map((ring) => `M${ring.map(([lon, lat]) => flat(project(lat, lon)).map((n) => n.toFixed(1))).join('L')}Z`)
  .join('');
const plants = plantList(example).filter((plant) => plant.yields.Texas);
const heaviest = Math.max(...plants.map((plant) => plant.yields.Texas));
const columns = placePlants(plants, 30)
  .sort((a, b) => b.north - a.north)     // the nearest ones are drawn last
  .map((plant) => {
    const [x, y] = flat([plant.east, plant.north]);
    return { x, y, height: (plant.yields.Texas / heaviest) * TALLEST, color: GROUP_COLORS[plant.group] };
  });
</script>

<template>
  <svg viewBox="0 0 600 240" role="img" aria-label="Map of the eastern and central United States with a column for each switchgrass plant. Tall orange columns rise from the Gulf states, and short green and blue ones from the north and east.">
    <rect width="600" height="240" fill="#f3f7fa" />
    <path :d="land" fill="#e6ddc8" stroke="#fff" />
    <rect
      v-for="(column, i) in columns" :key="i"
      :x="column.x - 1.75" :y="column.y - column.height" width="3.5" :height="column.height" :fill="column.color"
    />
  </svg>
</template>
