import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ConversionGrid from '@/components/use-cases/ConversionGrid.vue';
import { createDroughtScene } from '@/utils/droughtScene';
import data from '@/examples/drought-and-fuel/drought_and_fuel.json';

vi.mock('three', () => ({}));
vi.mock('three/examples/jsm/controls/OrbitControls.js', () => ({ OrbitControls: class {} }));
vi.mock('@/utils/droughtScene', async (original) => ({
  ...(await original()),
  createDroughtScene: vi.fn(),
}));

const sorghum = data.studies.find((study) => study.crop === 'Sorghum');

describe('ConversionGrid', () => {
  let scene;
  const mountGrid = async (view) => {
    const wrapper = mount(ConversionGrid, {
      props: { view, crops: data.crops, pretreatments: data.pretreatments, studies: data.studies },
    });
    await flushPromises();
    await vi.dynamicImportSettled();
    await flushPromises();
    return wrapper;
  };

  beforeEach(() => {
    scene = {
      setView: vi.fn(), resize: vi.fn(), onRender: vi.fn(), dispose: vi.fn(),
      pick: vi.fn(() => sorghum),
    };
    createDroughtScene.mockReset().mockReturnValue(scene);
    vi.stubGlobal('ResizeObserver', class {
      observe() {}
      disconnect() {}
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('builds the scene from the crops, pretreatments and studies it is given', async () => {
    await mountGrid('tested');
    expect(createDroughtScene).toHaveBeenCalledWith(expect.objectContaining({
      crops: data.crops, pretreatments: data.pretreatments, studies: data.studies,
    }));
    expect(scene.setView).toHaveBeenLastCalledWith('tested');
  });

  it.each([
    ['tested', '3 of 9 combinations have a study'],
    ['result', 'Three crops, three different outcomes'],
    ['gap', '6 combinations remain open'],
  ])('heads the %s view with what it shows', async (view, heading) => {
    const wrapper = await mountGrid(view);
    expect(wrapper.get('.heading').text()).toContain(heading);
  });

  it('switches view when a button is pressed', async () => {
    const wrapper = await mountGrid('tested');
    await wrapper.findAll('.view-button')[2].trigger('click');
    expect(wrapper.emitted('update:view')).toEqual([['gap']]);
  });

  it('describes a study under the pointer', async () => {
    const wrapper = await mountGrid('result');
    await wrapper.get('.stage').trigger('pointermove');
    const tip = wrapper.get('.tip').text();
    expect(tip).toContain('Sorghum');
    expect(tip).toContain(sorghum.center);
    expect(tip).toContain(sorghum.microbe);
    expect(tip).toContain(sorghum.finding);
  });

  it('says an empty cell has no study', async () => {
    scene.pick = vi.fn(() => ({ crop: 'Oilcane', pretreatment: 'Ammonia' }));
    const wrapper = await mountGrid('gap');
    await wrapper.get('.stage').trigger('pointermove');
    expect(wrapper.get('.tip').text()).toContain('no study found in Bioenergy.org yet');
  });

  it('labels the rows, the columns and each study', async () => {
    const wrapper = await mountGrid('tested');
    scene.onRender.mock.calls[0][0]([
      { key: 'crop-Sorghum', crop: 'Sorghum', left: 1, top: 1 },
      { key: 'pre-Ammonia', pretreatment: 'Ammonia', left: 1, top: 1 },
      { key: 'study-Sorghum', study: sorghum, left: 1, top: 1 },
    ]);
    await flushPromises();
    expect(wrapper.get('.edge.crop').text()).toBe('Sorghum');
    expect(wrapper.findAll('.edge')[1].text()).toBe('Ammonia');
    expect(wrapper.get('.tower').text()).toBe(sorghum.center);
  });

  it('draws the ruler labels the scene hands it', async () => {
    const wrapper = await mountGrid('result');
    scene.onRender.mock.calls[0][0]([
      { key: 'tick-More fuel', tick: 'More fuel', left: 1, top: 1 },
      { key: 'scale', scale: 'Fuel per gram of biomass, under drought', left: 1, top: 1 },
    ]);
    await flushPromises();
    expect(wrapper.get('.tick').text()).toBe('More fuel');
    expect(wrapper.get('.scale').text()).toContain('Fuel per gram');
  });

  it.each([
    ['result', ['only the direction compares', 'More', 'The same', 'Less']],
    ['gap', ['no Bioenergy.org record pairs up yet']],
    ['tested', ['grew the crop under drought and measured its conversion']],
  ])('explains the %s view in its key, with how to read an empty cell', async (view, texts) => {
    const wrapper = await mountGrid(view);
    const key = wrapper.get('.key').text();
    texts.forEach((text) => expect(key).toContain(text));
    expect(key).toContain('The work may exist elsewhere');
  });
});
