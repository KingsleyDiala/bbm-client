import cn from '@/utils/class-names';
import React from 'react';

/**
 * Interface for the properties of the ActionConfirmationBody component.
 *
 * @interface IActionConfirmationBody
 * @property {React.ReactNode} icon - The icon to be displayed in the confirmation body.
 * @property {string} heading - The heading text to be displayed in the confirmation body.
 * @property {string} description - The description text to be displayed in the confirmation body.
 * @property {string} className - Additional class names to be applied to the confirmation body container.
 */

/**
 * A functional component that renders a confirmation body with an icon, heading, and description.
 *
 * @param {IActionConfirmationBody} props - The properties for the ActionConfirmationBody component.
 * @returns {JSX.Element} The rendered confirmation body component.
 */

interface IActionConfirmationBody {
  icon: React.ReactNode;
  heading: string;
  description: string;
  className?: string;
}
const ActionConfirmationBody: React.FC<IActionConfirmationBody> = (
  props
): React.JSX.Element => {
  return (
    <div
      className={cn(
        props.className,
        'flex w-full flex-col items-center justify-center gap-3 rounded-lg'
      )}
    >
      {props.icon}
      <h2 className="mt-3">{props.heading}</h2>
      <p className="mb-3 text-center">{props.description}</p>
    </div>
  );
};

export default ActionConfirmationBody;
