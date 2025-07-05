import React from 'react';
import { Button } from '../ui/button';
import { cn } from '@/lib/utils';

interface AlertComponentProps {
  actionButton?: {
    isLoading?: boolean;
    isDisabled?: boolean;
    onClick: VoidFunction;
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
  };
  secondaryButton?: {
    isLoading?: boolean;
    isDisabled?: boolean;
    onClick: VoidFunction;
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
  };
  cancelButton?: {
    isLoading?: boolean;
    isDisabled?: boolean;
    label?: string;
    onClick: VoidFunction;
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
  };
  title?: string;
  description?: string | React.JSX.Element;
  className?: string;
}
const AlertComponent: React.FC<AlertComponentProps> = (props) => {
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  React.useEffect(() => {
    if (isLoading) {
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isLoading]);
  return (
    <div className={cn('rounded-xl p-7 dark:bg-gray-0', props.className)}>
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
        props.description
      )}
      {/* FOOTER */}
      <div className="flex w-full items-center justify-end gap-3">
        {props.cancelButton && (
          <Button
            isLoading={props.cancelButton.isLoading}
            disabled={props.cancelButton.isDisabled}
            className="w-auto"
            color={props.cancelButton.color}
            variant={props.cancelButton.variant || 'flat'}
            onClick={props.cancelButton.onClick}
          >
            {props.cancelButton.label ? props.cancelButton.label : 'Abbrechen'}
          </Button>
        )}
        {props.secondaryButton && (
          <Button
            onClick={() => {
              props.secondaryButton?.onClick();
              setIsLoading(true);
            }}
            variant={props.secondaryButton.variant || 'solid'}
            color={props.secondaryButton.color || 'primary'}
            isLoading={props.secondaryButton.isLoading || isLoading}
            disabled={props.secondaryButton.isDisabled}
            type="submit"
          >
            {props.secondaryButton.label
              ? props.secondaryButton.label
              : 'Aux Button'}
          </Button>
        )}
        {props.actionButton && (
          <Button
            onClick={() => {
              props.actionButton?.onClick();
              setIsLoading(true);
            }}
            variant={props.actionButton.variant || 'solid'}
            color={props.actionButton.color || 'secondary'}
            isLoading={props.actionButton.isLoading || isLoading}
            disabled={props.actionButton.isDisabled}
            type="submit"
          >
            {props.actionButton.label ? props.actionButton.label : 'Speichern'}
          </Button>
        )}
      </div>
    </div>
  );
};

export default AlertComponent;
