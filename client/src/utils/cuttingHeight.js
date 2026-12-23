// Calculations and stem layout for the miscanthus cutting-height use case. The numbers come
// from examples/miscanthus-cutting-height/miscanthus_cutting_height.json, which the example
// notebook writes, so the page and the notebook always agree.

// Percent of stem mass below a cut, by straight-line interpolation. Heights past the last
// measured slice use its value, as np.interp does in the notebook.
export function leftBehind(cutCm, heights, percents) {
  if (cutCm <= heights[0]) return percents[0];
  for (let i = 1; i < heights.length; i++) {
    if (cutCm <= heights[i]) {
      const along = (cutCm - heights[i - 1]) / (heights[i] - heights[i - 1]);
      return percents[i - 1] + along * (percents[i] - percents[i - 1]);
    }
  }
  return percents[percents.length - 1];
}

// Repeatable random numbers from 0 to 1, so stems stand in the same place on every visit.
export function seededRandom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Points spread over a square, each placed as far as it can be from the others out of a few
// random tries. Plain random points would clump.
export function scatter(count, size, random, margin = 0.05) {
  const place = () => (random() - 0.5) * size * (1 - 2 * margin);
  const points = [];
  while (points.length < count) {
    let best = null;
    for (let i = 0; i < 12; i++) {
      const point = { x: place(), z: place() };
      point.gap = Math.min(...points.map((p) => Math.hypot(p.x - point.x, p.z - point.z)));
      if (!best || point.gap > best.gap) best = point;
    }
    points.push(best);
  }
  return points.map(({ x, z }) => ({ x, z }));
}

const mean = (values) => values.reduce((sum, value) => sum + value, 0) / values.length;

// Average weight of each slice, across the trial plots.
export function averageSlices(plots) {
  return plots[0].slice_g.map((_, i) => mean(plots.map((plot) => plot.slice_g[i])));
}

// One square meter with the trial's average number of stems. Each stem takes its slice
// weights from one of the plots in turn. Distances are in cm.
export function squareMeter(plots) {
  const count = Math.round(mean(plots.map((plot) => plot.stems_per_m2)));
  return scatter(count, 100, seededRandom(7)).map((point, i) => ({
    ...point,
    slices: plots[i % plots.length].slice_g,
  }));
}

export const FIELD_WIDTH = 24;
export const FIELD_DEPTH = 56;
const FIELD_GAP = 12;

// Every measured stubble stem, in one strip per field, three across and four deep. Rows are
// staggered so the ones behind show between the ones in front.
export function stubbleFields(fields) {
  const step = FIELD_WIDTH + FIELD_GAP;
  return fields.map((field, i) => {
    const x = (i - (fields.length - 1) / 2) * step;
    return {
      ...field,
      x,
      stems: field.cut_cm.map((height, j) => {
        const row = Math.floor(j / 3);
        const stagger = row % 2 ? 1.9 : -1.9;
        return { x: x + ((j % 3) - 1) * 7.5 + stagger, z: (row - 1.5) * 13, height };
      }),
    };
  });
}
