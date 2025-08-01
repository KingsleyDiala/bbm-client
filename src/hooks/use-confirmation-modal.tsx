import React from 'react';
import AlertComponent from '@/components/alert';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';

export interface ConfirmationModalOptions {
  title: string;
  description: string;
  onConfirm?: () => void | Promise<void>; // Now optional
  confirmLabel?: string;
  confirmColor?:
    | 'danger'
    | 'DEFAULT'
    | 'primary'
    | 'secondary'
    | 'info'
    | 'success'
    | 'warning';
}

export function useConfirmationModal() {
  const { openModal, closeModal } = useStackedModal();
  return React.useCallback(
    ({
      title,
      description,
      onConfirm,
      confirmLabel = 'Bestätigen',
      confirmColor = 'primary',
    }: ConfirmationModalOptions) => {
      openModal(
        <AlertComponent
          title={title}
          description={description}
          {...(onConfirm
            ? {
                actionButton: {
                  onClick: onConfirm,
                  label: confirmLabel,
                  color: confirmColor,
                  variant: 'solid',
                },
                cancelButton: {
                  onClick: closeModal,
                  label: 'Abbrechen',
                  variant: 'outline',
                },
              }
            : {})}
        />
      );
    },
    [openModal, closeModal]
  );
}
