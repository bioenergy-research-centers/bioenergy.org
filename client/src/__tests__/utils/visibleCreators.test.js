import { describe, it, expect } from 'vitest';
import { selectVisibleCreators } from '@/utils/visibleCreators';

const creators = ['Ana', 'Ben', 'Cy', 'Di', 'Ed'].map((name) => ({ name }));
const summary = (entries) => entries.map(({ creator, highlighted, afterGap }) =>
  `${creator.name}${highlighted ? '*' : ''}${afterGap ? '^' : ''}`);

describe('selectVisibleCreators', () => {
  it('keeps the first and last authors when there are two slots', () => {
    expect(summary(selectVisibleCreators(creators, 2))).toEqual(['Ana', 'Ed^']);
  });

  it('puts co-first authors first, then reserves space for the original endpoints', () => {
    const authors = creators.map(creator => ({
      ...creator, individual_roles: ['Ben', 'Di'].includes(creator.name) ? ['FirstAuthor'] : [],
    }));
    expect(summary(selectVisibleCreators(authors, 1))).toEqual(['Ben']);
    expect(summary(selectVisibleCreators(authors, 3))).toEqual(['Ben', 'Di', 'Ana']);
    expect(summary(selectVisibleCreators(authors, 4))).toEqual(['Ben', 'Di', 'Ana', 'Ed^']);
    expect(summary(selectVisibleCreators(authors, 1, ['Cy']))).toEqual(['Ben', 'Cy*^']);
    expect(summary(selectVisibleCreators(authors, null))).toEqual(['Ben', 'Di', 'Ana', 'Cy', 'Ed']);
  });

  it('adds matched creators past the limit, noting the gap before them', () => {
    expect(summary(selectVisibleCreators(creators, 2, ['Di']))).toEqual(['Ana', 'Di*^', 'Ed']);
  });

  it('marks a matched creator within the limit without adding anyone', () => {
    expect(summary(selectVisibleCreators(creators, 2, ['Ed']))).toEqual(['Ana', 'Ed*^']);
  });

  it('notes a gap only where creators were skipped', () => {
    expect(summary(selectVisibleCreators(creators, 3, ['Cy', 'Ed']))).toEqual(['Ana', 'Ben', 'Cy*', 'Ed*^']);
  });

  it('uses the middle slots for the earliest corresponding authors when they cannot all fit', () => {
    const authors = creators.map((creator) => ({ ...creator, primaryContact: creator.name !== 'Ana' }));
    expect(summary(selectVisibleCreators(authors, 3))).toEqual(['Ana', 'Ben', 'Ed^']);
  });

  it('fills the remaining slots with other authors in source order', () => {
    const authors = creators.map((creator) => ({ ...creator, primaryContact: creator.name === 'Di' }));
    expect(summary(selectVisibleCreators(authors, 4))).toEqual(['Ana', 'Ben', 'Di^', 'Ed']);
  });

  it('shows only matched names when there are zero preview slots', () => {
    expect(summary(selectVisibleCreators(creators, 0, ['Cy']))).toEqual(['Cy*^']);
  });

  it('shows everyone when maxVisible is not a non-negative integer', () => {
    expect(selectVisibleCreators(creators, null)).toHaveLength(5);
    expect(selectVisibleCreators(creators, -1)).toHaveLength(5);
  });

  it('returns nothing for a non-array', () => {
    expect(selectVisibleCreators(null, 3, ['Ana'])).toEqual([]);
  });

  it('tolerates missing highlight names', () => {
    expect(summary(selectVisibleCreators(creators, 1, null))).toEqual(['Ana']);
  });
});
