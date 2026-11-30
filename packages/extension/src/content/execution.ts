import type { ActionSchemaType } from '~/background/selection-agent';

export function executeActions(
  action: ActionSchemaType,
  elementMap: Record<string, Element>,
): void {
  const element = elementMap[action.targetId] as HTMLElement;

  if (action.type === 'click') {
    element.click();
  }

  if (action.type === 'type') {
    if (element instanceof HTMLInputElement) {
      element.value = action.value || '';
    }
  }
}
