'use client';

import React from 'react';
import { Select, SelectItem } from '@heroui/react';
import { TbLineHeight } from 'react-icons/tb';
import { useTranslations } from 'next-intl';

interface LineHeightSelectorProps {
  editor: any;
  className?: string;
}

const lineHeightOptions = [
  { value: '1', label: '1.0' },
  { value: '1.15', label: '1.15' },
  { value: '1.5', label: '1.5' },
  { value: '2', label: '2.0' },
  { value: '2.5', label: '2.5' },
  { value: '3', label: '3.0' },
];

export function LineHeightSelector({
  editor,
  className,
}: LineHeightSelectorProps) {
  const t = useTranslations('common.editor.placeholders');
  const tAria = useTranslations('common.editor.ariaLabels');
  const handleLineHeightChange = (value: string) => {
    if (editor && value) {
      editor.execCommand(
        'mceInsertContent',
        false,
        `<span style="line-height: ${value};">${
          editor.selection.getContent() || ''
        }</span>`
      );
    }
  };

  return (
    <Select
      size="sm"
      placeholder={t('lineHeight')}
      aria-label={tAria('selectLineHeight')}
      className={className}
      classNames={{
        base: 'w-20',
        trigger: 'h-8 min-h-8',
        value: 'text-xs',
        popoverContent: 'min-w-32',
      }}
      startContent={<TbLineHeight className="h-3 w-3" />}
      onChange={(e) => handleLineHeightChange(e.target.value)}
    >
      {lineHeightOptions.map((option) => (
        <SelectItem key={option.value}>{option.label}</SelectItem>
      ))}
    </Select>
  );
}
