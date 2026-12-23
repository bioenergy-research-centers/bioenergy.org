<script setup>
// A poplar leaf whose veins lead out to catalog records.
const CENTER = { x: 190, y: 118 };

// Broad and rounded like an aspen leaf, with a short point on the right and toothed edges.
const outline = Array.from({ length: 180 }, (_, i) => {
  const angle = (i / 180) * 2 * Math.PI;
  const tip = Math.max(0, Math.cos(angle)) ** 14 * 26;
  const notch = Math.max(0, -Math.cos(angle)) ** 24 * 20;
  const teeth = Math.abs(Math.cos(angle)) > 0.985 ? 0 : (i % 4 < 2 ? 2.4 : -1);
  const reach = 90 + tip - notch + teeth;
  return `${(CENTER.x + reach * Math.cos(angle)).toFixed(1)},${(CENTER.y + reach * 0.94 * Math.sin(angle)).toFixed(1)}`;
}).join(' ');

const veins = [
  [118, 150, 44], [150, 192, 34], [186, 226, 38], [222, 252, 58],
].flatMap(([from, to, end]) => [
  `M${from} 118Q${(from + to) / 2} 112 ${to} ${end}`,
  `M${from} 118Q${(from + to) / 2} 124 ${to} ${236 - end}`,
]);
const records = [{ y: 40 }, { y: 100 }, { y: 160 }];
</script>

<template>
  <svg viewBox="0 0 600 240" role="img" aria-label="A poplar leaf with lines leading from its tip to three catalog records.">
    <rect width="600" height="240" fill="#e4efdb" />
    <path
      v-for="record in records" :key="record.y"
      :d="`M302 118C352 118 352 ${record.y + 20} 398 ${record.y + 20}`" class="link"
    />
    <path d="M112 118C84 120 62 134 38 164" class="stalk" />
    <polygon :points="outline" fill="#04652f" />
    <path d="M112 118H296" class="vein main" />
    <path v-for="vein in veins" :key="vein" :d="vein" class="vein" />
    <g v-for="record in records" :key="`card-${record.y}`" :transform="`translate(398 ${record.y})`">
      <rect width="170" height="40" fill="#fff" />
      <rect x="12" y="11" width="112" height="6" fill="#04652f" />
      <rect x="12" y="24" width="146" height="4" fill="#c4d3bb" />
    </g>
    <circle cx="302" cy="118" r="5" fill="#d9650b" />
  </svg>
</template>

<style scoped>
.vein { fill: none; stroke: #b9dcae; stroke-width: 1.75; stroke-linecap: round; }
.main { stroke-width: 3; }
.stalk { fill: none; stroke: #04652f; stroke-width: 6; stroke-linecap: round; }
.link { fill: none; stroke: #d9650b; stroke-width: 2; }
</style>
