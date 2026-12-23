import { readFile } from 'node:fs/promises';
import { parseNotebook } from './src/utils/notebook.js';

// Vite plugin. `import cells from 'example.ipynb?cells'` gives a notebook's code and printed output, without
// its plot images, which would otherwise be most of the page's download.
export const notebookCells = {
  name: 'notebook-cells',
  enforce: 'pre',
  async load(id) {
    if (!id.endsWith('.ipynb?cells')) return null;
    const file = id.slice(0, -'?cells'.length);
    this.addWatchFile(file);
    return `export default ${JSON.stringify(parseNotebook(await readFile(file, 'utf8')))}`;
  },
};
