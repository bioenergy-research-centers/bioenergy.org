// Reads code cells out of a Jupyter notebook, so a page shows the notebook's own code
// instead of a copy that could drift from it.
const join = (text) => (Array.isArray(text) ? text.join('') : text ?? '');

export function parseNotebook(json) {
  const cells = {};
  for (const cell of JSON.parse(json).cells) {
    if (cell.cell_type !== 'code') continue;
    const printed = cell.outputs
      .filter((output) => output.output_type === 'stream' && output.name === 'stdout')
      .map((output) => join(output.text));
    cells[cell.id] = { source: join(cell.source), output: printed.join('').trimEnd() };
  }
  return cells;
}
