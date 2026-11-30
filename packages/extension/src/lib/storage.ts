export type StorageAreaName = 'local' | 'sync' | 'session';

export interface ExtensionStorageSchema {
  selectedModel: string;
  proxyBaseUrl: string;
  geminiApiKey: string;
  proxySecret: string;
}

export const STORAGE_DEFAULTS: ExtensionStorageSchema = {
  selectedModel: 'gemini-3.5-flash-lite',
  proxyBaseUrl: 'https://zq0qs509-3000.euw.devtunnels.ms/gemini/v1',
  geminiApiKey: '',
  proxySecret: '',
};

export function getStorageArea(area: StorageAreaName = 'local') {
  return chrome.storage[area];
}

export async function getStorageValue<K extends keyof ExtensionStorageSchema>(
  key: K,
  area: StorageAreaName = 'local',
): Promise<ExtensionStorageSchema[K]> {
  const result = await getStorageArea(area).get({
    [key]: STORAGE_DEFAULTS[key],
  });

  return result[key] as ExtensionStorageSchema[K];
}

export async function setStorageValue<K extends keyof ExtensionStorageSchema>(
  key: K,
  value: ExtensionStorageSchema[K],
  area: StorageAreaName = 'local',
): Promise<void> {
  await getStorageArea(area).set({ [key]: value });
}
