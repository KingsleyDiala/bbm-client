import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import AlertComponent from '@/components/alert';
import React from 'react';

export interface AlertButton {
  label: string;
  onClick: () => void | Promise<void>;
  color?:
    | 'DEFAULT'
    | 'primary'
    | 'secondary'
    | 'danger'
    | 'info'
    | 'success'
    | 'warning';
  variant?: 'solid' | 'text' | 'flat' | 'outline';
  isLoading?: boolean;
  isDisabled?: boolean;
  type?: 'button' | 'submit' | 'reset';
}

export interface AlertOptions {
  title: string;
  description?: string | React.ReactNode;
  actionButton?: AlertButton;
  cancelButton?: AlertButton;
  secondaryButton?: AlertButton;
  className?: string;
  size?:
    | 'sm'
    | 'md'
    | 'lg'
    | 'xl'
    | '2xl'
    | 'full'
    | 'xs'
    | '3xl'
    | '4xl'
    | '5xl';
}

export function useAlert() {
  const { openModal } = useStackedModal();
  return React.useCallback(
    ({
      title,
      description,
      actionButton,
      cancelButton,
      secondaryButton,
      className,
      size = 'lg',
    }: AlertOptions) => {
      openModal(
        <AlertComponent
          title={title}
          description={description}
          actionButton={actionButton}
          cancelButton={cancelButton}
          secondaryButton={secondaryButton}
          className={className}
        />,
        { size }
      );
    },
    [openModal]
  );
}
