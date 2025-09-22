'use client';

import React, { useState } from 'react';
import { Button, Popover, PopoverTrigger, PopoverContent } from '@heroui/react';
import { MdFormatAlignLeft } from 'react-icons/md';
import { ChevronDownIcon } from '@heroicons/react/24/outline';
import { useTranslations } from 'next-intl';

interface AlignmentSelectorProps {
  editor: any;
  className?: string;
}

export function AlignmentSelector({
  editor,
  className,
}: AlignmentSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const t = useTranslations('common.editor.alignment');

  const alignmentOptions = [
    {
      icon: (
        <div className="flex w-6 flex-col gap-0.5">
          <div className="h-0.5 w-5 rounded bg-gray-700 dark:bg-gray-300"></div>
          <div className="h-0.5 w-4 rounded bg-gray-700 dark:bg-gray-300"></div>
          <div className="h-0.5 w-5 rounded bg-gray-700 dark:bg-gray-300"></div>
        </div>
      ),
      command: 'JustifyLeft',
      label: t('left'),
      shortcut: 'Ctrl+Shift+L',
    },
    {
      icon: (
        <div className="flex w-6 flex-col items-center gap-0.5">
          <div className="h-0.5 w-5 rounded bg-gray-700 dark:bg-gray-300"></div>
          <div className="h-0.5 w-4 rounded bg-gray-700 dark:bg-gray-300"></div>
          <div className="h-0.5 w-5 rounded bg-gray-700 dark:bg-gray-300"></div>
        </div>
      ),
      command: 'JustifyCenter',
      label: t('center'),
      shortcut: 'Ctrl+Shift+E',
    },
    {
      icon: (
        <div className="flex w-6 flex-col items-end gap-0.5">
          <div className="h-0.5 w-5 rounded bg-gray-700 dark:bg-gray-300"></div>
          <div className="h-0.5 w-4 rounded bg-gray-700 dark:bg-gray-300"></div>
          <div className="h-0.5 w-5 rounded bg-gray-700 dark:bg-gray-300"></div>
        </div>
      ),
      command: 'JustifyRight',
      label: t('right'),
      shortcut: 'Ctrl+Shift+R',
    },
    {
      icon: (
        <div className="flex w-6 flex-col gap-0.5">
          <div className="h-0.5 w-6 rounded bg-gray-700 dark:bg-gray-300"></div>
          <div className="h-0.5 w-6 rounded bg-gray-700 dark:bg-gray-300"></div>
          <div className="h-0.5 w-6 rounded bg-gray-700 dark:bg-gray-300"></div>
        </div>
      ),
      command: 'JustifyFull',
      label: t('justify'),
      shortcut: 'Ctrl+Shift+J',
    },
  ];

  const handleAlignmentClick = (command: string) => {
    if (editor) {
      editor.execCommand(command);
      setIsOpen(false);
    }
  };

  return (
    <Popover isOpen={isOpen} onOpenChange={setIsOpen} placement="bottom">
      <PopoverTrigger>
        <Button
          size="sm"
          variant="light"
          className={className}
          aria-label="Text alignment options"
          endContent={<ChevronDownIcon className="h-3 w-3" />}
        >
          <MdFormatAlignLeft className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-2">
        <div className="flex min-w-48 flex-col gap-1">
          {alignmentOptions.map((option, index) => (
            <button
              key={index}
              onClick={() => handleAlignmentClick(option.command)}
              className="flex items-center gap-3 rounded px-3 py-2 text-left text-sm transition-colors hover:bg-gray-100 "
            >
              <div className="flex h-5 w-8 items-center justify-center">
                {option.icon}
              </div>
              <div className="flex flex-1 flex-col">
                <span className="font-medium">{option.label}</span>
                <span className="text-xs text-gray-500">{option.shortcut}</span>
              </div>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
