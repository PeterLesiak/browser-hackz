import { executeActions } from './execution';
import { filterElementsByRect, parseElementsToIR } from './dom-parser';
import { SelectionBox } from './selection-box';
import type { BackgroundMessage } from '~/background/main';
import type {
  ActionSchemaType,
  SelectionAgentOptions,
} from '~/background/selection-agent';

const selection = new SelectionBox();

let hasPreviousSelection = false;

chrome.runtime.onMessage.addListener((message: BackgroundMessage) => {
  if (message.type !== 'command') return;

  const command = message.command;

  if (command === 'open-selection' && selection.state === 'idle') {
    selection.show();
  }

  if (command === 'repeat-selection' && selection.state === 'idle') {
    if (hasPreviousSelection) {
      selection.show(true);
    }
  }
});

let latestElementMap: Record<string, Element> | null = null;
let activePort: chrome.runtime.Port | null = null;

function getOrCreatePort(): chrome.runtime.Port {
  if (activePort) return activePort;

  const port = chrome.runtime.connect({ name: 'selection-agent' });

  port.onMessage.addListener(
    ({ action, done }: { action?: ActionSchemaType; done: boolean }) => {
      console.log('Response', action);
      if (action) {
        executeActions(action, latestElementMap ?? {});
      }

      if (done) {
        selection.hide();
        port.disconnect();
        activePort = null;
      }
    },
  );

  port.onDisconnect.addListener(() => {
    if (activePort === port) {
      activePort = null;
    }
  });

  activePort = port;

  return port;
}

selection.onSelect(async () => {
  const rect = selection.rect();
  hasPreviousSelection = true;

  const elements = filterElementsByRect(rect);
  const { nodes, elementMap } = await parseElementsToIR(elements);

  console.log('Request', nodes);

  const message: SelectionAgentOptions = { nodes, location: location.href };

  latestElementMap = elementMap;
  getOrCreatePort().postMessage(message);
});
