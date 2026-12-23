import { mount, RouterLinkStub } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import MiscanthusCuttingHeightView from '@/views/use-cases/MiscanthusCuttingHeightView.vue';

vi.mock('@/services/DatasetDataService', () => ({
  default: { getFacets: vi.fn(() => Promise.resolve({ data: { brc: [] } })) },
}));
vi.mock('@/views/HeaderView.vue', () => ({ default: { template: '<div />' } }));
vi.mock('@/components/use-cases/StubbleScene.vue', () => ({
  default: { name: 'StubbleScene', props: ['data', 'view', 'cut'], template: '<div />' },
}));

const mountPage = () =>
  mount(MiscanthusCuttingHeightView, { global: { stubs: { RouterLink: RouterLinkStub } } });

describe('MiscanthusCuttingHeightView', () => {
  afterEach(() => vi.unstubAllGlobals());

  it('shows the recorded MCP calls and the notebook code', () => {
    const text = mountPage().text();
    expect(text).toContain('1,062 records');
    expect(text).toContain('search_datasets("miscanthus cutting height")');
    expect(text).toContain('get_dataset("CABBI_10.11578/dc.20251105.9")');
    expect(text).toContain('def left_behind(cut_cm):');
    expect(text).toContain('Cut at 30 cm: 16.5% of the stem is left');
  });

  it('marks made-up fields in the results and credits the published data', () => {
    const wrapper = mountPage();
    const rows = wrapper.findAll('.results tbody tr').map((row) => row.text());
    expect(rows).toHaveLength(6);
    expect(rows.filter((row) => row.includes('(made up)'))).toHaveLength(2);
    expect(rows[5]).toContain('10.5%');
    expect(wrapper.text()).toContain('1.5 more metric tons');
    expect(wrapper.get('.credit').text()).toContain('MIT, Copyright (c) 2023 Bryan Petersen');
  });

  it('names the source under the chart and the results table', () => {
    const sources = mountPage().findAll('.source').map((source) => source.text());
    expect(sources).toHaveLength(2);
    sources.forEach((source) => expect(source).toContain('Petersen et al. (2025)'));
    expect(sources[1]).toContain('The new field is made up');
  });

  it('offers the notebook to download, in Colab and on GitHub', () => {
    const links = mountPage().findAll('.actions a');
    expect(links[0].attributes('download')).toBe('miscanthus_cutting_height.ipynb');
    expect(links[1].attributes('href')).toMatch(/^https:\/\/colab\.research\.google\.com\/github\/bioenergy-research-centers\//);
    expect(links[2].attributes('href')).toMatch(/^https:\/\/github\.com\/bioenergy-research-centers\//);
  });

  it('moves the 3D view along with the steps on wide screens', async () => {
    let onScroll;
    const observe = vi.fn();
    const disconnect = vi.fn();
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
    vi.stubGlobal('IntersectionObserver', class {
      constructor(callback) { onScroll = callback; }
      observe(target) { observe(target); }
      disconnect() { disconnect(); }
    });
    const wrapper = mountPage();
    const scene = wrapper.getComponent({ name: 'StubbleScene' });
    expect(observe).toHaveBeenCalledTimes(6);
    expect(scene.props('view')).toBe('stand');

    onScroll([{ isIntersecting: false, target: { dataset: { view: 'cut' } } }]);
    onScroll([{ isIntersecting: true, target: { dataset: { view: 'compare' } } }]);
    await wrapper.vm.$nextTick();
    expect(scene.props('view')).toBe('compare');

    wrapper.unmount();
    expect(disconnect).toHaveBeenCalled();
  });
});
