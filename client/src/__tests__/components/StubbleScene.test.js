import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import StubbleScene from '@/components/use-cases/StubbleScene.vue';
import { createStubbleScene } from '@/utils/stubbleScene';
import data from '@/examples/miscanthus-cutting-height/miscanthus_cutting_height.json';

vi.mock('three', () => ({}));
vi.mock('three/examples/jsm/controls/OrbitControls.js', () => ({ OrbitControls: class {} }));
vi.mock('@/utils/stubbleScene', async (original) => ({
  ...(await original()),
  createStubbleScene: vi.fn(),
}));

const mountScene = async (props = {}) => {
  const wrapper = mount(StubbleScene, { props: { data, view: 'stand', cut: 30, ...props } });
  await flushPromises();
  await vi.dynamicImportSettled();
  await flushPromises();
  return wrapper;
};

describe('StubbleScene', () => {
  let scene;
  let resize;

  beforeEach(() => {
    scene = {
      setView: vi.fn(), setCut: vi.fn(), resize: vi.fn(), onRender: vi.fn(), dispose: vi.fn(),
    };
    createStubbleScene.mockReset().mockReturnValue(scene);
    vi.stubGlobal('ResizeObserver', class {
      constructor(callback) { resize = callback; }
      observe() {}
      disconnect() {}
    });
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('passes the view, the cut and its size to the 3D scene', async () => {
    const wrapper = await mountScene();
    expect(scene.setView).toHaveBeenLastCalledWith('stand');
    expect(scene.setCut).toHaveBeenLastCalledWith(30);

    await wrapper.setProps({ view: 'cut', cut: 15 });
    expect(scene.setView).toHaveBeenLastCalledWith('cut');
    expect(scene.setCut).toHaveBeenLastCalledWith(15);

    resize([{ contentRect: { width: 500, height: 300 } }]);
    resize([{ contentRect: { width: 0, height: 0 } }]);
    expect(scene.resize).toHaveBeenCalledTimes(1);

    wrapper.unmount();
    expect(scene.dispose).toHaveBeenCalled();
  });

  it('reads out the loss at the chosen height', async () => {
    const wrapper = await mountScene({ view: 'cut' });
    expect(wrapper.get('.heading').text()).toContain('16.5% of the stem weight stays in the field');
    expect(wrapper.get('.heading').text()).toContain('3.8 of 23.1 dry metric tons per hectare');
    expect(wrapper.get('canvas').attributes('aria-label')).toContain('cut at 30 cm');

    await wrapper.get('input[type="range"]').setValue('15');
    expect(wrapper.emitted('update:cut')).toEqual([[15]]);
  });

  it('labels each field with the same loss as the table', async () => {
    const wrapper = await mountScene({ view: 'compare' });
    scene.onRender.mock.calls[0][0](data.fields.map((field) => ({ key: field.name, left: 1, top: 2 })));
    await flushPromises();
    expect(wrapper.findAll('.scene-label').at(-1).text()).toBe('New field, header lowered 10.5%');
    expect(wrapper.get('.key').text()).toContain('Made up');
  });

  it.each([
    ['stand', 'One square meter of miscanthus before harvest', ['Dry weight of each 4 cm slice, from 0.5 g', '4cm_stem_segments', 'Stem Count (stems/m^2)']],
    ['cut', '16.5% of the stem weight', ['Centimeters above the ground', '4cm_stem_segments']],
    ['compare', '48 stubble stems from four commercial fields in eastern Iowa, measured in April 2022, and 24 made-up ones', ['Centimeters from the ground', 'stem_height']],
  ])('names the units, paper and data columns of the %s view', async (view, title, texts) => {
    const wrapper = await mountScene({ view });
    expect(wrapper.get('.heading').text()).toContain(title);
    ['Petersen et al. (2025)', ...texts].forEach((text) => expect(wrapper.get('.key').text()).toContain(text));
  });

  it('switches views with the buttons', async () => {
    const wrapper = await mountScene();
    await wrapper.findAll('.view-button')[2].trigger('click');
    expect(wrapper.emitted('update:view')).toEqual([['compare']]);
  });

  it('points to the chart and table when 3D is not available', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    createStubbleScene.mockImplementation(() => { throw new Error('no WebGL'); });
    const wrapper = await mountScene();
    expect(wrapper.find('canvas').exists()).toBe(false);
    expect(wrapper.text()).toContain("can't show the 3D view");
  });
});
