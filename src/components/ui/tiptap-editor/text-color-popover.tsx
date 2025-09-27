'use client';

import React from 'react';
import { Popover, PopoverTrigger, PopoverContent, Button } from '@heroui/react';
import { ChevronDown, Palette } from 'lucide-react';

export interface TextColorOption {
  value: string;
  label: string;
  color: string;
}

export interface TextColorPopoverProps {
  onColorChange: (color: string) => void;
  className?: string;
  disabled?: boolean;
  isActive?: boolean;
}

const defaultTextColorOptions: TextColorOption[] = [
  { value: 'black', label: 'Black', color: '#000000' },
  { value: 'red', label: 'Red', color: '#ef4444' },
  { value: 'blue', label: 'Blue', color: '#3b82f6' },
  { value: 'green', label: 'Green', color: '#10b981' },
  { value: 'purple', label: 'Purple', color: '#8b5cf6' },
  { value: 'orange', label: 'Orange', color: '#f97316' },
];

export default function TextColorPopover({
  onColorChange,
  className,
  disabled = false,
  isActive = false,
}: TextColorPopoverProps) {
  return (
    <Popover placement="bottom-start">
      <PopoverTrigger>
        <Button
          variant="ghost"
          size="sm"
          isDisabled={disabled}
          className={`${className} ${isActive ? 'is-active' : ''}`}
          endContent={<ChevronDown size={3} />}
          isIconOnly
        >
          <Palette />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="rounded-xl p-2">
        <div className="flex gap-1">
          {defaultTextColorOptions.map((option) => (
            <button
              key={option.value}
              className="h-6 w-6 rounded-full border border-gray-200 transition-transform hover:scale-110"
              style={{ backgroundColor: option.color }}
              onClick={() => onColorChange(option.color)}
              title={option.label}
            />
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}

// Export the default options for convenience
export { defaultTextColorOptions };
