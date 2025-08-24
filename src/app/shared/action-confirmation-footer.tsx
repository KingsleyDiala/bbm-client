'use client';

import { Button } from '@/components/ui/button';
import React from 'react';
import { useCommonTranslation } from '@/hooks/use-translation';

/**
 * Props for the ActionConfirmationFooter component.
 */
interface IActionConfirmationFooter {
  /**
   * The title for the accept button.
   */
  acceptTitle?: string;

  /**
   * The title for the reject button.
   */
  rejectTitle?: string;

  /**
   * Callback function to be called when the accept button is clicked.
   */
  onAccept: () => Promise<void>;

  /**
   * Callback function to be called when the reject button is clicked.
   */
  onReject: () => void;

  /**
   * Optional color for the reject button.
   * Can be one of 'success', 'DEFAULT', 'primary', 'secondary', 'warning', 'danger', 'info', or undefined.
   */
  color?:
    | 'success'
    | 'DEFAULT'
    | 'primary'
    | 'secondary'
    | 'warning'
    | 'danger'
    | 'info'
    | undefined;
}

/**
 * A footer component that provides action confirmation buttons.
 *
 * @param props - The props for the component.
 * @returns A JSX element representing the action confirmation footer.
 */

const ActionConfirmationFooter: React.FC<IActionConfirmationFooter> = (
  props
) => {
  const [isLoading, setIsLoading] = React.useState(false);
  const { t } = useCommonTranslation();

  const handleAccept = async () => {
    setIsLoading(true);
    try {
      await props.onAccept();
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="flex h-[70px] w-full items-center justify-end gap-3 border-t-1  py-3">
      <Button onClick={props.onReject} variant="flat">
        {props.rejectTitle || t('dialogs.buttons.cancel')}
      </Button>
      <Button isLoading={isLoading} onClick={handleAccept} color={props.color}>
        {props.acceptTitle || t('dialogs.buttons.confirm')}
      </Button>
    </div>
  );
};

export default ActionConfirmationFooter;
