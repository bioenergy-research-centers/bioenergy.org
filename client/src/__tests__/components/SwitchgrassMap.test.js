import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import SwitchgrassMap from '@/components/use-cases/SwitchgrassMap.vue';
import { plantList } from '@/utils/switchgrass';
import { createSwitchgrassScene } from '@/utils/switchgrassScene';
import data from '@/examples/switchgrass-fuel-and-winter/switchgrass_fuel_and_winter.json';

vi.mock('three', () => ({}));
vi.mock('three/examples/jsm/controls/OrbitControls.js', () => ({ OrbitControls: class {} }));
vi.mock('@/utils/switchgrassScene', async (original) => ({
  ...(await original()),
  createSwitchgrassScene: vi.fn(),
}));

const plants = plantList(data);
const kanlow = plants.find((plant) => plant.id === 'J016.A');

describe('SwitchgrassMap', () => {
  let scene;
  const mountMap = async (view) => {
    const wrapper = mount(SwitchgrassMap, { props: { plants, sources: data.sources, view, garden: 'Texas' } });
    await flushPromises();
    await vi.dynamicImportSettled();
    await flushPromises();
    return wrapper;
  };

  beforeEach(() => {
    scene = {
      setView: vi.fn(), setGarden: vi.fn(), resize: vi.fn(), onRender: vi.fn(), dispose: vi.fn(),
      pick: vi.fn(() => kanlow),
    };
    createSwitchgrassScene.mockReset().mockReturnValue(scene);
    vi.stubGlobal('ResizeObserver', class {
      observe() {}
      disconnect() {}
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('switches gardens and passes the choice to the scene', async () => {
    const wrapper = await mountMap('yield');
    expect(scene.setGarden).toHaveBeenLastCalledWith('Texas');
    expect(wrapper.get('.heading').text()).toContain('How much each plant grew in Austin, Texas');

    await wrapper.findAll('.gardens button')[1].trigger('click');
    expect(wrapper.emitted('update:garden')).toEqual([['Missouri']]);
    await wrapper.setProps({ garden: 'Missouri' });
    expect(scene.setGarden).toHaveBeenLastCalledWith('Missouri');
    expect(wrapper.get('.heading').text()).toContain('How much each plant grew in Columbia, Missouri');
  });

  it.each([
    ['yield', 'Grew to 4.1 kg in Austin, Texas'],
    ['survival', '100% of copies survived'],
    ['both', '18.4 metric tons per hectare, $2.28 a gallon, 100% of copies survived'],
  ])('describes the plant under the pointer in the %s view', async (view, text) => {
    const wrapper = await mountMap(view);
    const stage = wrapper.get('.stage');
    await stage.trigger('pointermove');
    expect(wrapper.get('.tip').text()).toContain('J016.A');
    expect(wrapper.get('.tip').text()).toContain('Came from Oklahoma');
    expect(wrapper.get('.tip').text()).toContain(text);

    await stage.trigger('pointerleave');
    expect(wrapper.find('.tip').exists()).toBe(false);
  });

  it('hides the tip while the map is being turned', async () => {
    const wrapper = await mountMap('yield');
    await wrapper.get('.stage').trigger('pointermove', { buttons: 1 });
    expect(wrapper.find('.tip').exists()).toBe(false);
  });

  it('marks the test garden, apart from where the plants came from', async () => {
    const wrapper = await mountMap('yield');
    scene.onRender.mock.calls[0][0]([{ key: 'Texas', left: 1, top: 1 }]);
    await flushPromises();
    expect(wrapper.get('.scene-label').text()).toBe('Test garden Austin, Texas');
    expect(wrapper.get('.key').text()).toContain('Where the plant originally came from, not where it was tested');
  });

  it.each([
    ['yield', ['Lovell et al. (2021)', 'PKLE_BIOMASS', 'in kilograms']],
    ['survival', ['Lovell et al. (2021)', 'FRAC_SRV_THREE', 'Share of the plant']],
    ['both', ['Lovell et al. (2021)', 'Happs et al. (2024)', 'scaled_yield_Mg_ha', 'dry metric tons per hectare']],
  ])('names the units, paper and data columns of the %s view', async (view, texts) => {
    const wrapper = await mountMap(view);
    texts.forEach((text) => expect(wrapper.get('.key').text()).toContain(text));
  });

  it('labels plants by price and draws the scale', async () => {
    const wrapper = await mountMap('both');
    scene.onRender.mock.calls[0][0]([
      { key: 'J016.A', left: 1, top: 1 }, { key: 'J463.A', left: 1, top: 1 },
      { key: 'tick-40', tick: '40', left: 1, top: 1 }, { key: 'scale', scale: 'Metric tons per hectare', left: 1, top: 1 },
    ]);
    await flushPromises();
    expect(wrapper.findAll('.scene-label').map((label) => label.text())).toEqual([
      'Kanlow (J016.A) $2.28 a gallon, 100% survived', 'J463.A $2.19 a gallon, 0% survived',
    ]);
    expect(wrapper.get('.tick').text()).toBe('40');
    expect(wrapper.get('.scale').text()).toBe('Metric tons per hectare');
  });
});
