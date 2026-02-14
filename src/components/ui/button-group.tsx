import React from 'react';
import {
  Button,
  ButtonGroup,
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownItem,
} from '@heroui/react';
import cn from '@/utils/class-names';

export const ChevronDownIcon = () => {
  return (
    <svg
      fill="none"
      height="14"
      viewBox="0 0 24 24"
      width="14"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M17.9188 8.17969H11.6888H6.07877C5.11877 8.17969 4.63877 9.33969 5.31877 10.0197L10.4988 15.1997C11.3288 16.0297 12.6788 16.0297 13.5088 15.1997L15.4788 13.2297L18.6888 10.0197C19.3588 9.33969 18.8788 8.17969 17.9188 8.17969Z"
        fill="currentColor"
      />
    </svg>
  );
};
interface IButtonGroupComponent {
  menuClassName?: string;
  mainButton: {
    label: string;
    onClick: () => void;
    startContent?: React.ReactNode;
    disabled?: boolean;
  };
  dropdownButtons?: {
    label: string;
    description: string;
    onClick: () => void;
    color?:
      | 'primary'
      | 'default'
      | 'secondary'
      | 'success'
      | 'warning'
      | 'danger';
    startContent?: React.ReactNode;
    variant?:
      | 'shadow'
      | 'flat'
      | 'solid'
      | 'bordered'
      | 'light'
      | 'faded'
      | undefined;
    disabled?: boolean;
  }[];
  disableDropdown?: boolean;
  size?: 'sm' | 'md' | 'lg' | undefined;
}
export default function ButtonGroupComponent(props: IButtonGroupComponent) {
  return (
    <ButtonGroup
      color="primary"
      radius="none"
      className="overflow-hidden rounded-md"
      variant="solid"
      size={props.size}
    >
      <Button
        disableAnimation
        startContent={props.mainButton.startContent}
        onPress={props.mainButton.onClick}
        isDisabled={props.mainButton.disabled}
        className={
          !props.disableDropdown &&
          props.dropdownButtons &&
          props.dropdownButtons.length > 0
            ? 'border-r border-white/30 dark:border-black/50'
            : ''
        }
      >
        {props.mainButton.label}
      </Button>
      {!props.disableDropdown &&
        props.dropdownButtons &&
        props.dropdownButtons.length > 0 && (
          <Dropdown
            placement="bottom-end"
            shouldBlockScroll={false}
            className="z-50 rounded-lg"
            classNames={{
              base: 'z-50 before:bg-default-200',
              content:
                'z-50 p-1.5 border border-default-200 bg-gradient-to-br from-white to-default-200 dark:from-default-50 dark:to-black',
            }}
          >
            <DropdownTrigger>
              <Button disableAnimation isIconOnly>
                <ChevronDownIcon />
              </Button>
            </DropdownTrigger>
            <DropdownMenu
              aria-label={props.mainButton.label}
              className={cn('max-w-[300px]', props.menuClassName)}
              disabledKeys={props.dropdownButtons
                ?.filter((btn) => btn.disabled)
                .map((btn) => btn.label)}
              onAction={(key) => {
                const button = props.dropdownButtons?.find(
                  (btn) => btn.label === key
                );
                if (button?.onClick && !button.disabled) {
                  button.onClick();
                }
              }}
            >
              {props.dropdownButtons.map((button) => {
                return (
                  <DropdownItem
                    key={button.label}
                    description={button.description}
                    className={cn(
                      'rounded-md py-2',
                      button.disabled && 'opacity-50'
                    )}
                    startContent={button.startContent}
                    color={button.color}
                    variant={button.variant}
                  >
                    {button.label}
                  </DropdownItem>
                );
              })}
            </DropdownMenu>
          </Dropdown>
        )}
    </ButtonGroup>
  );
}
