import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import CuttingHeightChart from '@/components/use-cases/CuttingHeightChart.vue';
import data from '@/examples/miscanthus-cutting-height/miscanthus_cutting_height.json';

describe('CuttingHeightChart', () => {
  const mountChart = () => {
    const wrapper = mount(CuttingHeightChart, { props: { data, cut: 30 } });
    const svg = wrapper.get('svg');
    svg.element.getBoundingClientRect = () => ({ left: 0, width: 560 });
    return { wrapper, svg };
  };

  it('marks every commercial stubble stem and reads out the chosen cut', () => {
    const { wrapper } = mountChart();
    expect(wrapper.findAll('.stem')).toHaveLength(48);
    expect(wrapper.get('.reading').text()).toContain('Cut at 30 cm: 16.5% left');
  });

  it('reads the height under the pointer, then goes back to the chosen cut', async () => {
    const { wrapper, svg } = mountChart();
    svg.element.dispatchEvent(new MouseEvent('pointermove', { clientX: 44 + 0.3 * 504 }));
    await wrapper.vm.$nextTick();
    expect(wrapper.get('.reading').text()).toContain('Cut at 15 cm: 8.5% left');

    await svg.trigger('pointerleave');
    expect(wrapper.get('.reading').text()).toContain('Cut at 30 cm');
  });

  it('moves the cut on click, within the measured heights', async () => {
    const { wrapper, svg } = mountChart();
    await svg.trigger('click', { clientX: 44 + 0.4 * 504 });
    await svg.trigger('click', { clientX: 560 });
    expect(wrapper.emitted('update:cut')).toEqual([[20], [44]]);
  });
});
