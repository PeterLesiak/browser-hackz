import {
  runAgent,
  type ActionSchemaType,
  type SelectionAgentOptions,
} from './selection-agent';

chrome.runtime.onInstalled.addListener(async () => {
  chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });
});

export type BackgroundMessage = { type: 'command'; command: string };

chrome.commands.onCommand.addListener(async command => {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  const tabId = tabs[0]?.id;

  if (tabId !== undefined) {
    const message: BackgroundMessage = { type: 'command', command };

    chrome.tabs.sendMessage(tabId, message);
  }
});

export type ActionsMessage =
  | {
      done: false;
      action: ActionSchemaType;
    }
  | {
      done: true;
    };

chrome.runtime.onConnect.addListener(connection => {
  if (connection.name !== 'selection-agent') return;

  let isDisconnected = false;

  connection.onDisconnect.addListener(() => {
    isDisconnected = true;
  });

  connection.onMessage.addListener(async (message: SelectionAgentOptions) => {
    try {
      const stream = await runAgent(message);
      console.log('stream started');
      for await (const action of stream) {
        console.log(action);
        if (isDisconnected) break;
        connection.postMessage({ action, done: false } satisfies ActionsMessage);
      }

      if (!isDisconnected) {
        connection.postMessage({ done: true } satisfies ActionsMessage);
      }
    } catch (err) {
      if (!isDisconnected) {
        console.error('Selection agent error:', err);
      }
    }
  });
});
