'use client';
import { useModalStack, ModalStackOptions } from './modal-stack-context';
import { useTheme } from 'next-themes';
import React, { useCallback, useMemo } from 'react';

// Default modal options mirroring use-custom-modal
const defaultModalOptions = (theme: string | undefined): ModalStackOptions => ({
  backdrop: theme === 'dark' ? 'blur' : 'opaque',
  size: 'lg',
  isDismissible: false,
  hideCloseButton: true,
  radius: 'lg',
  shouldBlockScroll: true,
  isKeyboardDismissDisabled: true,
  placement: 'bottom-center',
  shadow: 'lg',
  className: '',
  scrollBehavior: 'normal',
});

// Helper hook for opening modals with custom content
export function useStackedModal() {
  const { pushModal, popModal, closeAll } = useModalStack();
  const { resolvedTheme } = useTheme();

  const defaults = useMemo(
    () => defaultModalOptions(resolvedTheme),
    [resolvedTheme]
  );

  const openModal = useCallback(
    (view: React.ReactNode, options: ModalStackOptions = {}) =>
      pushModal({
        view,
        options: { ...defaults, ...options },
      }),
    [pushModal, defaults]
  );

  return { openModal, closeModal: popModal, closeAll };
}
