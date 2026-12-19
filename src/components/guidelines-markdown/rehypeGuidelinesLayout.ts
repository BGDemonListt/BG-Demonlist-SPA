import type { Element, ElementContent, Root } from 'hast';

const box = (className: string, children: ElementContent[]): Element => ({
  type: 'element', tagName: 'div', properties: { className: [className] }, children,
});

// Group parsed headings, so code fences and nested Markdown never split a card.
export function rehypeGuidelinesLayout() {
  return (tree: Root) => {
    const sections: Element[] = [];
    let section: Element | undefined;
    let body: Element | undefined;
    let inner: Element | undefined;

    for (const node of tree.children) {
      if (node.type === 'doctype') continue;
      const heading = node.type === 'element' && (node.tagName === 'h1' || node.tagName === 'h2');
      if (heading) {
        section = { ...box('guidelines-section', []), tagName: 'section' };
        section.children.push(box('guidelines-banner', [node]));
        sections.push(section);
        body = undefined;
        inner = undefined;
        continue;
      }
      // Do not create empty text boxes for whitespace between headings.
      if (node.type === 'text' && !node.value.trim()) continue;
      if (!section) {
        section = { ...box('guidelines-section', []), tagName: 'section' };
        sections.push(section);
      }
      if (!body) {
        body = box('guidelines-box', []);
        section.children.push(body);
      }
      if (!inner || (node.type === 'element' && node.tagName === 'h3')) {
        inner = box('guidelines-inner', []);
        body.children.push(inner);
      }
      inner.children.push(node);
    }
    tree.children = sections;
  };
}
