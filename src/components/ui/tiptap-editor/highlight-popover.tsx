'use client';

import React from 'react';
import { Popover, PopoverTrigger, PopoverContent, Button } from '@heroui/react';
import { ChevronDown, Highlighter, X } from 'lucide-react';

export interface HighlightOption {
  value: string;
  label: string;
  color: string;
}

export interface HighlightPopoverProps {
  onHighlightChange: (color: string | null) => void;
  className?: string;
  disabled?: boolean;
  isActive?: boolean;
}

const defaultHighlightOptions: HighlightOption[] = [
  { value: 'yellow', label: 'Yellow', color: '#fbbf24' },
  { value: 'green', label: 'Green', color: '#10b981' },
  { value: 'blue', label: 'Blue', color: '#3b82f6' },
  { value: 'red', label: 'Red', color: '#ef4444' },
  { value: 'purple', label: 'Purple', color: '#8b5cf6' },
];

export default function HighlightPopover({
  onHighlightChange,
  className,
  disabled = false,
  isActive = false,
}: HighlightPopoverProps) {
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
          <Highlighter />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="rounded-xl p-2">
        <div className="flex gap-2">
          {defaultHighlightOptions.map((option) => (
            <button
              key={option.value}
              className="h-7 w-7 rounded-full border border-gray-200 transition-transform hover:scale-110"
              style={{ backgroundColor: option.color }}
              onClick={() => onHighlightChange(option.color)}
              title={option.label}
            />
          ))}

          {/* Remove highlight option */}
          <button
            className="flex h-7 w-7 items-center justify-center rounded-full border border-gray-300 bg-gray-30 transition-transform hover:scale-110"
            onClick={() => onHighlightChange(null)}
            title="Remove Highlight"
          >
            <X size={12} />
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}

// Export the default options for convenience
export { defaultHighlightOptions };
