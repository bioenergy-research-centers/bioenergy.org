export function isContact(creator) {
  return creator.primaryContact === true || creator.individual_roles?.includes('CorrespondingAuthor');
}

// Explicit first authors lead in source order. Search matches can extend the preview.
export function selectVisibleCreators(creators, maxVisible, highlightedNames = [], prioritizeFirstAuthors = true) {
  if (!Array.isArray(creators)) return [];

  const highlighted = new Set(highlightedNames ?? []);
  const limit = Number.isInteger(maxVisible) && maxVisible >= 0 ? maxVisible : creators.length;
  const firstAuthors = [];
  const others = [];
  creators.forEach((creator, index) => {
    if (prioritizeFirstAuthors && creator.individual_roles?.includes('FirstAuthor')) firstAuthors.push(index);
    else others.push(index);
  });

  const order = [...firstAuthors, ...others];
  const selected = new Set(firstAuthors.slice(0, limit));
  if (selected.size < limit && creators.length) selected.add(0);
  if (selected.size < limit && creators.length) selected.add(creators.length - 1);
  for (const index of others) {
    if (selected.size >= limit) break;
    if (isContact(creators[index])) selected.add(index);
  }
  for (const index of others) {
    if (selected.size >= limit) break;
    selected.add(index);
  }

  const visible = [];
  let previousPosition = -1;
  order.forEach((index, position) => {
    const creator = creators[index];
    const isHighlighted = highlighted.has(creator.name);
    if (!selected.has(index) && !isHighlighted) return;
    visible.push({ creator, index, highlighted: isHighlighted, afterGap: position > previousPosition + 1 });
    previousPosition = position;
  });
  return visible;
}
