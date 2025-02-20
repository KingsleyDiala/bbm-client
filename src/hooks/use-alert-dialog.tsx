import { createContext, useContext } from 'react';

export interface AlertDialogOptions {
  type?: 'info' | 'warning' | 'error' | 'success';
  title?: string;
  description?: string;
  cancel?: { text: string; onClick?: () => void; disabled?: boolean };
  action?: { text: string; onClick?: () => void; disabled?: boolean };
}

interface AlertDialogContextProps {
  showDialog: (options: AlertDialogOptions) => void;
}

export const AlertDialogContext = createContext<
  AlertDialogContextProps | undefined
>(undefined);

export const useAlertDialog = (): AlertDialogContextProps => {
  const context = useContext(AlertDialogContext);
  if (!context) {
    throw new Error(
      'useAlertDialog must be used within an AlertDialogProvider'
    );
  }
  return context;
};
