import { mount, RouterLinkStub } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import DroughtAndFuelView from '@/views/use-cases/DroughtAndFuelView.vue';

vi.mock('@/services/DatasetDataService', () => ({
  default: { getFacets: vi.fn(() => Promise.resolve({ data: { brc: [] } })) },
}));
vi.mock('@/views/HeaderView.vue', () => ({ default: { template: '<div />' } }));
vi.mock('@/components/use-cases/ConversionGrid.vue', () => ({
  default: { name: 'ConversionGrid', props: ['crops', 'pretreatments', 'studies', 'view'], template: '<div />' },
}));

const mountPage = () => mount(DroughtAndFuelView, { global: { stubs: { RouterLink: RouterLinkStub } } });

describe('DroughtAndFuelView', () => {
  it('shows the recorded MCP calls and the counts behind them', () => {
    const text = mountPage().text();
    expect(text).toContain('matched 58 records');
    expect(text).toContain('search_datasets("drought")');
    expect(text).toContain('search_datasets("drought fermentation ethanol")');
    expect(text).toContain('get_dataset("GLBRC_10.5061/dryad.qnk98sfps")');
    expect(text).toContain('get_dataset("CABBI_10.13012/B2IDB-6728019_V1")');
    expect(text).toContain('search_datasets("sorghum drought saccharification")');
  });

  it('lays the three studies out with the chemistry and microbe each used', () => {
    const rows = mountPage().findAll('.studies tbody tr').map((row) => row.text());
    expect(rows).toHaveLength(3);
    expect(rows[0]).toContain('Switchgrass');
    expect(rows[0]).toContain('GLBRC');
    expect(rows[0]).toContain('Ammonia');
    expect(rows[1]).toContain('R. toruloides');
    expect(rows[2]).toContain('Ethanol concentration unchanged');
  });

  it('separates the step drought moved from the step it did not', () => {
    const wrapper = mountPage();
    const rows = wrapper.findAll('.anova tbody tr').map((row) => row.text());
    expect(rows).toHaveLength(4);
    expect(rows[0]).toContain('2.05e-9');
    expect(rows[0]).toContain('Yes');
    expect(rows[1]).toContain('mg glucose per g');
    expect(rows[1]).toContain('No');
    expect(rows[3]).toContain('2.47E-5');
    expect(rows[3]).toContain('Yes');
    expect(wrapper.text()).toContain('It did not significantly affect sugar release');
    // The sentence names the molecule out of the unit, not the word before the last.
    expect(wrapper.text()).toContain('the bisabolene made from each gram of biomass');
  });

  it('gives the composition shift the notebook measured', () => {
    const wrapper = mountPage();
    expect(wrapper.text()).toContain('Soluble sugar rose in 10 of the 12 cultivar and site pairs');
    expect(wrapper.text()).toContain('by 2.65 points of dry biomass on average, while starch fell by 5.19');
    expect(wrapper.getComponent({ name: 'SugarShiftChart' }).props('rows')).toHaveLength(36);
  });

  it('follows the oilcane through every stage and signs the flat ones', () => {
    const wrapper = mountPage();
    const rows = wrapper.findAll('.results tbody tr').map((row) => row.text());
    const juice = rows.find((row) => row.includes('Sugar in the pressed juice'));
    const bagasse = rows.find((row) => row.includes('Ethanol from that bagasse'));
    expect(juice).toContain('-14.4%');
    expect(bagasse).toContain('-0.3%');
    expect(wrapper.text()).toContain('the same sugar comes out (+0.9%)');
    // "loses" already carries the direction, so the figure goes in unsigned.
    expect(wrapper.text()).toContain('The juice loses 14.4% of its sugar');
  });

  it('ends on the experiment the three studies point to', () => {
    const text = mountPage().text();
    expect(text).toContain('6 are still open');
    expect(text).toContain('fermented by a single organism');
    expect(text).toContain('may already exist under wording this search did not match');
  });

  it('is honest about what it does not read and what it leaves you to fetch', () => {
    const wrapper = mountPage();
    expect(wrapper.text()).toContain('this notebook does not download its own inputs');
    const credit = wrapper.get('.credit').text();
    expect(credit).toContain('Data on Dryad under CC0, not read here');
    expect(credit).toContain('more likely a detection limit than a true zero');
    expect(credit).toContain('https://doi.org/10.2172/3017648');
  });

  it('names a source under every results table and links to the notebook', () => {
    const wrapper = mountPage();
    const sources = wrapper.findAll('.source').map((source) => source.text());
    expect(sources.length).toBeGreaterThanOrEqual(3);
    expect(sources.some((source) => source.includes('Ong, R. G., et al. (2024)'))).toBe(true);
    expect(sources.some((source) => source.includes('Deshavath, N. N., et al. (2025)'))).toBe(true);
    const links = wrapper.findAll('.actions a');
    expect(links[0].attributes('download')).toBe('drought_and_fuel.ipynb');
    expect(links[1].attributes('href')).toMatch(/drought-and-fuel\/drought_and_fuel\.ipynb$/);
  });
});
