import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RESULT_HEIGHT, createDroughtScene } from '@/utils/droughtScene';
import data from '@/examples/drought-and-fuel/drought_and_fuel.json';
import { FakeControls, fakeThree } from './sceneStandIns';

describe('createDroughtScene', () => {
  let scene;
  let marks;
  const show = (view) => {
    scene.setView(view);
    vi.advanceTimersByTime(1000);
  };
  const towerOf = (crop) => scene.towers[scene.placed.findIndex((study) => study.crop === crop)];
  const markOf = (crop) => marks.find((mark) => mark.study?.crop === crop);

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
    scene = createDroughtScene({
      THREE: fakeThree,
      OrbitControls: FakeControls,
      canvas: document.createElement('canvas'),
      crops: data.crops,
      pretreatments: data.pretreatments,
      studies: data.studies,
    });
    scene.onRender((value) => { marks = value; });
    scene.resize(600, 500);
  });
  afterEach(() => {
    scene.dispose();
    vi.useRealTimers();
  });

  it('puts every study on its own row and column, and leaves the rest empty', () => {
    const cells = data.crops.length * data.pretreatments.length;
    expect(scene.placed).toHaveLength(data.studies.length);
    expect(scene.empty).toHaveLength(cells - data.studies.length);

    const spots = [...scene.placed, ...scene.empty].map((cell) => `${cell.x},${cell.z}`);
    expect(new Set(spots).size).toBe(cells);
    scene.placed.forEach((study) => {
      const sameRow = scene.placed.filter((other) => other.z === study.z);
      const sameColumn = scene.placed.filter((other) => other.x === study.x);
      expect([sameRow, sameColumn].map((group) => group.length)).toEqual([1, 1]);
    });
  });

  it('stands every tower level until the results are shown', () => {
    show('tested');
    const heights = scene.towers.map((tower) => tower.scale.y);
    expect(new Set(heights).size).toBe(1);
    expect(marks.some((mark) => mark.tick || mark.scale)).toBe(false);
  });

  it('draws each result against the ruler beside the board', () => {
    show('result');
    const [less, more] = ['Less fuel', 'More fuel']
      .map((tick) => marks.find((mark) => mark.tick === tick));
    expect(marks.find((mark) => mark.scale).scale).toContain('per gram of biomass');

    // Without perspective, the same height covers the same pixels anywhere on the board.
    const perUnit = (less.top - more.top) / (RESULT_HEIGHT.up - RESULT_HEIGHT.down);
    data.studies.forEach((study) => {
      const { x, z } = scene.placed.find((item) => item.crop === study.crop);
      const foot = scene.project('', x, 0, z).top;
      const top = scene.project('', x, towerOf(study.crop).scale.y, z).top;
      expect((foot - top) / perUnit).toBeCloseTo(RESULT_HEIGHT[study.conversion], 3);
    });
  });

  it('separates the three results from one another', () => {
    show('result');
    const heights = data.studies.map((study) => towerOf(study.crop).scale.y);
    expect(new Set(heights).size).toBe(3);
    expect(towerOf('Sorghum').scale.y).toBeGreaterThan(towerOf('Oilcane').scale.y);
    expect(towerOf('Oilcane').scale.y).toBeGreaterThan(towerOf('Switchgrass').scale.y);
  });

  it('fills the open cells only in the last view', () => {
    show('result');
    expect(scene.ghosts.some((block) => block.visible)).toBe(false);

    show('gap');
    expect(scene.ghosts.every((block) => block.visible)).toBe(true);
    expect(scene.ghosts.every((block) => block.scale.y > 1)).toBe(true);
    // The studies go back to one level, so the empty cells are what stands out.
    expect(new Set(scene.towers.map((tower) => tower.scale.y)).size).toBe(1);
  });

  it('names what is under the pointer, including an empty cell', () => {
    show('result');
    const sorghum = markOf('Sorghum');
    expect(scene.pick(sorghum.left, sorghum.top + 10).crop).toBe('Sorghum');
    expect(scene.pick(1, 1)).toBeNull();

    show('gap');
    const { x, z } = scene.empty[0];
    const { left, top } = scene.project('', x, 1, z);
    const found = scene.pick(left, top);
    expect(found.crop).toBe(scene.empty[0].crop);
    expect(found.center).toBeUndefined();
  });

  it('labels every crop, pretreatment and study', () => {
    show('tested');
    expect(marks.filter((mark) => mark.crop).map((mark) => mark.crop)).toEqual(data.crops);
    expect(marks.filter((mark) => mark.pretreatment).map((mark) => mark.pretreatment))
      .toEqual(data.pretreatments);
    expect(marks.filter((mark) => mark.study).map((mark) => mark.study.center))
      .toEqual(data.studies.map((study) => study.center));
  });

  it.each([[600, 500], [533, 285], [330, 340]])('keeps its labels in a %i by %i view', (width, height) => {
    scene.resize(width, height);
    ['tested', 'result', 'gap'].forEach((view) => {
      show(view);
      marks.forEach(({ left, top, scale }) => {
        expect(left).toBeGreaterThan(0);
        expect(left).toBeLessThan(width);
        expect(top).toBeGreaterThan(0);
        expect(top).toBeLessThan(height - (scale ? 40 : 0));
      });
    });
  });
});
