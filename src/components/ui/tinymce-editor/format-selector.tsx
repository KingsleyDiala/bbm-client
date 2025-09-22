'use client';

import React from 'react';
import { Select, SelectItem } from '@heroui/react';
import { TbH1, TbH2, TbH3, TbH4, TbH5, TbH6, TbQuote } from 'react-icons/tb';
import { BiParagraph } from 'react-icons/bi';
import { useTranslations } from 'next-intl';

interface FormatSelectorProps {
  editor: any;
  className?: string;
}

export const FormatSelector: React.FC<FormatSelectorProps> = ({
  editor,
  className,
}) => {
  const t = useTranslations('common.editor');
  const [selectedFormat, setSelectedFormat] = React.useState('p');

  const formatOptions = [
    { value: 'p', label: t('formats.paragraph'), icon: BiParagraph },
    { value: 'h1', label: t('formats.heading1'), icon: TbH1 },
    { value: 'h2', label: t('formats.heading2'), icon: TbH2 },
    { value: 'h3', label: t('formats.heading3'), icon: TbH3 },
    { value: 'h4', label: t('formats.heading4'), icon: TbH4 },
    { value: 'h5', label: t('formats.heading5'), icon: TbH5 },
    { value: 'h6', label: t('formats.heading6'), icon: TbH6 },
    { value: 'blockquote', label: t('formats.quote'), icon: TbQuote },
  ];

  React.useEffect(() => {
    if (!editor) return;

    const updateFormat = () => {
      const element = editor.selection.getNode();
      const tagName = element.tagName?.toLowerCase();

      if (formatOptions.some((option) => option.value === tagName)) {
        setSelectedFormat(tagName);
      } else {
        setSelectedFormat('p');
      }
    };

    editor.on('NodeChange', updateFormat);
    editor.on('KeyUp', updateFormat);

    return () => {
      editor.off('NodeChange', updateFormat);
      editor.off('KeyUp', updateFormat);
    };
  }, [editor, formatOptions]);

  const handleFormatChange = (value: string) => {
    if (editor && value) {
      editor.execCommand('FormatBlock', false, value);
      setSelectedFormat(value);
      editor.focus();
    }
  };

  return (
    <Select
      size="sm"
      variant="flat"
      selectedKeys={[selectedFormat]}
      onSelectionChange={(keys) => {
        const value = Array.from(keys)[0] as string;
        handleFormatChange(value);
      }}
      className={className}
      aria-label={t('ariaLabels.selectFormat')}
      placeholder={t('placeholders.format')}
      classNames={{
        trigger:
          'min-h-8 h-8 bg-transparent border-gray-200 dark:border-gray-600',
        value: 'text-sm',
        popoverContent: 'min-w-48',
      }}
      renderValue={() => {
        const item = formatOptions.find((opt) => opt.value === selectedFormat);
        return (
          <div className="flex items-center gap-2">
            {item?.icon && <item.icon size={16} />}
            <span className="text-sm">{item?.label}</span>
          </div>
        );
      }}
    >
      {formatOptions.map((option) => (
        <SelectItem
          key={option.value}
          startContent={<option.icon size={16} />}
          className="text-sm"
        >
          {option.label}
        </SelectItem>
      ))}
    </Select>
  );
};
