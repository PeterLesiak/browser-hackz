import { useCallback, useEffect, useRef, useState } from 'react';

import {
  type ExtensionStorageSchema,
  STORAGE_DEFAULTS,
  type StorageAreaName,
  getStorageArea,
} from '~/lib/storage';

export function useExtensionStorage<K extends keyof ExtensionStorageSchema>(
  key: K,
  options?: {
    area?: StorageAreaName;
    defaultValue?: ExtensionStorageSchema[K];
  },
) {
  const area = options?.area ?? 'local';
  const fallback = options?.defaultValue ?? STORAGE_DEFAULTS[key];

  const [value, setValueState] = useState<ExtensionStorageSchema[K]>(fallback);
  const [isLoaded, setIsLoaded] = useState(false);

  const latestValueRef = useRef(value);
  latestValueRef.current = value;

  useEffect(() => {
    let isMounted = true;
    const storageArea = getStorageArea(area);

    storageArea.get({ [key]: fallback }).then(result => {
      if (!isMounted) return;
      setValueState(result[key] as ExtensionStorageSchema[K]);
      setIsLoaded(true);
    });

    const handleStorageChange = (
      changes: Record<string, chrome.storage.StorageChange>,
      changedArea: string,
    ) => {
      if (changedArea !== area || !(key in changes)) return;
      const nextValue =
        changes[key].newValue !== undefined
          ? (changes[key].newValue as ExtensionStorageSchema[K])
          : fallback;
      setValueState(nextValue);
    };

    chrome.storage.onChanged.addListener(handleStorageChange);

    return () => {
      isMounted = false;
      chrome.storage.onChanged.removeListener(handleStorageChange);
    };
  }, [key, area, fallback]);

  const setValue = useCallback(
    async (
      updater:
        | ExtensionStorageSchema[K]
        | ((prev: ExtensionStorageSchema[K]) => ExtensionStorageSchema[K]),
    ) => {
      const nextValue =
        typeof updater === 'function'
          ? (updater as (prev: ExtensionStorageSchema[K]) => ExtensionStorageSchema[K])(
              latestValueRef.current,
            )
          : updater;

      setValueState(nextValue);
      await getStorageArea(area).set({ [key]: nextValue });
    },
    [key, area],
  );

  const resetValue = useCallback(async () => {
    setValue(fallback);
  }, [key, area, fallback]);

  return {
    value,
    setValue,
    resetValue,
    isLoaded,
  } as const;
}
