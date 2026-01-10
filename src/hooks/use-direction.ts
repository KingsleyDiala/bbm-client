'use client';

import { useEffect } from 'react';
import { atom, useAtom } from 'jotai';

// 1. set initial atom for isomorphic direction
const isomorphicDirectionAtom = atom(
  typeof window !== 'undefined' ? localStorage.getItem('iso-direction') : 'ltr'
);

const isomorphicDirectionAtomWithPersistence = atom(
  (get) => get(isomorphicDirectionAtom),
  (_get, set, newStorage: string) => {
    set(isomorphicDirectionAtom, newStorage);
    if (typeof window !== 'undefined') {
      localStorage.setItem('iso-direction', newStorage);
      document.documentElement.dir = newStorage;
    }
  }
);

// 2. useDirection hook to check which direction is available
export function useDirection() {
  const [direction, setDirection] = useAtom(
    isomorphicDirectionAtomWithPersistence
  );

  // Apply direction on mount and when it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const currentDir = direction ?? 'ltr';
      document.documentElement.dir = currentDir;
    }
  }, [direction]);

  return {
    direction: direction === null ? 'ltr' : direction,
    setDirection,
  };
}
