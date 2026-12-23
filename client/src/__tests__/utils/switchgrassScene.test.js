import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { plantList } from '@/utils/switchgrass';
import { createSwitchgrassScene, SCALES } from '@/utils/switchgrassScene';
import map from '@/data/usMap.json';
import data from '@/examples/switchgrass-fuel-and-winter/switchgrass_fuel_and_winter.json';
import { FakeControls, fakeThree, span } from './sceneStandIns';

describe('createSwitchgrassScene', () => {
  let scene;
  let marks;
  const height = (id) => {
    const drawn = span(scene.columns, scene.placed.findIndex((plant) => plant.id === id));
    return drawn && drawn[1];
  };
  const callouts = () => marks.filter((mark) => !mark.tick && !mark.scale).map((mark) => mark.key);
  const show = (view) => {
    scene.setView(view);
    vi.advanceTimersByTime(1000);
  };

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
    scene = createSwitchgrassScene({
      THREE: fakeThree,
      OrbitControls: FakeControls,
      canvas: document.createElement('canvas'),
      plants: plantList(data),
      map,
    });
    scene.onRender((value) => { marks = value; });
    scene.resize(600, 500);
  });
  afterEach(() => {
    scene.dispose();
    vi.useRealTimers();
  });

  it('draws yields to one scale in every garden', () => {
    show('yield');
    expect(callouts()).toEqual(['Texas']);
    const perGram = height('J016.A') / 4127;
    expect(height('J463.A')).toBeCloseTo(3298 * perGram, 3);

    scene.setGarden('Missouri');
    vi.advanceTimersByTime(1000);
    expect(callouts()).toEqual(['Missouri']);
    expect(height('J016.A')).toBeCloseTo(3244 * perGram, 3);
    expect(height('J463.A')).toBeNull();   // it died, so there is no yield
  });

  it('draws survival, whichever garden is chosen', () => {
    show('survival');
    scene.setGarden('Michigan');
    vi.advanceTimersByTime(1000);
    expect(height('J016.A')).toBeCloseTo(12);
    expect(height('J463.A')).toBeNull();
    expect(callouts().sort()).toEqual(['Dakota', 'Missouri', 'Nebraska']);
  });

  it('keeps only the plants in both studies in the last view', () => {
    show('both');
    const drawn = scene.placed.filter((plant) => height(plant.id) !== null);
    expect(drawn).toHaveLength(71);
    expect(drawn.every((plant) => plant.price !== null)).toBe(true);
    expect(callouts()).toEqual(['J016.A', 'J463.A']);
  });

  it.each([
    ['yield', 'J016.A', 4.127],
    ['survival', 'J016.A', 100],
    ['both', 'J016.A', 18.4],
  ])('draws %s to the scale beside the map', (view, id, value) => {
    show(view);
    // Without perspective, a column covers as many pixels as the same stretch of the scale.
    const { ticks, unit, title } = SCALES[view];
    const [first, last] = [ticks[0], ticks.at(-1)].map((tick) => marks.find((mark) => mark.key === `tick-${tick}`));
    expect(last.tick).toBe(`${ticks.at(-1)}${unit}`);
    expect(marks.find((mark) => mark.scale).scale).toBe(title);

    const plant = scene.placed.find((item) => item.id === id);
    const foot = [plant.east / 50, 0, -plant.north / 50];
    const [bottom, top] = [0, height(id)].map((y) => scene.project('', foot[0], y, foot[2]).top);
    expect((bottom - top) / (first.top - last.top)).toBeCloseTo(value / ticks.at(-1), 3);
  });

  it('says which plant is under the pointer', () => {
    show('both');
    const { left, top } = marks.find((mark) => mark.key === 'J016.A');
    expect(scene.pick(left, top + 6).id).toBe('J016.A');
    expect(scene.pick(2, 2)).toBeNull();
  });

  it.each([[600, 500], [533, 285], [330, 340]])('keeps its labels in a %i by %i view', (width, height) => {
    scene.resize(width, height);
    ['yield', 'survival', 'both'].forEach((view) => {
      show(view);
      marks.forEach(({ key, left, top }) => {
        // Labels sit above their point, except the plant in Louisiana and the scale's title.
        const [above, below] = ['J463.A', 'scale'].includes(key) ? [0, 40] : [key.startsWith('tick') ? 5 : 20, 0];
        expect(left).toBeGreaterThan(0);
        expect(left).toBeLessThan(width);
        expect(top).toBeGreaterThan(above);
        expect(top).toBeLessThan(height - below);
      });
    });
  });
});
