'use client';

import React from 'react';
import { Popover, PopoverTrigger, PopoverContent, Button } from '@heroui/react';
import { ChevronDown } from 'lucide-react';
import cn from '@/utils/class-names';

export interface TextFormatOption {
  value: string;
  label: string;
  icon: string;
}

export interface TextFormatPopoverProps {
  currentFormat: string;
  options: TextFormatOption[];
  onFormatChange: (format: string) => void;
  className?: string;
  disabled?: boolean;
}

const defaultTextFormatOptions: TextFormatOption[] = [
  { value: 'p', label: 'Paragraph', icon: 'P' },
  { value: 'h1', label: 'Heading 1', icon: 'H1' },
  { value: 'h2', label: 'Heading 2', icon: 'H2' },
  { value: 'h3', label: 'Heading 3', icon: 'H3' },
  { value: 'h4', label: 'Heading 4', icon: 'H4' },
  { value: 'h5', label: 'Heading 5', icon: 'H5' },
  { value: 'h6', label: 'Heading 6', icon: 'H6' },
];

export default function TextFormatPopover({
  currentFormat,
  options = defaultTextFormatOptions,
  onFormatChange,
  className,
  disabled = false,
}: TextFormatPopoverProps) {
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
                className={`justify-start rounded-lg px-3 py-2 text-left ${
                  isActive
                    ? 'bg-gray-100 text-gray-900 dark:bg-gray-200'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
                onPress={() => onFormatChange(option.value)}
                startContent={
                  <p className={cn(isActive && 'text-primary', 'font-[800]')}>
                    {option.icon}
                  </p>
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
export { defaultTextFormatOptions };
