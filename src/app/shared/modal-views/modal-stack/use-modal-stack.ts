'use client';
import { useModalStack, ModalStackOptions } from './modal-stack-context';
import { useTheme } from 'next-themes';
import React from 'react';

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
  const theme = useTheme();
  return {
    openModal: (view: React.ReactNode, options: ModalStackOptions = {}) =>
      pushModal({
        view,
        options: { ...defaultModalOptions(theme.resolvedTheme), ...options },
      }),
    closeModal: popModal,
    closeAll,
  };
}
