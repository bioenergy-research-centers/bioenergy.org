import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import LiveCounts from '@/components/use-cases/LiveCounts.vue';
import DatasetDataService from '@/services/DatasetDataService';

vi.mock('@/services/DatasetDataService', () => ({ default: { getFacets: vi.fn() } }));

const mountCounts = async () => {
  const wrapper = mount(LiveCounts, {
    props: { query: 'biomass', recorded: { CABBI: 280, CBI: 253 }, date: 'December 23, 2026' },
  });
  const before = wrapper.text();
  await flushPromises();
  return { wrapper, before };
};
const rows = (wrapper) => wrapper.findAll('tr').map((row) => row.text());

describe('LiveCounts', () => {
  afterEach(() => vi.restoreAllMocks());

  it('replaces the recorded numbers with live ones, in the same order', async () => {
    DatasetDataService.getFacets.mockResolvedValue({
      data: { brc: [{ value: 'JBEI', count: 900 }, { value: 'CBI', count: '300' }] },
    });
    const { wrapper, before } = await mountCounts();
    expect(before).toContain('As of December 23, 2026, “biomass” matched 533 records');
    expect(DatasetDataService.getFacets).toHaveBeenCalledWith({ q: 'biomass' });
    expect(wrapper.text()).toContain('Today, “biomass” matches 1,200 records');
    expect(rows(wrapper)).toEqual(['CABBI0', 'CBI300', 'JBEI900']);
  });

  it.each([
    ['the API is down', () => Promise.reject(new Error('down'))],
    ['the reply is empty', () => Promise.resolve({ data: { brc: [] } })],
    ['the reply is not what was expected', () => Promise.resolve({ data: {} })],
  ])('keeps the recorded numbers and their date when %s', async (_, reply) => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    DatasetDataService.getFacets.mockImplementation(reply);
    const { wrapper } = await mountCounts();
    expect(wrapper.text()).toContain('As of December 23, 2026, “biomass” matched 533 records');
    expect(rows(wrapper)).toEqual(['CABBI280', 'CBI253']);
  });
});
