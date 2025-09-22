'use client';

import React, { useState } from 'react';
import { Button, Popover, PopoverTrigger, PopoverContent } from '@heroui/react';
import { MdFormatListBulleted } from 'react-icons/md';
import { ChevronDownIcon } from '@heroicons/react/24/outline';
import { useTranslations } from 'next-intl';

interface BulletListSelectorProps {
  editor: any;
  className?: string;
}

export function BulletListSelector({
  editor,
  className,
}: BulletListSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const t = useTranslations('common.editor.lists.bullet');

  const bulletListOptions = [
    {
      label: t('default'),
      command: 'InsertUnorderedList',
      style: 'disc',
      icon: (
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-1">
            <div className="h-1 w-1 rounded-full bg-gray-700 dark:bg-gray-300"></div>
            <div className="h-0.5 w-6 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>
          <div className="flex items-center gap-1">
            <div className="h-1 w-1 rounded-full bg-gray-700 dark:bg-gray-300"></div>
            <div className="h-0.5 w-5 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>
          <div className="flex items-center gap-1">
            <div className="h-1 w-1 rounded-full bg-gray-700 dark:bg-gray-300"></div>
            <div className="h-0.5 w-6 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>
        </div>
      ),
    },
    {
      label: t('circle'),
      command: 'InsertUnorderedList',
      style: 'circle',
      icon: (
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-1">
            <div className="h-1 w-1 rounded-full border border-gray-700 dark:border-gray-300"></div>
            <div className="h-0.5 w-6 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>
          <div className="flex items-center gap-1">
            <div className="h-1 w-1 rounded-full border border-gray-700 dark:border-gray-300"></div>
            <div className="h-0.5 w-5 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>
          <div className="flex items-center gap-1">
            <div className="h-1 w-1 rounded-full border border-gray-700 dark:border-gray-300"></div>
            <div className="h-0.5 w-6 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>
        </div>
      ),
    },
    {
      label: t('square'),
      command: 'InsertUnorderedList',
      style: 'square',
      icon: (
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-1">
            <div className="h-1 w-1 bg-gray-700 dark:bg-gray-300"></div>
            <div className="h-0.5 w-6 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>
          <div className="flex items-center gap-1">
            <div className="h-1 w-1 bg-gray-700 dark:bg-gray-300"></div>
            <div className="h-0.5 w-5 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>
          <div className="flex items-center gap-1">
            <div className="h-1 w-1 bg-gray-700 dark:bg-gray-300"></div>
            <div className="h-0.5 w-6 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>
        </div>
      ),
    },
    {
      label: t('none'),
      command: 'RemoveList',
      style: 'none',
      icon: (
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-1">
            <div className="h-0.5 w-8 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>
          <div className="flex items-center gap-1">
            <div className="h-0.5 w-7 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>
          <div className="flex items-center gap-1">
            <div className="h-0.5 w-8 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>
        </div>
      ),
    },
  ];

  const handleBulletListClick = (style: string) => {
    if (editor) {
      editor.execCommand('InsertUnorderedList');
      // Apply the list style after creating the list
      setTimeout(() => {
        const listElement = editor.dom.getParent(
          editor.selection.getNode(),
          'ul'
        );
        if (listElement) {
          editor.dom.setStyle(listElement, 'list-style-type', style);
        }
      }, 10);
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
          aria-label="Bullet list options"
          endContent={<ChevronDownIcon className="h-3 w-3" />}
        >
          <MdFormatListBulleted className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-2">
        <div className="flex min-w-48 flex-col gap-1">
          {bulletListOptions.map((option, index) => (
            <button
              key={index}
              onClick={() => handleBulletListClick(option.style)}
              className="flex items-center gap-3 rounded px-3 py-2 text-left text-sm transition-colors hover:bg-gray-100 dark:hover:bg-gray-200"
            >
              <div className="flex h-6 w-8 items-center justify-center">
                {option.icon}
              </div>
              <span className="font-medium">{option.label}</span>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
