'use client';

import React from 'react';
import {
  Button as RizzuiButton,
  type ButtonProps as RizzuiButtonProps,
} from 'rizzui';

// Define the props for the custom Button component
export type ButtonProps = RizzuiButtonProps & {
  // Add any additional props if needed
};

// Create the custom Button component with forwardRef
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (props, ref) => {
    const { className, variant, ...rest } = props;
    const outlineHoverClass =
      variant === 'outline' ? 'hover:!bg-gray-100/30' : '';

    return (
      <RizzuiButton
        className={`${className ?? ''} ${outlineHoverClass}`}
        variant={variant}
        {...rest}
        ref={ref}
      >
        {props.children}
      </RizzuiButton>
    );
  }
);

Button.displayName = 'Button';

export { Button };
