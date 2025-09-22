'use client';

import React, { useState } from 'react';
import { Button, Popover, PopoverTrigger, PopoverContent } from '@heroui/react';
import { TbPalette } from 'react-icons/tb';

interface BackgroundColorSelectorProps {
  editor: any;
  className?: string;
}

const backgroundColors = [
  { name: 'Default', value: 'transparent' },
  { name: 'White', value: '#ffffff' },
  { name: 'Light Gray', value: '#f3f4f6' },
  { name: 'Gray', value: '#d1d5db' },
  { name: 'Dark Gray', value: '#6b7280' },
  { name: 'Black', value: '#000000' },
  { name: 'Red', value: '#ef4444' },
  { name: 'Orange', value: '#f97316' },
  { name: 'Yellow', value: '#eab308' },
  { name: 'Green', value: '#22c55e' },
  { name: 'Blue', value: '#3b82f6' },
  { name: 'Indigo', value: '#6366f1' },
  { name: 'Purple', value: '#a855f7' },
  { name: 'Pink', value: '#ec4899' },
  { name: 'Light Red', value: '#fecaca' },
  { name: 'Light Orange', value: '#fed7aa' },
  { name: 'Light Yellow', value: '#fef3c7' },
  { name: 'Light Green', value: '#bbf7d0' },
  { name: 'Light Blue', value: '#bfdbfe' },
  { name: 'Light Indigo', value: '#c7d2fe' },
  { name: 'Light Purple', value: '#ddd6fe' },
  { name: 'Light Pink', value: '#f9a8d4' },
];

export function BackgroundColorSelector({
  editor,
  className,
}: BackgroundColorSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleBackgroundColorChange = (color: string) => {
    if (editor) {
      const content = editor.selection.getContent();
      if (content) {
        editor.execCommand(
          'mceInsertContent',
          false,
          `<span style="background-color: ${color};">${content}</span>`
        );
      } else {
        editor.execCommand('HiliteColor', false, color);
      }
      setIsOpen(false);
    }
  };

  return (
    <Popover isOpen={isOpen} onOpenChange={setIsOpen} placement="bottom">
      <PopoverTrigger>
        <Button
          size="sm"
          variant="light"
          isIconOnly
          className={className}
          aria-label="Select background color"
        >
          <TbPalette className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-3">
        <div className="space-y-2">
          <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
            Background Color
          </p>
          <div className="grid grid-cols-6 gap-2">
            {backgroundColors.map((color) => (
              <button
                key={color.value}
                onClick={() => handleBackgroundColorChange(color.value)}
                className="h-6 w-6 rounded border border-gray-300 transition-transform hover:scale-110 dark:border-gray-600"
                style={{
                  backgroundColor:
                    color.value === 'transparent' ? '#ffffff' : color.value,
                }}
                title={color.name}
              >
                {color.value === 'transparent' && (
                  <div className="h-full w-full rounded border border-red-500"></div>
                )}
              </button>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
