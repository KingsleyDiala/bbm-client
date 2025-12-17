'use client';

import React from 'react';
import { Button } from '../ui/button';
import { cn } from '@/lib/utils';
import { useCommonTranslation } from '@/hooks/use-translation';

interface AsyncButton {
  isLoading?: boolean;
  isDisabled?: boolean;
  onClick: (() => Promise<any>) | (() => void);
  label?: string;
  variant?: 'solid' | 'text' | 'flat' | 'outline' | undefined;
  color?:
    | 'DEFAULT'
    | 'primary'
    | 'secondary'
    | 'danger'
    | 'info'
    | 'success'
    | 'warning'
    | undefined;
  type?: 'button' | 'submit' | 'reset';
}

interface AlertComponentProps {
  actionButton?: AsyncButton;
  secondaryButton?: AsyncButton;
  cancelButton?: AsyncButton;
  title?: string;
  description?: string | React.ReactNode | React.JSX.Element;
  className?: string;
}
const AlertComponent: React.FC<AlertComponentProps> = (props) => {
  const { t } = useCommonTranslation();
  // Local loading state for each button
  const [actionLoading, setActionLoading] = React.useState(false);
  const [secondaryLoading, setSecondaryLoading] = React.useState(false);
  const [cancelLoading, setCancelLoading] = React.useState(false);

  // Helper to handle async onClick
  function handleButtonClick(
    onClick: VoidFunction | (() => Promise<any>),
    setLoading: (v: boolean) => void
  ) {
    const result = onClick?.();
    if (result && typeof result.then === 'function') {
      setLoading(true);
      result.finally(() => setLoading(false));
    }
  }

  return (
    <div className={cn('rounded-lg', props.className)}>
      {/* HEADER */}
      {props.title && (
        <div className="w-full pb-3 pt-2">
          <h4>{props.title}</h4>
        </div>
      )}
      {/* BODY */}
      {props.description && typeof props.description === 'string' ? (
        <div className="pb-7">
          <p className="text-gray-600">{props.description}</p>
        </div>
      ) : (
        props.description && <div className="pb-7">{props.description}</div>
      )}
      {/* FOOTER */}
      <div className="flex w-full items-center justify-end gap-3">
        {props.cancelButton && (
          <Button
            isLoading={props.cancelButton.isLoading || cancelLoading}
            disabled={
              props.actionButton?.isLoading || props.secondaryButton?.isLoading
            }
            className="w-auto"
            color={props.cancelButton.color}
            variant={props.cancelButton.variant || 'outline'}
            type={props.cancelButton.type || 'button'}
            onClick={() =>
              handleButtonClick(
                props.cancelButton ? props.cancelButton.onClick : () => null,
                setCancelLoading
              )
            }
          >
            {props.cancelButton.label || t('dialogs.buttons.cancel')}
          </Button>
        )}
        {props.secondaryButton && (
          <Button
            onClick={() =>
              handleButtonClick(
                props.secondaryButton
                  ? props.secondaryButton.onClick
                  : () => null,
                setSecondaryLoading
              )
            }
            variant={props.secondaryButton.variant || 'solid'}
            color={props.secondaryButton.color || 'secondary'}
            isLoading={props.secondaryButton.isLoading || secondaryLoading}
            type={props.secondaryButton.type || 'submit'}
          >
            {props.secondaryButton.label || t('dialogs.buttons.confirm')}
          </Button>
        )}
        {props.actionButton && (
          <Button
            onClick={() =>
              handleButtonClick(
                props.actionButton ? props.actionButton.onClick : () => null,
                setActionLoading
              )
            }
            variant={props.actionButton.variant || 'solid'}
            color={props.actionButton.color || 'primary'}
            isLoading={props.actionButton.isLoading || actionLoading}
            type={props.actionButton.type || 'submit'}
          >
            {props.actionButton.label || t('dialogs.buttons.save')}
          </Button>
        )}
      </div>
    </div>
  );
};

export default AlertComponent;
