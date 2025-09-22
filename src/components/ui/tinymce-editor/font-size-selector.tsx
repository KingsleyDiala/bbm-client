'use client';

import React from 'react';
import { Select, SelectItem } from '@heroui/react';
import { TbLetterA } from 'react-icons/tb';
import { useTranslations } from 'next-intl';

interface FontSizeSelectorProps {
  editor: any;
  className?: string;
}

const fontSizeOptions = [
  { value: '8px', label: '8px' },
  { value: '10px', label: '10px' },
  { value: '12px', label: '12px' },
  { value: '14px', label: '14px' },
  { value: '16px', label: '16px' },
  { value: '18px', label: '18px' },
  { value: '20px', label: '20px' },
  { value: '24px', label: '24px' },
  { value: '28px', label: '28px' },
  { value: '32px', label: '32px' },
  { value: '36px', label: '36px' },
  { value: '48px', label: '48px' },
  { value: '72px', label: '72px' },
];

export const FontSizeSelector: React.FC<FontSizeSelectorProps> = ({
  editor,
  className,
}) => {
  const [selectedSize, setSelectedSize] = React.useState('14px');
  const t = useTranslations('common.editor.placeholders');
  const tAria = useTranslations('common.editor.ariaLabels');

  React.useEffect(() => {
    if (!editor) return;

    const updateSize = () => {
      const fontSize = editor.queryCommandValue('FontSize');
      if (fontSize) {
        // TinyMCE returns font sizes as numbers (1-7), convert to pixels
        const sizeMap: { [key: string]: string } = {
          '1': '8px',
          '2': '10px',
          '3': '12px',
          '4': '14px',
          '5': '18px',
          '6': '24px',
          '7': '36px',
        };
        setSelectedSize(sizeMap[fontSize] || '14px');
      } else {
        setSelectedSize('14px');
      }
    };

    editor.on('NodeChange', updateSize);
    editor.on('KeyUp', updateSize);

    return () => {
      editor.off('NodeChange', updateSize);
      editor.off('KeyUp', updateSize);
    };
  }, [editor]);

  const handleSizeChange = (value: string) => {
    editor.execCommand('FontSize', false, value);
    setSelectedSize(value);
    editor.focus();
  };

  return (
    <Select
      size="sm"
      selectedKeys={[selectedSize]}
      onSelectionChange={(keys) => {
        const value = Array.from(keys)[0] as string;
        if (value) handleSizeChange(value);
      }}
      className={className}
      placeholder={t('fontSize')}
      startContent={<TbLetterA size={16} />}
      aria-label={tAria('selectFontSize')}
    >
      {fontSizeOptions.map((option) => (
        <SelectItem key={option.value}>{option.label}</SelectItem>
      ))}
    </Select>
  );
};
