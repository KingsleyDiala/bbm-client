'use client';

import React from 'react';
import { useTranslations } from 'next-intl';
import {
  TbBold,
  TbItalic,
  TbUnderline,
  TbStrikethrough,
  TbLink,
  TbUnlink,
  TbArrowBack,
  TbArrowForward,
  TbChevronDown,
  TbChevronUp,
  TbIndentIncrease,
  TbIndentDecrease,
  TbTable,
  TbPhoto,
  TbCode,
  TbQuote,
  TbSeparator,
  TbSearch,
  TbEye,
  TbHelp,
  TbMaximize,
  TbClearFormatting,
  TbSubscript,
  TbSuperscript,
  TbCalendar,
  TbAnchor,
  TbTextDirectionLtr,
  TbTextDirectionRtl,
  TbPrinter,
  TbDeviceFloppy,
  TbPageBreak,
} from 'react-icons/tb';
import { Button } from '@heroui/react';
import { FormatSelector } from './format-selector';
import { FontFamilySelector } from './font-family-selector';
import { FontSizeSelector } from './font-size-selector';
import { ColorSelector } from './color-selector';
import { LineHeightSelector } from './line-height-selector';
import { EmojiSelector } from './emoji-selector';
import { BackgroundColorSelector } from './background-color-selector';
import { TextColorSelector } from './text-color-selector';
import { AlignmentSelector } from './alignment-selector';
import { BulletListSelector } from './bullet-list-selector';
import { NumberedListSelector } from './numbered-list-selector';
import { useMedia } from '@/hooks/use-media';
import cn from '@/utils/class-names';

interface CollapsibleToolbarProps {
  editor: any;
  enableBasicFormatting?: boolean;
  enableAlignment?: boolean;
  enableLists?: boolean;
  enableLinks?: boolean;
  enableTables?: boolean;
  enableColors?: boolean;
  enableMedia?: boolean;
  className?: string;
  onSave?: (content: string) => void;
  isContentEmpty?: boolean;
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
  tooltip,
}) => {
  const isMobile = useMedia('(max-width: 639px)');

  return (
    <Button
      isIconOnly
      size="sm"
      variant={isActive ? 'solid' : 'light'}
      color={isActive ? 'primary' : 'default'}
      onPress={onClick}
      disabled={disabled}
      className={cn(
        'shrink-0 rounded-md transition-all duration-200',
        'hover:bg-gray-100 ',
        isMobile ? 'h-7 w-4' : 'h-8 w-4',
        isActive && 'bg-primary text-white hover:bg-primary/90',
        disabled && 'cursor-not-allowed opacity-50'
      )}
      title={tooltip}
    >
      <span className={isMobile ? 'text-sm' : 'text-base'}>{icon}</span>
    </Button>
  );
};

const ToolbarDivider = () => <div className="mx-1 h-6 w-px bg-gray-200" />;

export const CollapsibleToolbar: React.FC<CollapsibleToolbarProps> = ({
  editor,
  enableBasicFormatting = true,
  enableAlignment = true,
  enableLists = true,
  enableLinks = true,
  enableTables = true,
  enableColors = true,
  enableMedia = false,
  className,
  onSave,
  isContentEmpty = false,
}) => {
  const t = useTranslations('common.editor.toolbar');
  const [isExpanded, setIsExpanded] = React.useState(false);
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
    subscript: false,
    superscript: false,
  });

  // Media queries for responsive behavior
  const isMobile = useMedia('(max-width: 639px)');
  const isTablet = useMedia('(min-width: 640px) and (max-width: 1023px)');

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
        subscript: editor.formatter.match('subscript'),
        superscript: editor.formatter.match('superscript'),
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
    <div
      className={cn(
        'overflow-hidden rounded-t-md border-b border-gray-200 bg-gray-50 ',
        className
      )}
    >
      {/* Primary Toolbar - Responsive Layout */}
      <div className="flex flex-wrap items-center justify-between gap-1 p-2 lg:p-3">
        {/* Left Section - Essential Tools Only */}
        <div className="flex flex-wrap items-center gap-1">
          {/* History Tools */}
          <ToolbarButton
            icon={<TbArrowBack size={16} />}
            onClick={() => executeCommand('Undo')}
            tooltip={t('undo')}
          />
          <ToolbarButton
            icon={<TbArrowForward size={16} />}
            onClick={() => executeCommand('Redo')}
            tooltip={t('redo')}
          />

          <ToolbarDivider />

          {/* Format Selector */}
          <FormatSelector
            editor={editor}
            className={cn(
              'mr-2',
              isMobile ? 'w-28' : isTablet ? 'w-36' : 'w-40'
            )}
          />

          {/* Basic Formatting - Core Tools Only */}
          {enableBasicFormatting && (
            <>
              <ToolbarDivider />
              <ToolbarButton
                icon={<TbBold size={16} />}
                onClick={() => executeCommand('Bold')}
                isActive={activeStates.bold}
                tooltip={t('bold')}
              />
              <ToolbarButton
                icon={<TbItalic size={16} />}
                onClick={() => executeCommand('Italic')}
                isActive={activeStates.italic}
                tooltip={t('italic')}
              />
              <ToolbarButton
                icon={<TbUnderline size={16} />}
                onClick={() => executeCommand('Underline')}
                isActive={activeStates.underline}
                tooltip={t('underline')}
              />
            </>
          )}
        </div>

        {/* Right Section - Toggle */}
        <Button
          size="sm"
          variant="light"
          onPress={() => setIsExpanded(!isExpanded)}
          className="flex h-8 shrink-0 items-center gap-1 "
        >
          {isExpanded ? <TbChevronUp size={16} /> : <TbChevronDown size={16} />}
        </Button>
      </div>

      {/* Secondary Toolbar - All Additional Tools */}
      <div
        className={cn(
          'overflow-hidden border-t border-gray-200 transition-all duration-300 ease-in-out',
          isExpanded ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
        )}
      >
        <div className="secondary-toolbar-flex p-2 lg:p-3">
          {/* Font Selectors - Always prioritized at the beginning */}
          <FontFamilySelector
            editor={editor}
            className={cn(isMobile ? 'w-32' : isTablet ? 'w-36' : 'w-40')}
          />
          <FontSizeSelector
            editor={editor}
            className={cn(isMobile ? 'w-20' : isTablet ? 'w-24' : 'w-28')}
          />

          {/* Visual separator after font selectors */}
          <ToolbarDivider />

          {/* Advanced Formatting (moved from primary) */}
          {enableBasicFormatting && (
            <>
              <ToolbarButton
                icon={<TbStrikethrough size={16} />}
                onClick={() => executeCommand('Strikethrough')}
                isActive={activeStates.strikethrough}
                tooltip={t('strikethrough')}
              />
              <ToolbarDivider />
            </>
          )}

          {/* Colors and Text Enhancement */}
          {enableColors && (
            <>
              <TextColorSelector editor={editor} />
              <BackgroundColorSelector editor={editor} />
              <ColorSelector editor={editor} type="text" />
              <ColorSelector editor={editor} type="background" />
              <ToolbarDivider />
            </>
          )}

          {/* Line Height */}
          <LineHeightSelector
            editor={editor}
            className={cn(isMobile ? 'w-20' : isTablet ? 'w-24' : 'w-28')}
          />

          {/* Page Break */}
          <ToolbarButton
            icon={<TbPageBreak size={16} />}
            onClick={() => executeCommand('mcePageBreak')}
            tooltip={t('separator')}
          />

          {/* Emoji */}
          <EmojiSelector editor={editor} />

          <ToolbarDivider />

          {/* Lists */}
          {enableLists && (
            <>
              <BulletListSelector editor={editor} />
              <NumberedListSelector editor={editor} />
              <ToolbarDivider />
            </>
          )}

          {/* Alignment tools */}
          {enableAlignment && (
            <>
              <AlignmentSelector editor={editor} />
              <ToolbarDivider />
            </>
          )}

          {/* Links */}
          {enableLinks && (
            <>
              <ToolbarButton
                icon={<TbLink size={16} />}
                onClick={() => {
                  const url = prompt('Enter URL:');
                  if (url) executeCommand('mceInsertLink', { href: url });
                }}
                tooltip={t('link')}
              />
              <ToolbarButton
                icon={<TbUnlink size={16} />}
                onClick={() => executeCommand('Unlink')}
                tooltip={t('unlink')}
              />
              <ToolbarDivider />
            </>
          )}

          {/* Indentation */}
          <ToolbarButton
            icon={<TbIndentDecrease size={16} />}
            onClick={() => executeCommand('Outdent')}
            tooltip={t('outdent')}
          />
          <ToolbarButton
            icon={<TbIndentIncrease size={16} />}
            onClick={() => executeCommand('Indent')}
            tooltip={t('indent')}
          />

          <ToolbarDivider />

          {/* Advanced Formatting */}
          <ToolbarButton
            icon={<TbSubscript size={16} />}
            onClick={() => executeCommand('Subscript')}
            isActive={activeStates.subscript}
            tooltip={t('subscript')}
          />
          <ToolbarButton
            icon={<TbSuperscript size={16} />}
            onClick={() => executeCommand('Superscript')}
            isActive={activeStates.superscript}
            tooltip={t('superscript')}
          />

          <ToolbarDivider />

          {/* Clear Formatting */}
          <ToolbarButton
            icon={<TbClearFormatting size={16} />}
            onClick={() => executeCommand('RemoveFormat')}
            tooltip={t('clearFormatting')}
          />

          <ToolbarDivider />

          {/* Special Elements */}
          <ToolbarButton
            icon={<TbQuote size={16} />}
            onClick={() => executeCommand('mceBlockQuote')}
            tooltip={t('quote')}
          />
          <ToolbarButton
            icon={<TbSeparator size={16} />}
            onClick={() => executeCommand('InsertHorizontalRule')}
            tooltip={t('separator')}
          />
          <ToolbarButton
            icon={<TbAnchor size={16} />}
            onClick={() => executeCommand('mceAnchor')}
            tooltip={t('anchor')}
          />

          <ToolbarDivider />

          {/* Tables */}
          {enableTables && (
            <>
              <ToolbarButton
                icon={<TbTable size={16} />}
                onClick={() =>
                  executeCommand('mceInsertTable', { rows: 2, columns: 2 })
                }
                tooltip={t('table')}
              />
              <ToolbarDivider />
            </>
          )}

          {/* Media */}
          {enableMedia && (
            <>
              <ToolbarButton
                icon={<TbPhoto size={16} />}
                onClick={() => executeCommand('mceImage')}
                tooltip={t('image')}
              />
              <ToolbarButton
                icon={<TbCalendar size={16} />}
                onClick={() => executeCommand('mceInsertDate')}
                tooltip={t('insertDate')}
              />
              <ToolbarDivider />
            </>
          )}

          {/* Text Direction */}
          <ToolbarButton
            icon={<TbTextDirectionLtr size={16} />}
            onClick={() => executeCommand('mceDirectionLTR')}
            tooltip={t('direction')}
          />
          <ToolbarButton
            icon={<TbTextDirectionRtl size={16} />}
            onClick={() => executeCommand('mceDirectionRTL')}
            tooltip="Right to Left"
          />

          <ToolbarDivider />

          {/* Document Actions */}
          <ToolbarButton
            icon={<TbDeviceFloppy size={16} />}
            onClick={() => {
              const content = editor.getContent();
              if (onSave) {
                onSave(content);
              } else {
                // Default save behavior - could trigger browser save dialog
                console.log('Saving content:', content);
                // You could also trigger a download here as fallback
                // const blob = new Blob([content], { type: 'text/html' });
                // const url = URL.createObjectURL(blob);
                // const a = document.createElement('a');
                // a.href = url;
                // a.download = 'document.html';
                // a.click();
              }
            }}
            disabled={isContentEmpty}
            tooltip={t('save')}
          />
          <ToolbarButton
            icon={<TbPrinter size={16} />}
            onClick={() => executeCommand('mcePrint')}
            tooltip="Print Document"
          />

          <ToolbarDivider />

          {/* View & Editor Tools */}
          <ToolbarButton
            icon={<TbSearch size={16} />}
            onClick={() => executeCommand('SearchReplace')}
            tooltip="Find & Replace"
          />
          <ToolbarButton
            icon={<TbCode size={16} />}
            onClick={() => executeCommand('mceCodeEditor')}
            tooltip="Source Code"
          />
          <ToolbarButton
            icon={<TbEye size={16} />}
            onClick={() => executeCommand('mcePreview')}
            tooltip="Preview"
          />
          <ToolbarButton
            icon={<TbMaximize size={16} />}
            onClick={() => executeCommand('mceFullScreen')}
            tooltip="Fullscreen"
          />
          <ToolbarButton
            icon={<TbHelp size={16} />}
            onClick={() => executeCommand('mceHelp')}
            tooltip="Help"
          />
        </div>
      </div>
    </div>
  );
};
