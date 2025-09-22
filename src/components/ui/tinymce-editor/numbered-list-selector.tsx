'use client';

import React, { useState } from 'react';
import { Button, Popover, PopoverTrigger, PopoverContent } from '@heroui/react';
import { MdFormatListNumbered } from 'react-icons/md';
import { ChevronDownIcon } from '@heroicons/react/24/outline';
import { useTranslations } from 'next-intl';

interface NumberedListSelectorProps {
  editor: any;
  className?: string;
}

export function NumberedListSelector({
  editor,
  className,
}: NumberedListSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const t = useTranslations('common.editor.lists.numbered');

  const numberedListOptions = [
    {
      label: t('numbers'),
      command: 'InsertOrderedList',
      style: 'decimal',
      icon: (
        <div className="relative flex flex-col">
          <div className="flex items-center gap-1">
            <span className="w-2 text-[10px]  text-blue-600 dark:text-blue-400">
              1.
            </span>
            <div className="h-0.5 w-6 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 text-[10px]  text-blue-600 dark:text-blue-400">
              2.
            </span>
            <div className="h-0.5 w-5 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 text-[10px]  text-blue-600 dark:text-blue-400">
              3.
            </span>
            <div className="h-0.5 w-6 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>
        </div>
      ),
    },
    {
      label: t('letters'),
      command: 'InsertOrderedList',
      style: 'lower-alpha',
      icon: (
        <div className="relative flex flex-col">
          <div className="flex items-center gap-1">
            <span className="w-2 text-[10px] text-green-600 dark:text-green-400">
              a.
            </span>
            <div className="h-0.5 w-6 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 text-[10px] text-green-600 dark:text-green-400">
              b.
            </span>
            <div className="h-0.5 w-5 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 text-[10px] text-green-600 dark:text-green-400">
              c.
            </span>
            <div className="h-0.5 w-6 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>
        </div>
      ),
    },
    {
      label: t('lettersUpper'),
      command: 'InsertOrderedList',
      style: 'upper-alpha',
      icon: (
        <div className="relative flex flex-col">
          <div className="flex items-center gap-1">
            <span className="w-2 text-[10px] text-purple-600 dark:text-purple-400">
              A.
            </span>
            <div className="h-0.5 w-6 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 text-[10px] text-purple-600 dark:text-purple-400">
              B.
            </span>
            <div className="h-0.5 w-5 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 text-[10px] text-purple-600 dark:text-purple-400">
              C.
            </span>
            <div className="h-0.5 w-6 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>
        </div>
      ),
    },
    {
      label: t('roman'),
      command: 'InsertOrderedList',
      style: 'lower-roman',
      icon: (
        <div className="relative flex flex-col">
          <div className="flex items-center gap-1">
            <span className="w-2 text-[10px] text-orange-600 dark:text-orange-400">
              i.
            </span>
            <div className="h-0.5 w-6 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 text-[10px] text-orange-600 dark:text-orange-400">
              ii.
            </span>
            <div className="h-0.5 w-5 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 text-[10px] text-orange-600 dark:text-orange-400">
              iii.
            </span>
            <div className="h-0.5 w-6 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>
        </div>
      ),
    },
    {
      label: t('romanUpper'),
      command: 'InsertOrderedList',
      style: 'upper-roman',
      icon: (
        <div className="relative flex flex-col">
          <div className="flex items-center gap-1">
            <span className="w-2 text-[10px] text-red-600 dark:text-red-400">
              I.
            </span>
            <div className="h-0.5 w-6 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 text-[10px] text-red-600 dark:text-red-400">
              II.
            </span>
            <div className="h-0.5 w-5 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-2 text-[10px] text-red-600 dark:text-red-400">
              III.
            </span>
            <div className="h-0.5 w-6 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>
        </div>
      ),
    },
    {
      label: t('leadingZero'),
      command: 'InsertOrderedList',
      style: 'decimal-leading-zero',
      icon: (
        <div className="relative flex flex-col">
          <div className="flex items-center gap-1">
            <span className="w-3 text-[10px] text-teal-600 dark:text-teal-400">
              01.
            </span>
            <div className="h-0.5 w-5 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-3 text-[10px] text-teal-600 dark:text-teal-400">
              02.
            </span>
            <div className="h-0.5 w-4 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>
          <div className="flex items-center gap-1">
            <span className="w-3 text-[10px] text-teal-600 dark:text-teal-400">
              03.
            </span>
            <div className="h-0.5 w-5 rounded bg-gray-300 dark:bg-gray-600"></div>
          </div>
        </div>
      ),
    },
  ];

  const handleNumberedListClick = (style: string) => {
    if (editor) {
      editor.execCommand('InsertOrderedList');
      // Apply the list style after creating the list
      setTimeout(() => {
        const listElement = editor.dom.getParent(
          editor.selection.getNode(),
          'ol'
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
          aria-label="Numbered list options"
          endContent={<ChevronDownIcon className="h-3 w-3" />}
        >
          <MdFormatListNumbered className="h-4 w-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-2">
        <div className="flex min-w-56 flex-col gap-2">
          {numberedListOptions.map((option, index) => (
            <button
              key={index}
              onClick={() => handleNumberedListClick(option.style)}
              className="flex items-center gap-3 rounded px-3 py-4 text-left text-sm transition-colors hover:bg-gray-100 dark:hover:bg-gray-200"
            >
              <div className="flex h-3 w-8 items-center justify-center">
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
