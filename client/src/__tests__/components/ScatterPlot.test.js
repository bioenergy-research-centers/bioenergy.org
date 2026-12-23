import { mount } from '@vue/test-utils';
import { describe, expect, it } from 'vitest';
import ScatterPlot from '@/components/use-cases/ScatterPlot.vue';

const mountPlot = (props) => {
  const wrapper = mount(ScatterPlot, {
    props: {
      title: 'Title', description: 'Description', hint: 'Point at a dot',
      points: [
        { x: 0, y: 0, color: '#d9650b', reading: 'first' },
        { x: 10, y: 100, color: '#04652f', reading: 'second', pale: true, name: 'Named' },
      ],
      xAxis: { title: 'x', min: 0, max: 10, ticks: [[0, '0'], [10, '10']] },
      yAxis: { title: 'y', min: 0, max: 100, ticks: [[0, '0%'], [100, '100%']] },
      ...props,
    },
  });
  wrapper.get('svg').element.getBoundingClientRect = () => ({ left: 0, top: 0, width: 560 });
  const point = async (clientX, clientY) => {
    wrapper.get('svg').element.dispatchEvent(new MouseEvent('pointermove', { clientX, clientY }));
    await wrapper.vm.$nextTick();
    return wrapper.get('.reading').text();
  };
  return { wrapper, point };
};

describe('ScatterPlot', () => {
  it('places points inside the axes and names the marked one', () => {
    const { wrapper } = mountPlot();
    const [first, second] = wrapper.findAll('.point').map((circle) => circle.attributes());
    expect([first.cx, first.cy]).toEqual(['52', '292']);
    expect([second.cx, second.cy]).toEqual(['536', '30']);
    expect(second['fill-opacity']).toBe('0.4');
    expect(wrapper.findAll('.name').map((name) => name.text())).toEqual(['Named']);
    expect(wrapper.find('.diagonal').exists()).toBe(false);
  });

  it('reads out the point nearest the pointer, if one is close', async () => {
    const { wrapper, point } = mountPlot();
    expect(await point(60, 285)).toBe('first');
    expect(wrapper.findAll('.nearest')).toHaveLength(1);
    expect(await point(300, 150)).toBe('Point at a dot');

    await point(530, 32);
    await wrapper.get('svg').trigger('pointerleave');
    expect(wrapper.get('.reading').text()).toBe('Point at a dot');
  });

  it('uses logarithmic axes and draws the line where both sides are equal', () => {
    const axis = { title: 'g', min: 1, max: 100, log: true, ticks: [[1, '1'], [10, '10'], [100, '100']] };
    const { wrapper } = mountPlot({
      points: [{ x: 10, y: 10, color: '#04652f', reading: 'middle' }], xAxis: axis, yAxis: axis, diagonal: true,
    });
    const { cx, cy } = wrapper.get('.point').attributes();
    expect([Number(cx), Number(cy)]).toEqual([294, 161]);
    const line = wrapper.get('.diagonal').attributes();
    expect([line.x1, line.y1, line.x2, line.y2]).toEqual(['52', '292', '536', '30']);
  });
});
