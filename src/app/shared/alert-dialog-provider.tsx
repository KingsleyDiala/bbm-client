import React, { useState, ReactNode, useRef } from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {
  AlertDialogContext,
  AlertDialogOptions,
} from '@/hooks/use-alert-dialog';

interface AlertDialogProviderProps {
  children: ReactNode;
}

export const AlertDialogProvider: React.FC<AlertDialogProviderProps> = ({
  children,
}) => {
  const [dialogOptions, setDialogOptions] = useState<AlertDialogOptions>({});
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const showDialog = (options: AlertDialogOptions) => {
    setDialogOptions(options);
    setTimeout(() => {
      triggerRef.current?.click(); // Simulate trigger click
    }, 0);
  };

  return (
    <AlertDialogContext.Provider value={{ showDialog }}>
      {children}
      <AlertDialog>
        {/* Hidden trigger button */}
        <AlertDialogTrigger asChild>
          <button ref={triggerRef} className="hidden" />
        </AlertDialogTrigger>

        <AlertDialogContent>
          <AlertDialogHeader>
            {dialogOptions.title && (
              <AlertDialogTitle>{dialogOptions.title}</AlertDialogTitle>
            )}
            {dialogOptions.description && (
              <AlertDialogDescription>
                {dialogOptions.description}
              </AlertDialogDescription>
            )}
          </AlertDialogHeader>
          <AlertDialogFooter>
            {dialogOptions.cancel && (
              <AlertDialogCancel
                disabled={dialogOptions.cancel.disabled}
                onClick={dialogOptions.cancel.onClick}
                size={dialogOptions.cancel.size}
                variant={dialogOptions.cancel.variant}
              >
                {dialogOptions.cancel.text}
              </AlertDialogCancel>
            )}
            {dialogOptions.action && (
              <AlertDialogAction
                disabled={dialogOptions.action.disabled}
                onClick={dialogOptions.action.onClick}
                color="warning"
                size={dialogOptions.action.size}
                variant={dialogOptions.action.variant}
              >
                {dialogOptions.action.text}
              </AlertDialogAction>
            )}
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AlertDialogContext.Provider>
  );
};
