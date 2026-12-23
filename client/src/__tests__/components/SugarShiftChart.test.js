import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import SugarShiftChart from '@/components/use-cases/SugarShiftChart.vue';
import data from '@/examples/drought-and-fuel/drought_and_fuel.json';

const sorghum = data.sources.find((source) => source.center === 'JBEI');
const mountChart = () => mount(SugarShiftChart, { props: { rows: data.forage.rows, gain: data.forage.gain, loss: data.forage.loss, source: sorghum } });

describe('SugarShiftChart', () => {
  it('draws one panel per measure and site, each with a line per cultivar', () => {
    const wrapper = mountChart();
    const cultivars = new Set(data.forage.rows.map((row) => row.cultivar));
    expect(wrapper.findAll('.panel-title').map((title) => title.text())).toEqual([
      'Soluble sugar · Parlier (KARE)', 'Soluble sugar · Five Points (WREC)',
      'Starch · Parlier (KARE)', 'Starch · Five Points (WREC)',
    ]);
    expect(wrapper.findAll('.one')).toHaveLength(cultivars.size * 4);
    expect(wrapper.findAll('.mean')).toHaveLength(4);
  });

  it('reports the shift the notebook found, in both directions', () => {
    const text = mountChart().get('figcaption').text();
    expect(text).toContain(`soluble sugar rose ${data.forage.gain} points`);
    expect(text).toContain(`starch fell ${data.forage.loss}`);
  });

  it('puts the drought end of each free-sugar line above the watered end on average', () => {
    const wrapper = mountChart();
    // Screen coordinates, so a higher value sits at a smaller y.
    wrapper.findAll('.mean').slice(0, 2).forEach((line) => {
      const [watered, drought] = line.attributes('points').split(' ').map((point) => Number(point.split(',')[1]));
      expect(drought).toBeLessThan(watered);
    });
    wrapper.findAll('.mean').slice(2).forEach((line) => {
      const [watered, drought] = line.attributes('points').split(' ').map((point) => Number(point.split(',')[1]));
      expect(drought).toBeGreaterThan(watered);
    });
  });

  it('names the paper, the data and the columns drawn', () => {
    const source = mountChart().get('.source').text();
    expect(source).toContain('Dalton, J. C., et al. (2024)');
    expect(source).toContain('WSC');
    expect(source).toContain('Starch');
  });

  it('describes itself for a screen reader and explains the thin lines', () => {
    const wrapper = mountChart();
    expect(wrapper.get('svg').attributes('aria-label')).toContain('Soluble sugar rises at both sites');
    expect(wrapper.get('.key').text()).toContain('each of the six cultivars');
  });
});
