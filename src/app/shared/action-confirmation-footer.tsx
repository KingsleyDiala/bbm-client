import { Button } from '@/components/ui/button';
import React from 'react';

/**
 * Props for the ActionConfirmationFooter component.
 */
interface IActionConfirmationFooter {
  /**
   * The title for the accept button.
   */
  acceptTitle: string;

  /**
   * The title for the reject button.
   */
  rejectTitle: string;

  /**
   * Callback function to be called when the accept button is clicked.
   */
  onAccept: () => void;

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

interface IActionConfirmationFooter {
  acceptTitle: string;
  rejectTitle: string;
  onAccept: () => void;
  onReject: () => void;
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
const ActionConfirmationFooter: React.FC<IActionConfirmationFooter> = (
  props
) => {
  const [isLoading, setIsLoading] = React.useState(false);

  const handleAccept = () => {
    setIsLoading(true);
    props.onAccept();
    setTimeout(() => {
      setIsLoading(false);
    }, 3000);
  };
  return (
    <div className="flex h-[70px] w-full items-center justify-end gap-3 border-t-1  py-3">
      <Button onClick={props.onReject} variant="flat">
        {props.rejectTitle}
      </Button>
      <Button isLoading={isLoading} onClick={handleAccept} color={props.color}>
        {props.acceptTitle}
      </Button>
    </div>
  );
};

export default ActionConfirmationFooter;
