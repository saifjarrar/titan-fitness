export function highlightPage(root: HTMLElement, text: string) {
  const registry = CSS.highlights;

  if (!registry) {
    return;
  }

  registry.delete('search-highlight');

  const query = text.trim().toLowerCase();

  if (!query) {
    return;
  }

  const ranges: Range[] = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);

  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    const tag = node.parentElement?.tagName;

    if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA') {
      continue;
    }

    const content = (node.textContent || '').toLowerCase();
    let index = content.indexOf(query);

    while (index !== -1) {
      const range = new Range();
      range.setStart(node, index);
      range.setEnd(node, index + query.length);
      ranges.push(range);
      index = content.indexOf(query, index + query.length);
    }
  }

  registry.set('search-highlight', new Highlight(...ranges));
}
