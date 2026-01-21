import React from 'react';
import {
  Dropdown,
  DropdownTrigger,
  DropdownMenu,
  DropdownSection,
  DropdownItem,
  DropdownProps,
  Button,
} from '@heroui/react';
import { useRouter } from 'next/navigation';
import cn from '@/utils/class-names';

export interface IDropdownItems {
  path?: string;
  description?: string;
  startContent?: React.JSX.Element;
  className?: string;
  descriptionClassName?: string;
  title: string;
  onClick?: () => void;
  color?:
    | 'default'
    | 'primary'
    | 'secondary'
    | 'success'
    | 'warning'
    | 'danger'
    | undefined;
}

export interface IDropdownSection {
  title?: string;
  dropdownItems: IDropdownItems[];
}
interface IDropdownMenuComponent extends Omit<DropdownProps, 'children'> {
  button: React.JSX.Element;
  section: IDropdownSection[];
  selectedKeys?: string[];
  selectionMode?: 'single' | 'multiple';
  disabledKeys?: string[];
}

const DropdownMenuComponent: React.FC<IDropdownMenuComponent> = (props) => {
  const navigate = useRouter();
  return (
    <Dropdown
      backdrop="transparent"
      showArrow
      shouldBlockScroll={false}
      classNames={{
        base: 'before:bg-default-200', // change arrow background
        content:
          'py-1 px-1 border border-default-200 bg-gradient-to-br from-gray-0 to-default-200',
      }}
      placement="bottom-end"
    >
      <DropdownTrigger>
        <Button
          disableAnimation
          aria-label="button"
          className="bg-transparent hover:bg-transparent"
          isIconOnly
        >
          {props.button}
        </Button>
      </DropdownTrigger>
      <DropdownMenu
        disabledKeys={props.disabledKeys}
        selectedKeys={new Set(props.selectedKeys)}
        selectionMode={props.selectionMode}
        className={`min-w-[300px] ${props.className}`}
        aria-label="Dropdown menu with description"
        variant="faded"
      >
        {props.section[0].title ? (
          <>
            {props.section.map((section) => {
              return (
                <DropdownSection key={section.title} title={section.title}>
                  {section.dropdownItems.map((item) => {
                    return (
                      <DropdownItem
                        classNames={{
                          description: item.descriptionClassName,
                        }}
                        key={item.title}
                        description={item.description}
                        startContent={item.startContent}
                        color={item.color ?? 'default'}
                        className={cn(item.className, 'py-2')}
                        onPress={() =>
                          item.path
                            ? navigate.push(item.path)
                            : item.onClick
                            ? item.onClick()
                            : null
                        }
                      >
                        {item.title}
                      </DropdownItem>
                    );
                  })}
                </DropdownSection>
              );
            })}
          </>
        ) : (
          <>
            {props.section[0].dropdownItems.map((item) => {
              return (
                <DropdownItem
                  key={item.title}
                  description={item.description}
                  startContent={item.startContent}
                  color={item.color ?? 'default'}
                  className={cn(item.className, 'py-2')}
                  onPress={() =>
                    item.path
                      ? navigate.push(item.path)
                      : item.onClick
                      ? item.onClick()
                      : null
                  }
                >
                  {item.title}
                </DropdownItem>
              );
            })}
          </>
        )}
      </DropdownMenu>
    </Dropdown>
  );
};

export default DropdownMenuComponent;
