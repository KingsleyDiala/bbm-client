'use client';

import React, { useState } from 'react';
import { Button, Popover, PopoverTrigger, PopoverContent } from '@heroui/react';
import { TbColorPicker } from 'react-icons/tb';
import { useTranslations } from 'next-intl';

interface TextColorSelectorProps {
  editor: any;
  className?: string;
}

export function TextColorSelector({
  editor,
  className,
}: TextColorSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const tColors = useTranslations('common.editor.colors');

  const textColors = [
    { name: tColors('default'), value: 'inherit' },
    { name: tColors('black'), value: '#000000' },
    { name: tColors('darkGray'), value: '#374151' },
    { name: tColors('gray'), value: '#6b7280' },
    { name: tColors('lightGray'), value: '#9ca3af' },
    { name: tColors('white'), value: '#ffffff' },
    { name: tColors('red'), value: '#dc2626' },
    { name: tColors('orange'), value: '#ea580c' },
    { name: tColors('amber'), value: '#d97706' },
    { name: tColors('yellow'), value: '#ca8a04' },
    { name: tColors('lime'), value: '#65a30d' },
    { name: tColors('green'), value: '#16a34a' },
    { name: tColors('emerald'), value: '#059669' },
    { name: tColors('teal'), value: '#0d9488' },
    { name: tColors('cyan'), value: '#0891b2' },
    { name: tColors('sky'), value: '#0284c7' },
    { name: tColors('blue'), value: '#2563eb' },
    { name: tColors('indigo'), value: '#4f46e5' },
    { name: tColors('purple'), value: '#7c3aed' },
    { name: tColors('fuchsia'), value: '#a21caf' },
    { name: tColors('pink'), value: '#db2777' },
    { name: tColors('rose'), value: '#e11d48' },
  ];

  const handleTextColorChange = (color: string) => {
    if (editor) {
      if (color === 'inherit') {
        editor.execCommand('ForeColor', false, '');
      } else {
        editor.execCommand('ForeColor', false, color);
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
          aria-label="Select text color"
        >
          <TbColorPicker className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-3">
        <div className="space-y-2">
          <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
            Text Color
          </p>
          <div className="grid grid-cols-6 gap-2">
            {textColors.map((color) => (
              <button
                key={color.value}
                onClick={() => handleTextColorChange(color.value)}
                className="flex h-6 w-6 items-center justify-center rounded border border-gray-300 transition-transform hover:scale-110 dark:border-gray-600"
                style={{
                  backgroundColor:
                    color.value === 'inherit' ? '#ffffff' : color.value,
                }}
                title={color.name}
              >
                {color.value === 'inherit' && (
                  <span className="text-xs font-bold text-black">A</span>
                )}
              </button>
            ))}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
