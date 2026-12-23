import { mount, RouterLinkStub } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import SwitchgrassFuelAndWinterView from '@/views/use-cases/SwitchgrassFuelAndWinterView.vue';

vi.mock('@/services/DatasetDataService', () => ({
  default: { getFacets: vi.fn(() => Promise.resolve({ data: { brc: [] } })) },
}));
vi.mock('@/views/HeaderView.vue', () => ({ default: { template: '<div />' } }));
vi.mock('@/components/use-cases/SwitchgrassMap.vue', () => ({
  default: { name: 'SwitchgrassMap', props: ['plants', 'sources', 'view', 'garden'], template: '<div />' },
}));

const mountPage = () =>
  mount(SwitchgrassFuelAndWinterView, { global: { stubs: { RouterLink: RouterLinkStub } } });

describe('SwitchgrassFuelAndWinterView', () => {
  it('shows the recorded MCP calls and the notebook code', () => {
    const text = mountPage().text();
    expect(text).toContain('matched 253 records');
    expect(text).toContain('search_datasets("switchgrass GWAS")');
    expect(text).toContain('search_datasets("switchgrass variants yield", brc: CBI)');
    expect(text).toContain('get_dataset("CBI_https://www.osti.gov/biblio/2217356")');
    expect(text).toContain('84 plants with a fuel price, 76 of them in both projects');
  });

  it('gives the answer with the numbers behind it', () => {
    const wrapper = mountPage();
    expect(wrapper.text()).toContain('Every copy survived for only 8 of the 76 plants');
    expect(wrapper.text()).toContain('J463.A from Louisiana, came to $2.19');
    const rows = wrapper.findAll('.hardy tbody tr').map((row) => row.text());
    expect(rows).toHaveLength(8);
    expect(rows[0]).toContain('J016.A');
    expect(rows[0]).toContain('$2.28');
    expect(rows[1]).toContain('origin not recorded');
  });

  it('switches the prediction chart and the map to the same garden', async () => {
    const wrapper = mountPage();
    const [predictions] = wrapper.findAllComponents({ name: 'ScatterPlot' });
    expect(predictions.props('points')).toHaveLength(553);
    expect(predictions.text()).toContain('explains 59%');

    await predictions.findAll('button')[1].trigger('click');
    expect(wrapper.getComponent({ name: 'SwitchgrassMap' }).props('garden')).toBe('Missouri');
    expect(predictions.props('points')).toHaveLength(442);
    expect(predictions.text()).toContain('explains 14%');
  });

  it('names the source under every chart and results table', () => {
    const sources = mountPage().findAll('.source').map((source) => source.text());
    expect(sources).toHaveLength(4);
    sources.forEach((source) => expect(source).toMatch(/Lovell et al\. \(2021\)/));
    expect(sources[1]).toContain('PKLE_BIOMASS');
    expect(sources[2]).toContain('Happs et al. (2024)');
  });

  it('credits both studies and links to the notebook', () => {
    const wrapper = mountPage();
    const credit = wrapper.get('.credit').text();
    expect(credit).toContain('https://doi.org/10.1038/s41586-020-03127-1');
    expect(credit).toContain('https://doi.org/10.1021/acssuschemeng.3c05770');
    const links = wrapper.findAll('.actions a');
    expect(links[0].attributes('download')).toBe('switchgrass_fuel_and_winter.ipynb');
    expect(links[1].attributes('href')).toMatch(/switchgrass-fuel-and-winter\/switchgrass_fuel_and_winter\.ipynb$/);
  });
});
