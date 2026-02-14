'use client';

import { useEffect, useCallback, useState, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { Editor, EditorContent, useEditor } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';
import { Link } from '@tiptap/extension-link';
import { Placeholder } from '@tiptap/extension-placeholder';
import { Underline } from '@tiptap/extension-underline';
import { Tooltip } from '@/components/ui/tooltip';
import Select from '@/components/ui/select';
import cn from '@/utils/class-names';
import {
  PiTextB,
  PiTextItalic,
  PiTextUnderline,
  PiTextStrikethrough,
  PiListBullets,
  PiListNumbers,
  PiLink,
  PiPaperclip,
  PiCaretDown,
} from 'react-icons/pi';
import { EmojiPicker } from './emoji-picker';

interface RichTextEditorProps {
  /** Placeholder text */
  placeholder?: string;
  /** Callback when content changes */
  onChange?: (html: string) => void;
  /** Initial content (HTML) */
  initialContent?: string;
  /** Minimum height of the editor */
  minHeight?: string;
  /** Whether the editor is disabled */
  disabled?: boolean;
  /** Custom class name */
  className?: string;
  /** Callback when editor is created */
  onEditorReady?: (editor: Editor) => void;
  /** Callback when attachment button is clicked */
  onAttachClick?: () => void;
  /** Callback when an emoji is selected (optional - defaults to inserting in editor) */
  onEmojiSelect?: (emoji: string) => void;
  /** Whether to show emoji picker button (default: true) */
  showEmojiPicker?: boolean;
}

interface ToolbarButtonProps {
  icon: React.ReactNode;
  label: string;
  onClick?: () => void;
  isActive?: boolean;
  disabled?: boolean;
}

function ToolbarButton({
  icon,
  label,
  onClick,
  isActive,
  disabled,
}: ToolbarButtonProps) {
  return (
    <Tooltip content={() => label} placement="top">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        className={cn(
          'flex h-7 w-7 items-center justify-center rounded transition-colors',
          isActive
            ? 'bg-primary/10 text-primary'
            : 'text-gray-600 hover:bg-gray-100 hover:text-gray-800',
          disabled && 'cursor-not-allowed opacity-50'
        )}
        aria-label={label}
      >
        {icon}
      </button>
    </Tooltip>
  );
}

export function RichTextEditor({
  placeholder,
  onChange,
  initialContent = '',
  minHeight = '120px',
  disabled = false,
  className,
  onEditorReady,
  onAttachClick,
  onEmojiSelect,
  showEmojiPicker = true,
}: RichTextEditorProps) {
  const t = useTranslations('email');
  const [isFocused, setIsFocused] = useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
        codeBlock: false,
        horizontalRule: false,
      }),
      Underline.extend({ name: 'composeUnderline' }),
      Link.extend({ name: 'composeLink' }).configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-primary underline',
        },
      }),
      Placeholder.configure({
        placeholder: placeholder || t('compose.body'),
      }),
    ],
    content: initialContent,
    editable: !disabled,
    editorProps: {
      attributes: {
        class: 'prose prose-sm max-w-none focus:outline-none px-4 py-3 h-full',
      },
    },
    onUpdate: ({ editor }) => {
      onChange?.(editor.getHTML());
    },
    onFocus: () => {
      setIsFocused(true);
    },
    onBlur: () => {
      setIsFocused(false);
    },
  });

  // Call onEditorReady when editor is initialized
  useEffect(() => {
    if (editor && onEditorReady) {
      onEditorReady(editor);
    }
  }, [editor, onEditorReady]);

  // Update editor content when initialContent changes
  useEffect(() => {
    if (editor && initialContent !== editor.getHTML()) {
      editor.commands.setContent(initialContent);
    }
  }, [initialContent, editor]);

  // Update editable state when disabled changes
  useEffect(() => {
    if (editor) {
      editor.setEditable(!disabled);
    }
  }, [disabled, editor]);

  // Handle emoji selection (must be before early return to satisfy hooks rules)
  const handleEmojiSelect = useCallback(
    (emoji: string) => {
      if (!editor) return;
      if (onEmojiSelect) {
        onEmojiSelect(emoji);
      } else {
        // Default behavior: insert emoji into editor
        editor.chain().focus().insertContent(emoji).run();
      }
    },
    [editor, onEmojiSelect]
  );

  // Type for heading options
  type HeadingOption = { value: string; name: string };

  // Heading options - memoized to prevent recreation on every render
  // Must be before early return to satisfy hooks rules
  const headingOptions = useMemo<HeadingOption[]>(
    () => [
      { value: 'paragraph', name: t('compose.toolbar.normal') },
      { value: 'h1', name: t('compose.toolbar.heading1') },
      { value: 'h2', name: t('compose.toolbar.heading2') },
      { value: 'h3', name: t('compose.toolbar.heading3') },
    ],
    [t]
  );

  if (!editor) {
    return null;
  }

  const addLink = () => {
    const url = window.prompt(t('compose.toolbar.linkPrompt'));
    if (url) {
      editor.chain().focus().setLink({ href: url }).run();
    }
  };

  // Get current heading level (returns the option object)
  const getCurrentHeading = () => {
    if (editor.isActive('heading', { level: 1 })) {
      return headingOptions.find((o) => o.value === 'h1');
    }
    if (editor.isActive('heading', { level: 2 })) {
      return headingOptions.find((o) => o.value === 'h2');
    }
    if (editor.isActive('heading', { level: 3 })) {
      return headingOptions.find((o) => o.value === 'h3');
    }
    return headingOptions.find((o) => o.value === 'paragraph');
  };

  // Handle heading change (receives the option object or string value)
  const handleHeadingChange = (option: HeadingOption | string) => {
    const value = typeof option === 'string' ? option : option?.value;
    if (value === 'paragraph') {
      editor.chain().focus().setParagraph().run();
    } else if (value === 'h1') {
      editor.chain().focus().toggleHeading({ level: 1 }).run();
    } else if (value === 'h2') {
      editor.chain().focus().toggleHeading({ level: 2 }).run();
    } else if (value === 'h3') {
      editor.chain().focus().toggleHeading({ level: 3 }).run();
    }
  };

  return (
    <div
      className={cn(
        'flex h-full flex-col rounded-lg border transition-colors',
        isFocused ? 'border-primary ring-1 ring-primary' : 'border-gray-200',
        disabled && 'opacity-50',
        className
      )}
    >
      {/* Toolbar */}
      <div
        className={cn(
          'flex flex-shrink-0 flex-wrap items-center gap-1 border-b border-gray-200 px-3 py-2',
          disabled && 'pointer-events-none opacity-50'
        )}
      >
        {/* Heading Selector */}
        <div className="min-w-[140px]">
          <Select
            color="primary"
            value={getCurrentHeading()}
            onChange={handleHeadingChange}
            options={headingOptions}
            size="sm"
            selectClassName="border-gray-200 h-7 text-sm"
            optionClassName="text-sm"
            disabled={disabled}
            suffix={<PiCaretDown className="h-3 w-3" />}
          />
        </div>

        <div className="mx-1 h-5 w-px bg-gray-300" />

        <ToolbarButton
          icon={<PiTextB className="h-4 w-4" />}
          label={t('compose.toolbar.bold')}
          onClick={() => editor.chain().focus().toggleBold().run()}
          isActive={editor.isActive('bold')}
          disabled={disabled}
        />
        <ToolbarButton
          icon={<PiTextItalic className="h-4 w-4" />}
          label={t('compose.toolbar.italic')}
          onClick={() => editor.chain().focus().toggleItalic().run()}
          isActive={editor.isActive('italic')}
          disabled={disabled}
        />
        <ToolbarButton
          icon={<PiTextUnderline className="h-4 w-4" />}
          label={t('compose.toolbar.underline')}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          isActive={editor.isActive('composeUnderline')}
          disabled={disabled}
        />
        <ToolbarButton
          icon={<PiTextStrikethrough className="h-4 w-4" />}
          label={t('compose.toolbar.strikethrough')}
          onClick={() => editor.chain().focus().toggleStrike().run()}
          isActive={editor.isActive('strike')}
          disabled={disabled}
        />

        <div className="mx-1 h-5 w-px bg-gray-300" />

        <ToolbarButton
          icon={<PiListBullets className="h-4 w-4" />}
          label={t('compose.toolbar.bulletList')}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          isActive={editor.isActive('bulletList')}
          disabled={disabled}
        />
        <ToolbarButton
          icon={<PiListNumbers className="h-4 w-4" />}
          label={t('compose.toolbar.numberedList')}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          isActive={editor.isActive('orderedList')}
          disabled={disabled}
        />

        <div className="mx-1 h-5 w-px bg-gray-300" />

        <ToolbarButton
          icon={<PiLink className="h-4 w-4" />}
          label={t('compose.toolbar.insertLink')}
          onClick={addLink}
          isActive={editor.isActive('composeLink')}
          disabled={disabled}
        />

        {(showEmojiPicker || onAttachClick) && (
          <div className="mx-1 h-5 w-px bg-gray-300" />
        )}

        {showEmojiPicker && (
          <EmojiPicker
            onSelect={handleEmojiSelect}
            iconOnly
            size="sm"
            disabled={disabled}
          />
        )}

        {onAttachClick && (
          <ToolbarButton
            icon={<PiPaperclip className="h-4 w-4" />}
            label={t('compose.addAttachment')}
            onClick={onAttachClick}
            disabled={disabled}
          />
        )}
      </div>

      {/* Editor Content */}
      <div
        className={cn(
          'flex-1 overflow-auto bg-gray-0',
          disabled && 'cursor-not-allowed opacity-50',
          '[&_.ProseMirror]:h-full [&_.ProseMirror]:cursor-text'
        )}
        style={{ minHeight: minHeight }}
      >
        <EditorContent editor={editor} className="h-full" />
      </div>
    </div>
  );
}

export default RichTextEditor;
