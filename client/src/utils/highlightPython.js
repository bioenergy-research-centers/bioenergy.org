// Splits Python source into { type, text } pieces for display. It covers what the example
// notebooks use: comments, strings, numbers and keywords. Anything else is plain text.
const KEYWORDS = [
  'and', 'as', 'def', 'else', 'for', 'from', 'if', 'import', 'in', 'is', 'lambda', 'not',
  'or', 'return', 'while', 'with', 'None', 'True', 'False',
];
const PATTERN = new RegExp([
  '(?<comment>#[^\\n]*)',
  '(?<string>[fr]?(?:"""[\\s\\S]*?"""|"(?:\\\\.|[^"\\\\\\n])*"|\'(?:\\\\.|[^\'\\\\\\n])*\'))',
  `(?<keyword>\\b(?:${KEYWORDS.join('|')})\\b)`,
  '(?<number>\\b\\d+(?:\\.\\d+)?\\b)',
].join('|'), 'g');

export function highlightPython(source) {
  const pieces = [];
  let end = 0;
  for (const match of source.matchAll(PATTERN)) {
    if (match.index > end) pieces.push({ type: 'plain', text: source.slice(end, match.index) });
    const type = Object.keys(match.groups).find((name) => match.groups[name] !== undefined);
    pieces.push({ type, text: match[0] });
    end = match.index + match[0].length;
  }
  if (end < source.length) pieces.push({ type: 'plain', text: source.slice(end) });
  return pieces;
}
