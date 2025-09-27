'use client';

import React from 'react';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Link2 as LinkIcon,
  Unlink2 as Unlink,
  Superscript as SuperscriptIcon,
  Subscript as SubscriptIcon,
  Code,
  Minus,
  RotateCcw,
  Image,
  Copy,
  Trash2,
  CopyPlus,
  Smile,
} from 'lucide-react';
import { GrRedo, GrUndo } from 'react-icons/gr';
import { Tooltip } from '@heroui/react';
import { RiDoubleQuotesL } from 'react-icons/ri';
import { PiCodeBlock } from 'react-icons/pi';
import TextFormatPopover, {
  defaultTextFormatOptions,
} from './text-format-popover';
import ListFormatPopover, {
  defaultListFormatOptions,
} from './list-format-popover';
import HighlightPopover from './highlight-popover';
import TextColorPopover from './text-color-popover';

export interface TiptapEditorToolsConfig {
  image?: boolean;
  colorText?: boolean;
  copyToClipboard?: boolean;
  deleteNode?: boolean;
  duplicateNode?: boolean;
  emojiMenu?: boolean;
}

interface TiptapToolbarProps {
  editor: any;
  tools?: TiptapEditorToolsConfig;
}

export const TiptapToolbar: React.FC<TiptapToolbarProps> = ({
  editor,
  tools = {},
}) => {
  if (!editor) {
    return null;
  }

  // Get current text format
  const getCurrentTextFormat = () => {
    if (editor.isActive('heading', { level: 1 })) return 'h1';
    if (editor.isActive('heading', { level: 2 })) return 'h2';
    if (editor.isActive('heading', { level: 3 })) return 'h3';
    if (editor.isActive('heading', { level: 4 })) return 'h4';
    if (editor.isActive('heading', { level: 5 })) return 'h5';
    if (editor.isActive('heading', { level: 6 })) return 'h6';
    return 'p';
  };

  // Handle text format change
  const handleTextFormatChange = (value: string) => {
    if (!value) return;

    if (value === 'p') {
      editor.chain().focus().setParagraph().run();
    } else if (value.startsWith('h')) {
      const level = parseInt(value.substring(1));
      editor.chain().focus().toggleHeading({ level }).run();
    }
  };

  // Get current list format
  const getCurrentListFormat = () => {
    if (editor.isActive('bulletList')) return 'bulletList';
    if (editor.isActive('orderedList')) return 'orderedList';
    if (editor.isActive('taskList')) return 'taskList';
    return 'bulletList'; // default
  };

  // Handle list format change
  const handleListFormatChange = (value: string) => {
    if (!value) return;

    switch (value) {
      case 'bulletList':
        editor.chain().focus().toggleBulletList().run();
        break;
      case 'orderedList':
        editor.chain().focus().toggleOrderedList().run();
        break;
      case 'taskList':
        editor.chain().focus().toggleTaskList().run();
        break;
    }
  };

  // Handle highlight change
  const handleHighlightChange = (color: string | null) => {
    if (color === null) {
      editor.chain().focus().unsetHighlight().run();
    } else {
      editor.chain().focus().setHighlight({ color }).run();
    }
  };

  // Handle image upload
  const handleImageUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/jpeg,image/png,image/gif,image/webp';
    input.multiple = false;

    input.onchange = (event) => {
      const file = (event.target as HTMLInputElement).files?.[0];
      if (!file) return;

      // Check file size (max 5MB)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        alert('Image size must be less than 5MB');
        return;
      }

      // Check file type
      const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/webp',
      ];
      if (!allowedTypes.includes(file.type)) {
        alert('Please select a valid image file (JPEG, PNG, GIF, or WebP)');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const src = e.target?.result as string;
        if (src) {
          editor
            .chain()
            .focus()
            .setImage({
              src,
              alt: file.name,
              title: file.name,
            })
            .run();
        }
      };

      reader.onerror = () => {
        alert('Error reading the image file');
      };

      reader.readAsDataURL(file);
    };

    input.click();
  };

  // Handle text color change
  const handleTextColorChange = (color: string) => {
    editor.chain().focus().setColor(color).run();
  };

  // Handle copy to clipboard
  const handleCopyToClipboard = () => {
    const content = editor.getHTML();
    navigator.clipboard.writeText(content).then(() => {
      // You could add a toast notification here
      console.log('Content copied to clipboard');
    });
  };

  // Handle delete node
  const handleDeleteNode = () => {
    editor.chain().focus().deleteSelection().run();
  };

  // Handle duplicate node
  const handleDuplicateNode = () => {
    const { selection } = editor.state;
    const content = editor.state.doc.slice(selection.from, selection.to);
    editor.chain().focus().insertContent(content.content).run();
  };

  // Handle emoji insert (basic implementation)
  const handleEmojiInsert = () => {
    const emoji = window.prompt('Enter emoji:');
    if (emoji) {
      editor.chain().focus().insertContent(emoji).run();
    }
  };

  // Check if there's any formatting to clear
  const hasFormattingToClear = () => {
    return (
      editor.isActive('bold') ||
      editor.isActive('italic') ||
      editor.isActive('underline') ||
      editor.isActive('strike') ||
      editor.isActive('code') ||
      editor.isActive('superscript') ||
      editor.isActive('subscript') ||
      editor.isActive('highlight') ||
      editor.isActive('link') ||
      editor.isActive('heading') ||
      editor.isActive('blockquote') ||
      editor.isActive('codeBlock') ||
      editor.isActive('bulletList') ||
      editor.isActive('orderedList') ||
      editor.isActive('taskList') ||
      editor.isActive({ textAlign: 'center' }) ||
      editor.isActive({ textAlign: 'right' }) ||
      editor.isActive({ textAlign: 'justify' })
    );
  };

  return (
    <div className="tiptap-editor__toolbar">
      <Tooltip content="Undo" size="sm">
        <button
          onClick={() => editor.chain().focus().undo().run()}
          disabled={!editor.can().chain().focus().undo().run()}
        >
          <GrUndo />
        </button>
      </Tooltip>

      <Tooltip content="Redo" size="sm">
        <button
          onClick={() => editor.chain().focus().redo().run()}
          disabled={!editor.can().chain().focus().redo().run()}
        >
          <GrRedo />
        </button>
      </Tooltip>

      <div className="separator" />

      <Tooltip content="Bold" size="sm">
        <button
          onClick={() => editor.chain().focus().toggleBold().run()}
          disabled={!editor.can().chain().focus().toggleBold().run()}
          className={editor.isActive('bold') ? 'is-active' : ''}
        >
          <Bold />
        </button>
      </Tooltip>

      <Tooltip content="Italic" size="sm">
        <button
          onClick={() => editor.chain().focus().toggleItalic().run()}
          disabled={!editor.can().chain().focus().toggleItalic().run()}
          className={editor.isActive('italic') ? 'is-active' : ''}
        >
          <Italic />
        </button>
      </Tooltip>

      <Tooltip content="Strikethrough" size="sm">
        <button
          onClick={() => editor.chain().focus().toggleStrike().run()}
          disabled={!editor.can().chain().focus().toggleStrike().run()}
          className={editor.isActive('strike') ? 'is-active' : ''}
        >
          <Strikethrough />
        </button>
      </Tooltip>

      <Tooltip content="Underline" size="sm">
        <button
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          disabled={!editor.can().chain().focus().toggleUnderline().run()}
          className={editor.isActive('underline') ? 'is-active' : ''}
        >
          <Underline />
        </button>
      </Tooltip>

      <Tooltip content="Inline Code" size="sm">
        <button
          onClick={() => editor.chain().focus().toggleCode().run()}
          disabled={!editor.can().chain().focus().toggleCode().run()}
          className={editor.isActive('code') ? 'is-active' : ''}
        >
          <Code />
        </button>
      </Tooltip>

      <Tooltip content="Code Block" size="sm">
        <button
          onClick={() => editor.chain().focus().toggleCodeBlock().run()}
          className={editor.isActive('codeBlock') ? 'is-active' : ''}
        >
          <PiCodeBlock />
        </button>
      </Tooltip>

      <div className="separator" />

      <Tooltip content="Highlight" size="sm">
        <div>
          <HighlightPopover
            onHighlightChange={handleHighlightChange}
            isActive={editor.isActive('highlight')}
          />
        </div>
      </Tooltip>

      <div className="separator" />

      <Tooltip content="Text Format" size="sm">
        <div>
          <TextFormatPopover
            currentFormat={getCurrentTextFormat()}
            options={defaultTextFormatOptions}
            onFormatChange={handleTextFormatChange}
          />
        </div>
      </Tooltip>

      <div className="separator" />

      <Tooltip content="Lists" size="sm">
        <div>
          <ListFormatPopover
            currentFormat={getCurrentListFormat()}
            options={defaultListFormatOptions}
            onFormatChange={handleListFormatChange}
          />
        </div>
      </Tooltip>

      <Tooltip content="Quote" size="sm">
        <button
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={editor.isActive('blockquote') ? 'is-active' : ''}
        >
          <RiDoubleQuotesL />
        </button>
      </Tooltip>

      <div className="separator" />

      <Tooltip content="Align Left" size="sm">
        <button
          onClick={() => editor.chain().focus().setTextAlign('left').run()}
          className={editor.isActive({ textAlign: 'left' }) ? 'is-active' : ''}
        >
          <AlignLeft />
        </button>
      </Tooltip>

      <Tooltip content="Align Center" size="sm">
        <button
          onClick={() => editor.chain().focus().setTextAlign('center').run()}
          className={
            editor.isActive({ textAlign: 'center' }) ? 'is-active' : ''
          }
        >
          <AlignCenter />
        </button>
      </Tooltip>

      <Tooltip content="Align Right" size="sm">
        <button
          onClick={() => editor.chain().focus().setTextAlign('right').run()}
          className={editor.isActive({ textAlign: 'right' }) ? 'is-active' : ''}
        >
          <AlignRight />
        </button>
      </Tooltip>

      <Tooltip content="Justify" size="sm">
        <button
          onClick={() => editor.chain().focus().setTextAlign('justify').run()}
          className={
            editor.isActive({ textAlign: 'justify' }) ? 'is-active' : ''
          }
        >
          <AlignJustify />
        </button>
      </Tooltip>

      <div className="separator" />

      <Tooltip content="Add Link" size="sm">
        <button
          onClick={() => {
            const url = window.prompt('Enter URL:');
            if (url) {
              editor.chain().focus().setLink({ href: url }).run();
            }
          }}
          className={editor.isActive('link') ? 'is-active' : ''}
        >
          <LinkIcon />
        </button>
      </Tooltip>

      <Tooltip content="Remove Link" size="sm">
        <button
          onClick={() => editor.chain().focus().unsetLink().run()}
          disabled={!editor.isActive('link')}
        >
          <Unlink />
        </button>
      </Tooltip>

      <div className="separator" />

      <Tooltip content="Superscript" size="sm">
        <button
          onClick={() => editor.chain().focus().toggleSuperscript().run()}
          className={editor.isActive('superscript') ? 'is-active' : ''}
        >
          <SuperscriptIcon />
        </button>
      </Tooltip>

      <Tooltip content="Subscript" size="sm">
        <button
          onClick={() => editor.chain().focus().toggleSubscript().run()}
          className={editor.isActive('subscript') ? 'is-active' : ''}
        >
          <SubscriptIcon />
        </button>
      </Tooltip>

      <div className="separator" />

      <Tooltip content="Horizontal Rule" size="sm">
        <button
          onClick={() => editor.chain().focus().setHorizontalRule().run()}
        >
          <Minus />
        </button>
      </Tooltip>

      <Tooltip content="Clear Formatting" size="sm">
        <button
          onClick={() =>
            editor.chain().focus().clearNodes().unsetAllMarks().run()
          }
          disabled={!hasFormattingToClear()}
        >
          <RotateCcw />
        </button>
      </Tooltip>

      {/* Optional Tools */}
      {(tools.image ||
        tools.colorText ||
        tools.copyToClipboard ||
        tools.deleteNode ||
        tools.duplicateNode ||
        tools.emojiMenu) && <div className="separator" />}

      {tools.image && (
        <Tooltip content="Upload Image" size="sm">
          <button onClick={handleImageUpload} type="button">
            {/* eslint-disable-next-line jsx-a11y/alt-text */}
            <Image />
          </button>
        </Tooltip>
      )}

      {tools.colorText && (
        <TextColorPopover
          onColorChange={handleTextColorChange}
          isActive={!!editor.getAttributes('textStyle').color}
        />
      )}

      {tools.copyToClipboard && (
        <Tooltip content="Copy to Clipboard" size="sm">
          <button onClick={handleCopyToClipboard}>
            <Copy />
          </button>
        </Tooltip>
      )}

      {tools.deleteNode && (
        <Tooltip content="Delete Selection" size="sm">
          <button onClick={handleDeleteNode}>
            <Trash2 />
          </button>
        </Tooltip>
      )}

      {tools.duplicateNode && (
        <Tooltip content="Duplicate Selection" size="sm">
          <button onClick={handleDuplicateNode}>
            <CopyPlus />
          </button>
        </Tooltip>
      )}

      {tools.emojiMenu && (
        <Tooltip content="Insert Emoji" size="sm">
          <button onClick={handleEmojiInsert}>
            <Smile />
          </button>
        </Tooltip>
      )}
    </div>
  );
};

export default TiptapToolbar;
