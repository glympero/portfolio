/**
 * Splits case-study copy into plain and emphasised segments.
 * Phrases wrapped in **double asterisks** are emphasised; an unmatched
 * marker is kept as literal text.
 */
export const splitEmphasis = (text) => {
  const segments = [];
  const pattern = /\*\*(.+?)\*\*/g;
  let last = 0;
  let match;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > last) {
      segments.push({ text: text.slice(last, match.index), emphasis: false });
    }
    segments.push({ text: match[1], emphasis: true });
    last = pattern.lastIndex;
  }

  if (last < text.length) {
    segments.push({ text: text.slice(last), emphasis: false });
  }

  return segments;
};
