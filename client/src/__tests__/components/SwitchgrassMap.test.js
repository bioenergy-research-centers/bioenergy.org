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
    const wrapper = mount(SwitchgrassMap, { props: { plants, view, garden: 'Texas' } });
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
    expect(wrapper.get('.caption').text()).toContain('The tallest here is 7.1 kg');

    await wrapper.findAll('.gardens button')[1].trigger('click');
    expect(wrapper.emitted('update:garden')).toEqual([['Missouri']]);
    await wrapper.setProps({ garden: 'Missouri' });
    expect(scene.setGarden).toHaveBeenLastCalledWith('Missouri');
  });

  it.each([
    ['yield', '4.1 kg in Texas'],
    ['survival', '100% of copies survived'],
    ['both', '$2.28 a gallon, 18.4 metric tons per hectare, 100% of copies survived'],
  ])('describes the plant under the pointer in the %s view', async (view, text) => {
    const wrapper = await mountMap(view);
    const stage = wrapper.get('.stage');
    await stage.trigger('pointermove');
    expect(wrapper.get('.tip').text()).toContain('J016.A');
    expect(wrapper.get('.tip').text()).toContain('From Oklahoma');
    expect(wrapper.get('.tip').text()).toContain(text);

    await stage.trigger('pointerleave');
    expect(wrapper.find('.tip').exists()).toBe(false);
  });

  it('hides the tip while the map is being turned', async () => {
    const wrapper = await mountMap('yield');
    await wrapper.get('.stage').trigger('pointermove', { buttons: 1 });
    expect(wrapper.find('.tip').exists()).toBe(false);
  });

  it('labels gardens by town and plants by price', async () => {
    const wrapper = await mountMap('both');
    scene.onRender.mock.calls[0][0]([
      { key: 'Texas', left: 1, top: 1 }, { key: 'J016.A', left: 1, top: 1 }, { key: 'J463.A', left: 1, top: 1 },
    ]);
    await flushPromises();
    expect(wrapper.findAll('.scene-label').map((label) => label.text())).toEqual([
      'Austin', 'Kanlow (J016.A) $2.28 a gallon, 100% survived', 'J463.A $2.19 a gallon, 0% survived',
    ]);
  });
});
