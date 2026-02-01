'use client';

import { atom, useAtom } from 'jotai';
import { LAYOUT_OPTIONS } from '@/config/enums';

// Helper to validate layout value
function isValidLayout(value: any): value is LAYOUT_OPTIONS {
  return Object.values(LAYOUT_OPTIONS).includes(value);
}

// Helper to get initial layout from localStorage
function getInitialLayout(): LAYOUT_OPTIONS {
  if (typeof window === 'undefined') {
    return LAYOUT_OPTIONS.HYDROGEN;
  }

  const stored = localStorage.getItem('isomorphic-layout');
  if (stored && isValidLayout(stored)) {
    return stored as LAYOUT_OPTIONS;
  }

  return LAYOUT_OPTIONS.HYDROGEN;
}

// 1. set initial atom for isomorphic layout
const isomorphicLayoutAtom = atom<LAYOUT_OPTIONS>(getInitialLayout());

const isomorphicLayoutAtomWithPersistence = atom(
  (get) => get(isomorphicLayoutAtom),
  (_get, set, newStorage: LAYOUT_OPTIONS) => {
    if (isValidLayout(newStorage)) {
      set(isomorphicLayoutAtom, newStorage);
      if (typeof window !== 'undefined') {
        localStorage.setItem('isomorphic-layout', newStorage);
      }
    }
  }
);

// 2. useLayout hook to check which layout is available
export function useLayout() {
  const [layout, setLayout] = useAtom(isomorphicLayoutAtomWithPersistence);
  return {
    layout: layout || LAYOUT_OPTIONS.HYDROGEN,
    setLayout,
  };
}
