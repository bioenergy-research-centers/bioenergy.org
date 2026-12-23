import { mount, RouterLinkStub } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import IntegrationsView from '@/views/IntegrationsView.vue';
import { integrations } from '@/data/integrations';
import router from '@/router/index';

vi.mock('@/views/HeaderView.vue', () => ({ default: { template: '<div />' } }));

describe('IntegrationsView', () => {
  const wrapper = mount(IntegrationsView, { global: { stubs: { RouterLink: RouterLinkStub } } });
  const entries = wrapper.findAll('article');

  it('gives every entry an illustration, a blurb and a link', () => {
    expect(entries).toHaveLength(integrations.length);
    entries.forEach((entry, i) => {
      expect(entry.get('svg').attributes('aria-label')).toBeTruthy();
      expect(entry.text()).toContain(integrations[i].blurb);
      expect(entry.text()).toContain(integrations[i].action);
    });
  });

  it('lists the portal first, then the how-tos', () => {
    expect(integrations.map((item) => item.id)).toEqual([
      'populus', 'drought-and-fuel', 'switchgrass-fuel-and-winter', 'miscanthus-cutting-height',
    ]);
  });

  it('opens other websites in a new tab', () => {
    const link = entries[0].get('a');
    expect(link.attributes('href')).toBe('https://fair.ornl.gov/poplar/');
    expect(link.attributes('target')).toBe('_blank');
    expect(link.attributes('rel')).toContain('noopener');
  });

  it('links only to pages that exist', () => {
    wrapper.findAllComponents(RouterLinkStub).forEach((link) => {
      expect(router.hasRoute(link.props('to').name)).toBe(true);
    });
  });
});
