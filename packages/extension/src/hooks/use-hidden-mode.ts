import { useState } from 'react';

export function useHiddenMode() {
  const [isHiddenMode, setIsHiddenMode] = useState(false);

  return { isHiddenMode, setIsHiddenMode };
}
