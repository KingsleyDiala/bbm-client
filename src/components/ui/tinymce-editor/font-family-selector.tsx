'use client';

import React from 'react';
import { Select, SelectItem } from '@heroui/react';
import { TbTypography } from 'react-icons/tb';
import { useTranslations } from 'next-intl';

interface FontFamilySelectorProps {
  editor: any;
  className?: string;
}

export const FontFamilySelector: React.FC<FontFamilySelectorProps> = ({
  editor,
  className,
}) => {
  const [selectedFont, setSelectedFont] = React.useState('default');
  const t = useTranslations('common.editor.placeholders');
  const tFonts = useTranslations('common.editor.fontFamilies');
  const tAria = useTranslations('common.editor.ariaLabels');

  const fontFamilyOptions = [
    { value: 'default', label: tFonts('default') },
    { value: 'Arial, sans-serif', label: 'Arial' },
    { value: 'Georgia, serif', label: 'Georgia' },
    { value: 'Times New Roman, serif', label: 'Times New Roman' },
    { value: 'Helvetica, sans-serif', label: 'Helvetica' },
    { value: 'Courier New, monospace', label: 'Courier New' },
    { value: 'Verdana, sans-serif', label: 'Verdana' },
    { value: 'Trebuchet MS, sans-serif', label: 'Trebuchet MS' },
    { value: 'Impact, sans-serif', label: 'Impact' },
    { value: 'Comic Sans MS, cursive', label: 'Comic Sans MS' },
  ];

  React.useEffect(() => {
    if (!editor) return;

    const updateFont = () => {
      const fontFamily = editor.queryCommandValue('FontName');
      if (fontFamily) {
        const matchingOption = fontFamilyOptions.find((option) =>
          fontFamily.includes(option.value.split(',')[0])
        );
        setSelectedFont(matchingOption?.value || 'default');
      } else {
        setSelectedFont('default');
      }
    };

    editor.on('NodeChange', updateFont);
    editor.on('KeyUp', updateFont);

    return () => {
      editor.off('NodeChange', updateFont);
      editor.off('KeyUp', updateFont);
    };
  }, [editor]);

  const handleFontChange = (value: string) => {
    if (value === 'default') {
      editor.execCommand('RemoveFormat');
    } else {
      editor.execCommand('FontName', false, value);
    }
    setSelectedFont(value);
    editor.focus();
  };

  return (
    <Select
      size="sm"
      selectedKeys={[selectedFont]}
      onSelectionChange={(keys) => {
        const value = Array.from(keys)[0] as string;
        if (value) handleFontChange(value);
      }}
      className={className}
      placeholder={t('fontFamily')}
      startContent={<TbTypography size={16} />}
      aria-label={tAria('selectFontFamily')}
    >
      {fontFamilyOptions.map((option) => (
        <SelectItem key={option.value}>{option.label}</SelectItem>
      ))}
    </Select>
  );
};
