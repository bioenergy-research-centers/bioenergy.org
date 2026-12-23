import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createStubbleScene } from '@/utils/stubbleScene';
import data from '@/examples/miscanthus-cutting-height/miscanthus_cutting_height.json';
import { FakeControls, fakeThree, span } from './sceneStandIns';

describe('createStubbleScene', () => {
  let scene;
  let marks;

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
    scene = createStubbleScene({
      THREE: fakeThree,
      OrbitControls: FakeControls,
      canvas: document.createElement('canvas'),
      data,
    });
    scene.onRender((value) => { marks = value; });
    scene.resize(600, 400);
  });
  afterEach(() => {
    scene.dispose();
    vi.useRealTimers();
  });

  it('splits stems at the cutting height and lifts the harvest off the stubble', () => {
    scene.setView('cut');
    scene.setCut(6);
    vi.advanceTimersByTime(1000);

    const { stubble, harvest } = scene.meshes;
    expect(span(stubble, 0)).toEqual([0, 4]);
    expect(span(harvest, 0)).toBeNull();
    expect(span(stubble, 1)).toEqual([4, 6]);
    expect(span(harvest, 1)).toEqual([15, 17]);
    expect(span(stubble, 2)).toBeNull();
    expect(span(harvest, 2)).toEqual([17, 21]);
    expect(marks.map((mark) => mark.key)).toEqual(['meter', 'cut']);
  });

  it('shows whole stems again after leaving the cut view', () => {
    scene.setView('cut');
    vi.advanceTimersByTime(1000);
    scene.setView('stand');
    vi.advanceTimersByTime(1000);

    expect(span(scene.meshes.stubble, 10)).toEqual([40, 44]);
    expect(span(scene.meshes.harvest, 10)).toBeNull();
    expect(span(scene.meshes.tops, 0)[0]).toBe(44);
    expect(marks.map((mark) => mark.key)).toEqual(['meter']);
  });

  it.each([[1200, 500], [340, 340]])('keeps every field label in a %i by %i view', (width, height) => {
    scene.resize(width, height);
    scene.setView('compare');
    vi.advanceTimersByTime(1000);

    expect(marks.map((mark) => mark.key)).toEqual(data.fields.map((field) => field.name));
    marks.forEach(({ left, top }) => {
      expect(left).toBeGreaterThan(0);
      expect(left).toBeLessThan(width);
      expect(top).toBeGreaterThan(0);
      expect(top).toBeLessThan(height);
    });
  });
});
