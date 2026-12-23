import { describe, expect, it } from 'vitest';
import { highlightPython } from '@/utils/highlightPython';
import { parseNotebook } from '@/utils/notebook';
import cellsOnly from '@/examples/miscanthus-cutting-height/miscanthus_cutting_height.ipynb?cells';
import notebook from '@/examples/miscanthus-cutting-height/miscanthus_cutting_height.ipynb?raw';

describe('parseNotebook', () => {
  it('keeps code cells and what they printed, whether text is a string or a list', () => {
    const cells = parseNotebook(JSON.stringify({
      cells: [
        { id: 'intro', cell_type: 'markdown', source: 'Hello' },
        {
          id: 'one',
          cell_type: 'code',
          source: ['a = 1\n', 'print(a)'],
          outputs: [
            { output_type: 'stream', name: 'stdout', text: ['1\n'] },
            { output_type: 'stream', name: 'stderr', text: 'warning' },
            { output_type: 'display_data', data: {} },
          ],
        },
        { id: 'two', cell_type: 'code', source: 'b = 2', outputs: [] },
      ],
    }));
    expect(cells).toEqual({
      one: { source: 'a = 1\nprint(a)', output: '1' },
      two: { source: 'b = 2', output: '' },
    });
  });

  it('finds the cells the use case page shows', () => {
    const cells = parseNotebook(notebook);
    expect(cells.profile.output).toContain('Cut at 30 cm: 16.5%');
    expect(cells.new.source).toContain('MY_FIELD');
    expect(cellsOnly).toEqual(cells);
  });
});

describe('highlightPython', () => {
  it('labels comments, strings, keywords and numbers', () => {
    const pieces = highlightPython('for x in f"{a}": # 3 "no"\n    y1 = 2.5');
    expect(pieces.filter((piece) => piece.type !== 'plain')).toEqual([
      { type: 'keyword', text: 'for' },
      { type: 'keyword', text: 'in' },
      { type: 'string', text: 'f"{a}"' },
      { type: 'comment', text: '# 3 "no"' },
      { type: 'number', text: '2.5' },
    ]);
  });

  it('never drops or changes any of the code', () => {
    Object.values(parseNotebook(notebook)).forEach(({ source }) => {
      expect(highlightPython(source).map((piece) => piece.text).join('')).toBe(source);
    });
  });
});
