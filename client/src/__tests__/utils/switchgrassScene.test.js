import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { plantList } from '@/utils/switchgrass';
import { createSwitchgrassScene } from '@/utils/switchgrassScene';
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
    expect(marks.map((mark) => mark.key)).toEqual(['Texas']);
    const perGram = height('J016.A') / 4127;
    expect(height('J463.A')).toBeCloseTo(3298 * perGram, 3);

    scene.setGarden('Missouri');
    vi.advanceTimersByTime(1000);
    expect(marks.map((mark) => mark.key)).toEqual(['Missouri']);
    expect(height('J016.A')).toBeCloseTo(3244 * perGram, 3);
    expect(height('J463.A')).toBeNull();   // it died, so there is no yield
  });

  it('draws survival, whichever garden is chosen', () => {
    show('survival');
    scene.setGarden('Michigan');
    vi.advanceTimersByTime(1000);
    expect(height('J016.A')).toBeCloseTo(12);
    expect(height('J463.A')).toBeNull();
    expect(marks.map((mark) => mark.key).sort()).toEqual(['Dakota', 'Missouri', 'Nebraska']);
  });

  it('keeps only the plants in both studies in the last view', () => {
    show('both');
    const drawn = scene.placed.filter((plant) => height(plant.id) !== null);
    expect(drawn).toHaveLength(71);
    expect(drawn.every((plant) => plant.price !== null)).toBe(true);
    expect(marks.map((mark) => mark.key)).toEqual(['J016.A', 'J463.A']);
  });

  it('says which plant is under the pointer', () => {
    show('both');
    const [{ left, top }] = marks;
    expect(scene.pick(left, top + 6).id).toBe('J016.A');
    expect(scene.pick(2, 2)).toBeNull();
  });

  it.each([[600, 500], [330, 340]])('keeps its labels in a %i by %i view', (width, height) => {
    scene.resize(width, height);
    ['yield', 'survival', 'both'].forEach((view) => {
      show(view);
      marks.forEach(({ left, top }) => {
        expect(left).toBeGreaterThan(0);
        expect(left).toBeLessThan(width);
        expect(top).toBeGreaterThan(0);
        expect(top).toBeLessThan(height);
      });
    });
  });
});
