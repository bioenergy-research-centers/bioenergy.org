import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import Dataset_0_1_0 from '@/views/datasets/Dataset_0_1_0.vue';
import Dataset_0_2_0 from '@/views/datasets/Dataset_0_2_0.vue';

const datasetViews = [
  { name: 'Dataset_0_1_0', component: Dataset_0_1_0 },
  { name: 'Dataset_0_2_0', component: Dataset_0_2_0 },
];

const mountDataset = (component, fields) => mount(component, {
  props: {
    selectedResult: {
      title: 'Dataset title',
      creator: [],
      ...fields,
    },
  },
});

describe.each(datasetViews)('$name access link', ({ component }) => {
  it('uses dataset_url when bibliographicCitation is absent', () => {
    const wrapper = mountDataset(component, {
      dataset_url: 'https://example.org/dataset',
    });

    expect(wrapper.get('a.btn-primary').attributes('href'))
      .toBe('https://example.org/dataset');
  });

  it('prefers bibliographicCitation when both values are present', () => {
    const wrapper = mountDataset(component, {
      bibliographicCitation: 'https://example.org/citation',
      dataset_url: 'https://example.org/dataset',
    });

    expect(wrapper.get('a.btn-primary').attributes('href'))
      .toBe('https://example.org/citation');
  });
});
