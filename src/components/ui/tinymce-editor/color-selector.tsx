'use client';

import React from 'react';
import { Button, Popover, PopoverTrigger, PopoverContent } from '@heroui/react';
import { TbPalette, TbHighlight } from 'react-icons/tb';

interface ColorSelectorProps {
  editor: any;
  type: 'text' | 'background';
  className?: string;
}

const colorOptions = [
  '#000000',
  '#333333',
  '#666666',
  '#999999',
  '#CCCCCC',
  '#FFFFFF',
  '#FF0000',
  '#FF6600',
  '#FFCC00',
  '#00FF00',
  '#0066FF',
  '#6600FF',
  '#FF3366',
  '#FF9900',
  '#FFFF00',
  '#66FF66',
  '#3399FF',
  '#9966FF',
  '#CC0000',
  '#CC6600',
  '#CCCC00',
  '#00CC00',
  '#0066CC',
  '#6600CC',
  '#990000',
  '#996600',
  '#999900',
  '#009900',
  '#006699',
  '#660099',
];

export const ColorSelector: React.FC<ColorSelectorProps> = ({
  editor,
  type,
  className,
}) => {
  const [currentColor, setCurrentColor] = React.useState('#000000');
  const [isOpen, setIsOpen] = React.useState(false);

  React.useEffect(() => {
    if (!editor) return;

    const updateColor = () => {
      if (type === 'text') {
        const color = editor.queryCommandValue('ForeColor');
        if (color) setCurrentColor(color);
      } else {
        const color = editor.queryCommandValue('BackColor');
        if (color) setCurrentColor(color);
      }
    };

    editor.on('NodeChange', updateColor);
    editor.on('KeyUp', updateColor);

    return () => {
      editor.off('NodeChange', updateColor);
      editor.off('KeyUp', updateColor);
    };
  }, [editor, type]);

  const handleColorChange = (color: string) => {
    if (type === 'text') {
      editor.execCommand('ForeColor', false, color);
    } else {
      editor.execCommand('BackColor', false, color);
    }
    setCurrentColor(color);
    setIsOpen(false);
    editor.focus();
  };

  const Icon = type === 'text' ? TbPalette : TbHighlight;
  const tooltip = type === 'text' ? 'Text Color' : 'Background Color';

  return (
    <Popover isOpen={isOpen} onOpenChange={setIsOpen} placement="bottom">
      <PopoverTrigger>
        <Button
          isIconOnly
          size="sm"
          variant="light"
          className={`h-8 min-w-8 shrink-0 rounded-md transition-all duration-200 hover:bg-gray-100 ${className}`}
          title={tooltip}
        >
          <div className="relative">
            <Icon size={16} />
            <div
              className="absolute bottom-0 left-0 right-0 h-1 rounded-sm"
              style={{ backgroundColor: currentColor }}
            />
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="p-3">
        <div className="grid grid-cols-6 gap-1">
          {colorOptions.map((color) => (
            <button
              key={color}
              className="h-6 w-6 rounded border border-gray-300 transition-transform hover:scale-110"
              style={{ backgroundColor: color }}
              onClick={() => handleColorChange(color)}
              title={color}
            />
          ))}
        </div>
        <div className="mt-3 flex items-center gap-2">
          <input
            type="color"
            value={currentColor}
            onChange={(e) => handleColorChange(e.target.value)}
            className="h-8 w-8 rounded border border-gray-300"
          />
          <span className="text-sm text-gray-600">{currentColor}</span>
        </div>
      </PopoverContent>
    </Popover>
  );
};
