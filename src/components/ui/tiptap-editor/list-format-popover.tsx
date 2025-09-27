'use client';

import React from 'react';
import { Popover, PopoverTrigger, PopoverContent, Button } from '@heroui/react';
import { ChevronDown, List, ListOrdered, CheckSquare } from 'lucide-react';
import cn from '@/utils/class-names';

export interface ListFormatOption {
  value: string;
  label: string;
  icon: React.ReactNode;
}

export interface ListFormatPopoverProps {
  currentFormat: string;
  options: ListFormatOption[];
  onFormatChange: (format: string) => void;
  className?: string;
  disabled?: boolean;
}

const defaultListFormatOptions: ListFormatOption[] = [
  {
    value: 'bulletList',
    label: 'Bullet List',
    icon: <List size={16} />,
  },
  {
    value: 'orderedList',
    label: 'Numbered List',
    icon: <ListOrdered size={16} />,
  },
  {
    value: 'taskList',
    label: 'Task List',
    icon: <CheckSquare size={16} />,
  },
];

export default function ListFormatPopover({
  currentFormat,
  options = defaultListFormatOptions,
  onFormatChange,
  className,
  disabled = false,
}: ListFormatPopoverProps) {
  const getCurrentFormatInfo = () => {
    return (
      options.find((option) => option.value === currentFormat) || options[0]
    );
  };

  const currentFormatInfo = getCurrentFormatInfo();

  return (
    <Popover placement="bottom-start">
      <PopoverTrigger>
        <Button
          variant="ghost"
          size="sm"
          isDisabled={disabled}
          className={`${className}`}
          endContent={<ChevronDown className="scale-80 transform" />}
          isIconOnly
        >
          {currentFormatInfo.icon}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="min-w-[120px] rounded-xl p-2">
        <div className="flex flex-col">
          {options.map((option) => {
            const isActive = currentFormat === option.value;

            return (
              <Button
                key={option.value}
                variant="light"
                size="sm"
                className={`justify-start rounded-md px-3 py-2 text-left hover:bg-gray-200 ${
                  isActive
                    ? 'bg-gray-100 text-gray-900 dark:bg-gray-200'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
                onPress={() => onFormatChange(option.value)}
                startContent={
                  <span className={cn(isActive && 'text-primary')}>
                    {option.icon}
                  </span>
                }
              >
                <span
                  className={cn('ml-2 text-sm', isActive && 'text-primary')}
                >
                  {option.label}
                </span>
              </Button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}

// Export the default options for convenience
export { defaultListFormatOptions };
