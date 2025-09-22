'use client';

import React from 'react';
import { 
  TbBold, 
  TbItalic, 
  TbUnderline, 
  TbStrikethrough,
  TbAlignLeft,
  TbAlignCenter,
  TbAlignRight,
  TbAlignJustified,
  TbList,
  TbListNumbers,
  TbLink,
  TbUnlink,
  TbTable,
  TbPhoto,
  TbCode,
  TbArrowBack,
  TbArrowForward,
  TbPalette,
  TbHighlight,
  TbIndentIncrease,
  TbIndentDecrease,
} from 'react-icons/tb';
import { Button } from '@heroui/react';
import cn from '@/utils/class-names';

interface ToolbarProps {
  editor: any;
  enableBasicFormatting?: boolean;
  enableAlignment?: boolean;
  enableLists?: boolean;
  enableLinks?: boolean;
  enableTables?: boolean;
  enableColors?: boolean;
  enableMedia?: boolean;
  className?: string;
}

interface ToolbarButtonProps {
  icon: React.ReactNode;
  onClick: () => void;
  isActive?: boolean;
  disabled?: boolean;
  tooltip?: string;
}

const ToolbarButton: React.FC<ToolbarButtonProps> = ({
  icon,
  onClick,
  isActive = false,
  disabled = false,
  tooltip
}) => {
  return (
    <Button
      isIconOnly
      size="sm"
      variant={isActive ? 'solid' : 'light'}
      color={isActive ? 'primary' : 'default'}
      onPress={onClick}
      disabled={disabled}
      className={cn(
        'min-w-8 h-8 rounded-md transition-all duration-200',
        'hover:bg-gray-100 dark:hover:bg-gray-800',
        isActive && 'bg-primary text-white hover:bg-primary/90',
        disabled && 'opacity-50 cursor-not-allowed'
      )}
      title={tooltip}
    >
      {icon}
    </Button>
  );
};

const ToolbarDivider = () => (
  <div className="w-px h-6 bg-gray-200 dark:bg-gray-600 mx-1" />
);

export const CustomToolbar: React.FC<ToolbarProps> = ({
  editor,
  enableBasicFormatting = true,
  enableAlignment = true,
  enableLists = true,
  enableLinks = true,
  enableTables = false,
  enableColors = false,
  enableMedia = false,
  className,
}) => {
  const [activeStates, setActiveStates] = React.useState({
    bold: false,
    italic: false,
    underline: false,
    strikethrough: false,
    alignleft: false,
    aligncenter: false,
    alignright: false,
    alignjustify: false,
    numlist: false,
    bullist: false,
  });

  // Update active states based on cursor position
  React.useEffect(() => {
    if (!editor) return;

    const updateStates = () => {
      setActiveStates({
        bold: editor.formatter.match('bold'),
        italic: editor.formatter.match('italic'),
        underline: editor.formatter.match('underline'),
        strikethrough: editor.formatter.match('strikethrough'),
        alignleft: editor.formatter.match('alignleft'),
        aligncenter: editor.formatter.match('aligncenter'),
        alignright: editor.formatter.match('alignright'),
        alignjustify: editor.formatter.match('alignjustify'),
        numlist: editor.formatter.match('numlist'),
        bullist: editor.formatter.match('bullist'),
      });
    };

    editor.on('NodeChange', updateStates);
    editor.on('KeyUp', updateStates);

    return () => {
      editor.off('NodeChange', updateStates);
      editor.off('KeyUp', updateStates);
    };
  }, [editor]);

  const executeCommand = (command: string, value?: any) => {
    if (editor) {
      editor.execCommand(command, false, value);
      editor.focus();
    }
  };

  return (
    <div className={cn(
      'flex items-center gap-1 p-3 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700',
      'rounded-t-md overflow-x-auto',
      className
    )}>
      {/* History */}
      <ToolbarButton
        icon={<TbArrowBack size={16} />}
        onClick={() => executeCommand('Undo')}
        tooltip="Undo"
      />
      <ToolbarButton
        icon={<TbArrowForward size={16} />}
        onClick={() => executeCommand('Redo')}
        tooltip="Redo"
      />

      {enableBasicFormatting && (
        <>
          <ToolbarDivider />
          <ToolbarButton
            icon={<TbBold size={16} />}
            onClick={() => executeCommand('Bold')}
            isActive={activeStates.bold}
            tooltip="Bold"
          />
          <ToolbarButton
            icon={<TbItalic size={16} />}
            onClick={() => executeCommand('Italic')}
            isActive={activeStates.italic}
            tooltip="Italic"
          />
          <ToolbarButton
            icon={<TbUnderline size={16} />}
            onClick={() => executeCommand('Underline')}
            isActive={activeStates.underline}
            tooltip="Underline"
          />
          <ToolbarButton
            icon={<TbStrikethrough size={16} />}
            onClick={() => executeCommand('Strikethrough')}
            isActive={activeStates.strikethrough}
            tooltip="Strikethrough"
          />
        </>
      )}

      {enableColors && (
        <>
          <ToolbarDivider />
          <ToolbarButton
            icon={<TbPalette size={16} />}
            onClick={() => executeCommand('ForeColor', '#000000')}
            tooltip="Text Color"
          />
          <ToolbarButton
            icon={<TbHighlight size={16} />}
            onClick={() => executeCommand('HiliteColor', '#ffff00')}
            tooltip="Highlight"
          />
        </>
      )}

      {enableAlignment && (
        <>
          <ToolbarDivider />
          <ToolbarButton
            icon={<TbAlignLeft size={16} />}
            onClick={() => executeCommand('JustifyLeft')}
            isActive={activeStates.alignleft}
            tooltip="Align Left"
          />
          <ToolbarButton
            icon={<TbAlignCenter size={16} />}
            onClick={() => executeCommand('JustifyCenter')}
            isActive={activeStates.aligncenter}
            tooltip="Align Center"
          />
          <ToolbarButton
            icon={<TbAlignRight size={16} />}
            onClick={() => executeCommand('JustifyRight')}
            isActive={activeStates.alignright}
            tooltip="Align Right"
          />
          <ToolbarButton
            icon={<TbAlignJustified size={16} />}
            onClick={() => executeCommand('JustifyFull')}
            isActive={activeStates.alignjustify}
            tooltip="Justify"
          />
        </>
      )}

      {enableLists && (
        <>
          <ToolbarDivider />
          <ToolbarButton
            icon={<TbIndentDecrease size={16} />}
            onClick={() => executeCommand('Outdent')}
            tooltip="Decrease Indent"
          />
          <ToolbarButton
            icon={<TbIndentIncrease size={16} />}
            onClick={() => executeCommand('Indent')}
            tooltip="Increase Indent"
          />
          <ToolbarButton
            icon={<TbList size={16} />}
            onClick={() => executeCommand('InsertUnorderedList')}
            isActive={activeStates.bullist}
            tooltip="Bullet List"
          />
          <ToolbarButton
            icon={<TbListNumbers size={16} />}
            onClick={() => executeCommand('InsertOrderedList')}
            isActive={activeStates.numlist}
            tooltip="Numbered List"
          />
        </>
      )}

      {enableLinks && (
        <>
          <ToolbarDivider />
          <ToolbarButton
            icon={<TbLink size={16} />}
            onClick={() => {
              const url = prompt('Enter URL:');
              if (url) executeCommand('mceInsertLink', { href: url });
            }}
            tooltip="Insert Link"
          />
          <ToolbarButton
            icon={<TbUnlink size={16} />}
            onClick={() => executeCommand('Unlink')}
            tooltip="Remove Link"
          />
        </>
      )}

      {enableTables && (
        <>
          <ToolbarDivider />
          <ToolbarButton
            icon={<TbTable size={16} />}
            onClick={() => executeCommand('mceInsertTable', { rows: 2, columns: 2 })}
            tooltip="Insert Table"
          />
        </>
      )}

      {enableMedia && (
        <>
          <ToolbarDivider />
          <ToolbarButton
            icon={<TbPhoto size={16} />}
            onClick={() => executeCommand('mceImage')}
            tooltip="Insert Image"
          />
        </>
      )}

      <ToolbarDivider />
      <ToolbarButton
        icon={<TbCode size={16} />}
        onClick={() => executeCommand('mceCodeEditor')}
        tooltip="Source Code"
      />
    </div>
  );
};
