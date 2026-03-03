'use client';

import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useCallback,
} from 'react';

export type ModalStackOptions = {
  backdrop?: 'opaque' | 'blur' | 'transparent';
  zIndex?: number;
  className?: string;
  header?: React.ReactNode;
  footer?: React.ReactNode;
  noPadding?: boolean;
  size?:
    | 'lg'
    | 'sm'
    | 'md'
    | 'xl'
    | '2xl'
    | 'full'
    | 'xs'
    | '3xl'
    | '4xl'
    | '5xl';
  placement?:
    | 'center'
    | 'top'
    | 'bottom'
    | 'auto'
    | 'top-center'
    | 'bottom-center';
  radius?: 'lg' | 'sm' | 'md' | 'none';
  shouldBlockScroll?: boolean;
  isKeyboardDismissDisabled?: boolean;
  shadow?: 'lg' | 'sm' | 'md';
  scrollBehavior?: 'normal' | 'inside' | 'outside';
  hideCloseButton?: boolean;
  isDismissible?: boolean;
  [key: string]: any;
};

export interface ModalStackItem {
  key: string;
  view: ReactNode;
  props?: Record<string, any>;
  options?: ModalStackOptions;
  isClosing?: boolean;
}

interface ModalStackContextType {
  stack: ModalStackItem[];
  pushModal: (modal: Omit<ModalStackItem, 'key'>) => string;
  popModal: () => void;
  closeAll: () => void;
}

const ModalStackContext = createContext<ModalStackContextType | undefined>(
  undefined
);

export const useModalStack = () => {
  const ctx = useContext(ModalStackContext);
  if (!ctx)
    throw new Error('useModalStack must be used within ModalStackProvider');
  return ctx;
};

export const ModalStackProvider = ({ children }: { children: ReactNode }) => {
  const [stack, setStack] = useState<ModalStackItem[]>([]);

  const pushModal = useCallback((modal: Omit<ModalStackItem, 'key'>) => {
    const key = `${Date.now()}-${Math.random()}`;
    setStack((prev) => [...prev, { ...modal, key }]);
    return key;
  }, []);

  const popModal = useCallback(() => {
    setStack((prev) => {
      if (prev.length === 0) return prev;
      // Mark the top modal as closing
      const newStack = [...prev];
      newStack[newStack.length - 1] = {
        ...newStack[newStack.length - 1],
        isClosing: true,
      };
      return newStack;
    });
    setTimeout(() => {
      // Remove by isClosing flag, not by position — a new modal
      // may have been pushed onto the stack during the exit animation
      setStack((prev) => prev.filter((m) => !m.isClosing));
    }, 250);
  }, []);

  const closeAll = useCallback(() => setStack([]), []);

  return (
    <ModalStackContext.Provider
      value={{ stack, pushModal, popModal, closeAll }}
    >
      {children}
    </ModalStackContext.Provider>
  );
};
