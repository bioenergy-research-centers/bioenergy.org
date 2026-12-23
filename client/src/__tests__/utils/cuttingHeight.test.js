import { describe, expect, it } from 'vitest';
import {
  averageSlices, leftBehind, scatter, seededRandom, squareMeter, stubbleFields,
} from '@/utils/cuttingHeight';
import data from '@/examples/miscanthus-cutting-height/miscanthus_cutting_height.json';

describe('leftBehind', () => {
  const heights = [0, 4, 8];
  const percents = [0, 3, 5];

  it('interpolates between slices and stops at both ends', () => {
    expect(leftBehind(4, heights, percents)).toBe(3);
    expect(leftBehind(6, heights, percents)).toBe(4);
    expect(leftBehind(-1, heights, percents)).toBe(0);
    expect(leftBehind(49, heights, percents)).toBe(5);
  });

  it('agrees with the loss the notebook saved for every field', () => {
    data.fields.forEach((field) => {
      const losses = field.cut_cm.map((cm) => leftBehind(cm, data.heights_cm, data.left_pct));
      const mean = losses.reduce((sum, loss) => sum + loss, 0) / losses.length;
      expect(mean).toBeCloseTo(field.left_pct, 1);
    });
  });
});

describe('stem layout', () => {
  it('repeats the same stems for the same seed, inside the plot', () => {
    const points = scatter(40, 100, seededRandom(3));
    expect(points).toEqual(scatter(40, 100, seededRandom(3)));
    expect(points).not.toEqual(scatter(40, 100, seededRandom(4)));
    points.forEach(({ x, z }) => {
      expect(Math.abs(x)).toBeLessThanOrEqual(45);
      expect(Math.abs(z)).toBeLessThanOrEqual(45);
    });
  });

  it('draws the average stem count, using each plot in turn', () => {
    const plots = [
      { stems_per_m2: 2, slice_g: [1, 3] },
      { stems_per_m2: 4, slice_g: [3, 5] },
    ];
    expect(averageSlices(plots)).toEqual([2, 4]);
    expect(squareMeter(plots).map((stem) => stem.slices)).toEqual([[1, 3], [3, 5], [1, 3]]);
  });

  it('draws one stem per measurement, at its height, in one row without overlaps', () => {
    const fields = stubbleFields(data.fields);
    fields.forEach((field, i) => {
      expect(field.stems.map((stem) => stem.height)).toEqual(data.fields[i].cut_cm);
      expect(new Set(field.stems.map((stem) => stem.x)).size).toBe(field.stems.length);
      expect(field.stems.every((stem) => stem.z === 0)).toBe(true);
      if (i === 0) return;
      const left = Math.max(...fields[i - 1].stems.map((stem) => stem.x));
      expect(Math.min(...field.stems.map((stem) => stem.x))).toBeGreaterThan(left);
    });
  });
});
