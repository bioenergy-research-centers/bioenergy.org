<script setup>
// The use case's grid seen at an angle: three crops against three pretreatments, with a tower
// on each cell that has a study and an outline on each of the six that does not.
import example from '@/examples/drought-and-fuel/drought_and_fuel.json';
import { RESULT_COLOR } from '@/utils/droughtScene';

const HALF = { x: 54, y: 27 };          // half a diamond tile
const ORIGIN = { x: 300, y: 92 };
const TOWER = { up: 64, flat: 42, down: 22 };
const WIDE = 22;                        // half the width of a tower

const at = (row, column) => ({
  x: ORIGIN.x + (column - row) * HALF.x,
  y: ORIGIN.y + (column + row) * HALF.y,
});
const diamond = ({ x, y }, scale = 1) => [
  [x, y - HALF.y * scale], [x + HALF.x * scale, y],
  [x, y + HALF.y * scale], [x - HALF.x * scale, y],
].map((point) => point.map((n) => n.toFixed(1)).join(',')).join(' ');

const studyAt = (crop, pretreatment) => example.studies
  .find((study) => study.crop === crop && study.pretreatment === pretreatment);

const cells = example.crops.flatMap((crop, row) => example.pretreatments.map((pretreatment, column) => {
  const spot = at(row, column);
  const study = studyAt(crop, pretreatment);
  const height = study ? TOWER[study.conversion] : 0;
  return {
    key: `${crop}-${pretreatment}`,
    depth: row + column,
    tile: diamond(spot),
    study,
    color: study ? RESULT_COLOR[study.conversion] : null,
    // A flat-topped box: the tower's left and right faces, then its lid.
    left: `${spot.x - WIDE},${spot.y - height} ${spot.x},${spot.y - height + 11} ${spot.x},${spot.y + 11} ${spot.x - WIDE},${spot.y}`,
    right: `${spot.x + WIDE},${spot.y - height} ${spot.x},${spot.y - height + 11} ${spot.x},${spot.y + 11} ${spot.x + WIDE},${spot.y}`,
    lid: diamond({ x: spot.x, y: spot.y - height }, 0.41),
  };
})).sort((a, b) => a.depth - b.depth);

const label = `Grid of ${example.crops.length} crops against ${example.pretreatments.length} pretreatments drawn at an angle. ${example.studies.length} cells carry a tower; the other ${cells.length - example.studies.length} are empty outlines.`;
</script>

<template>
  <svg viewBox="0 0 600 240" role="img" :aria-label="label">
    <rect width="600" height="240" fill="#f3f7fa" />
    <g v-for="cell in cells" :key="cell.key">
      <polygon
        :points="cell.tile"
        :fill="cell.study ? '#e6ddc8' : '#f0ebdf'"
        stroke="#d6cdb6"
      />
      <template v-if="cell.study">
        <polygon :points="cell.left" :fill="cell.color" opacity="0.72" />
        <polygon :points="cell.right" :fill="cell.color" />
        <polygon :points="cell.lid" :fill="cell.color" opacity="0.5" stroke="#fff" />
      </template>
    </g>
  </svg>
</template>
