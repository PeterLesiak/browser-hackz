import type { SelectionRect } from './selection-box';

export type IRNode = {
  id: string;
  tag: string;
  text?: string;
  label?: string;
  class?: string;
  value?: string;
  placeholder?: string;
  checked?: boolean;
  disabled?: boolean;
  required?: boolean;
  alt?: string;
  title?: string;
  imageWidth?: number;
  imageHeight?: number;
  imageFilename?: string;
  imageURL?: string;
};

export function filterElementsByRect(rect: SelectionRect): HTMLElement[] {
  const result: HTMLElement[] = [];

  for (const element of document.querySelectorAll('*')) {
    if (!(element instanceof HTMLElement)) continue;

    if (!isVisible(element)) continue;

    if (!intersects(rect, element.getBoundingClientRect())) continue;

    const isInteractive =
      element instanceof HTMLInputElement ||
      element instanceof HTMLTextAreaElement ||
      element instanceof HTMLButtonElement ||
      element instanceof HTMLSelectElement;
    const isImage = element instanceof HTMLImageElement;

    if (!isInteractive && !isImage && hasIntersectingChild(element, rect)) {
      continue;
    }

    const hasOwnText = getDirectText(element).length > 0;

    if (isInteractive || isImage || hasOwnText) {
      result.push(element);
    }
  }

  return result;
}

export type IROutput = {
  nodes: IRNode[];
  elementMap: Record<string, Element>;
};

export async function parseElementsToIR(elements: Element[]): Promise<IROutput> {
  const nodes: IRNode[] = [];
  const elementMap: Record<string, Element> = {};

  for (const element of elements) {
    const node = await buildIR(element);

    nodes.push(node);
    elementMap[node.id] = element;
  }

  return { nodes, elementMap };
}

async function buildIR(element: Element): Promise<IRNode> {
  const node: IRNode = {
    id: element.id || crypto.randomUUID(),
    tag: element.tagName.toLowerCase(),
    text: getDirectText(element) || undefined,
    label: resolveLabel(element) || undefined,
    class: element.className || undefined,
  };

  if (element instanceof HTMLInputElement) {
    node.placeholder = element.placeholder || undefined;
    node.value = element.value || '';
    node.disabled = element.disabled;
    node.required = element.required;

    if (element.type === 'checkbox') {
      node.checked = element.checked;
    }
  }

  if (element instanceof HTMLTextAreaElement) {
    node.placeholder = element.placeholder || undefined;
    node.value = element.value || '';
    node.disabled = element.disabled;
    node.required = element.required;
  }

  if (element instanceof HTMLImageElement) {
    const src = element.currentSrc || element.src;

    node.alt = element.alt || undefined;
    node.title = element.getAttribute('title') || undefined;
    node.imageWidth = element.naturalWidth || element.width || undefined;
    node.imageHeight = element.naturalHeight || element.height || undefined;
    node.imageFilename = `${src.split('/').pop()?.split('?')[0] || 'image.png'}`;
    node.imageURL = src;
  }

  return node;
}

function resolveLabel(el: Element): string {
  const id = el.id;

  if (id) {
    const label = document.querySelector(`label[for="${id}"]`);

    if (label) {
      return getText(label);
    }
  }

  const wrapped = el.closest('label');

  if (wrapped) {
    return getText(wrapped);
  }

  const aria = el.getAttribute('aria-label');

  if (aria) {
    return aria;
  }

  const labelledBy = el.getAttribute('aria-labelledby');

  if (labelledBy) {
    return labelledBy
      .split(' ')
      .map(id => document.getElementById(id)?.textContent || '')
      .join(' ')
      .trim();
  }

  return '';
}

function getDirectText(node: Element): string {
  let text = '';

  for (const child of node.childNodes) {
    if (child.nodeType === Node.TEXT_NODE) {
      text += child.textContent || '';
    }
  }

  return text.replace(/\s+/g, ' ').trim();
}

function getText(element: Element): string {
  return (element.textContent || '').replace(/\s+/g, ' ').trim();
}

function isVisible(element: HTMLElement): boolean {
  const style = getComputedStyle(element);

  if (style.display === 'none') return false;
  if (style.visibility === 'hidden') return false;
  if (style.opacity === '0') return false;
  if (element.hidden) return false;

  const rect = element.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return false;

  return true;
}

function hasIntersectingChild(element: Element, selection: SelectionRect): boolean {
  return [...element.children]
    .filter(isMeaningfulChild)
    .some(child => intersects(selection, child.getBoundingClientRect()));
}

function isMeaningfulChild(child: Element): boolean {
  return !['BR', 'WBR'].includes(child.tagName);
}

function intersects(rect: SelectionRect, r: DOMRect) {
  return !(
    r.right < rect.left ||
    r.left > rect.right ||
    r.bottom < rect.top ||
    r.top > rect.bottom
  );
}
