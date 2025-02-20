import React from 'react';
import { Alert, Button, AlertProps, ButtonProps } from '@heroui/react';

interface AlertComponentProps extends AlertProps {
  actions?: ButtonProps[];
}
const AlertComponent: React.FC<AlertComponentProps> = (props) => {
  return (
    <div className="flex w-full items-center justify-center overflow-hidden">
      <Alert
        {...props}
        endContent={props.actions?.map((action, index) => {
          return (
            <Button
              key={index}
              {...action}
              size={action.size ?? 'sm'}
              variant={action.variant ?? 'flat'}
            >
              {action.title}
            </Button>
          );
        })}
      />
    </div>
  );
};

export default AlertComponent;
