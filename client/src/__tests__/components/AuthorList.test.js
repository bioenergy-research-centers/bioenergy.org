import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import AuthorList from '@/components/AuthorList.vue';

describe('AuthorList', () => {
  const creators = [
    { name: 'Dr. Smith', primaryContact: true, email: 'smith@example.com', affiliation: 'MIT' },
    { name: 'Dr. Jones', primaryContact: false, affiliation: 'Stanford' },
  ];

  it('renders all creator names', () => {
    const wrapper = mount(AuthorList, { props: { creators } });
    expect(wrapper.text()).toContain('Dr. Smith');
    expect(wrapper.text()).toContain('Dr. Jones');
  });

  it('renders only the configured number of creators', () => {
    const wrapper = mount(AuthorList, { props: { creators, maxVisible: 1 } });
    expect(wrapper.text()).toContain('Dr. Smith');
    expect(wrapper.text()).not.toContain('Dr. Jones');
  });

  it('renders all creators when maxVisible is invalid', () => {
    const wrapper = mount(AuthorList, { props: { creators, maxVisible: 1.5 } });
    expect(wrapper.text()).toContain('Dr. Smith');
    expect(wrapper.text()).toContain('Dr. Jones');
  });

  it('labels the envelope for a primary contact', () => {
    const wrapper = mount(AuthorList, { props: { creators } });
    const envelopeIcons = wrapper.findAll('.bi-envelope');
    expect(envelopeIcons).toHaveLength(1);
    expect(envelopeIcons[0].attributes('title')).toBe('Primary contact: smith@example.com');
  });

  it('shows affiliation icon for all creators', () => {
    const wrapper = mount(AuthorList, { props: { creators } });
    const infoIcons = wrapper.findAll('.bi-info-circle');
    expect(infoIcons).toHaveLength(2);
  });

  it('shows semicolons between creators but not after the last', () => {
    const wrapper = mount(AuthorList, { props: { creators } });
    const text = wrapper.text();
    expect(text).toContain(';');
    expect(text.endsWith(';')).toBe(false);
  });

  it('handles empty creators array', () => {
    const wrapper = mount(AuthorList, { props: { creators: [] } });
    expect(wrapper.text()).toBe('');
  });

  it('handles non-array creators prop', () => {
    const wrapper = mount(AuthorList, { props: { creators: null } });
    expect(wrapper.text()).toBe('');
  });

  it('fills spare slots with organizational creators in source order, including organization-only records', async () => {
    const organizationalCreators = ['Lab B', 'Lab A', 'Lab C'].map(organizationName => ({ organizationName }));
    const wrapper = mount(AuthorList, { props: { creators, organizationalCreators, maxVisible: 3 } });
    const names = () => wrapper.findAll('.author-name').map(el => el.text());
    expect(names()).toEqual(['Dr. Smith', 'Dr. Jones', 'Lab B']);
    expect(wrapper.text()).toContain('+2 more');
    await wrapper.setProps({ creators: [] });
    expect(names()).toEqual(['Lab B', 'Lab A', 'Lab C']);
  });

  describe('with highlighted names', () => {
    const many = ['Ana', 'Ben', 'Cy', 'Di', 'Quill'].map((name) => ({ name }));

    it('marks a matched name within the visible creators', () => {
      const wrapper = mount(AuthorList, { props: { creators: many, maxVisible: 3, highlightedNames: ['Ben'] } });
      expect(wrapper.findAll('mark').map((m) => m.text())).toEqual(['Ben']);
      expect(wrapper.text()).toContain('…');
    });

    it('expands the preview for a matched middle creator and preserves source order', async () => {
      const wrapper = mount(AuthorList, { props: { creators: many, maxVisible: 3 } });
      const names = () => wrapper.findAll('.author-name').map(el => el.text());
      expect(names()).toEqual(['Ana', 'Ben', 'Quill']);
      await wrapper.setProps({ highlightedNames: ['Di'] });
      expect(names()).toEqual(['Ana', 'Ben', 'Di', 'Quill']);
      expect(wrapper.find('mark').text()).toBe('Di');
      expect(wrapper.text()).toContain('+1 more');
    });
  });
});
