import type { PageNode } from "../types/node";

export interface ExtractResult {
  root: PageNode;
  extracted?: PageNode;
}

function extractFromList(items: PageNode[], nodeId: string): { items: PageNode[]; extracted?: PageNode } {
  let extracted: PageNode | undefined;
  const next: PageNode[] = [];
  for (const item of items) {
    if (item.id === nodeId) {
      extracted = item;
      continue;
    }
    const result = extractNode(item, nodeId);
    next.push(result.root);
    if (result.extracted) extracted = result.extracted;
  }
  return { items: next, extracted };
}

export function extractNode(root: PageNode, nodeId: string): ExtractResult {
  const children = extractFromList(root.children, nodeId);
  let extracted = children.extracted;
  let slots: PageNode["slots"];
  if (root.slots) {
    slots = {};
    for (const [name, items] of Object.entries(root.slots)) {
      const result = extractFromList(items, nodeId);
      slots[name] = result.items;
      if (result.extracted) extracted = result.extracted;
    }
  }
  return {
    root: { ...root, children: children.items, ...(slots ? { slots } : {}) },
    extracted,
  };
}
