'use client';

import React from 'react';
import AlertComponent from '@/components/alert';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useCommonTranslation } from '@/hooks/use-translation';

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
  const { t } = useCommonTranslation();

  return React.useCallback(
    ({
      title,
      description,
      onConfirm,
      confirmLabel,
      confirmColor = 'primary',
    }: ConfirmationModalOptions) => {
      // Wrap onConfirm to close modal after action completes
      const handleConfirm = async () => {
        if (onConfirm) {
          await onConfirm();
        }
        closeModal();
      };

      openModal(
        <AlertComponent
          title={title}
          description={description}
          {...(onConfirm
            ? {
                actionButton: {
                  onClick: handleConfirm,
                  label: confirmLabel || t('dialogs.buttons.confirm'),
                  color: confirmColor,
                  variant: 'solid',
                },
                cancelButton: {
                  onClick: closeModal,
                  label: t('dialogs.buttons.cancel'),
                  variant: 'outline',
                },
              }
            : {})}
        />
      );
    },
    [openModal, closeModal, t]
  );
}
