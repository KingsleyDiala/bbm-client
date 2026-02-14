'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { EditorContent, EditorContext, useEditor } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';
import { Link } from '@tiptap/extension-link';
import { Placeholder } from '@tiptap/extension-placeholder';
import { Underline } from '@tiptap/extension-underline';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ActionIcon } from '@/components/ui/action-icon';
import { Tooltip } from '@/components/ui/tooltip';
import cn from '@/utils/class-names';
import {
  PiPaperPlaneTilt,
  PiPaperclip,
  PiCaretDown,
  PiCaretUp,
  PiX,
  PiTextB,
  PiTextItalic,
  PiTextUnderline,
  PiTextStrikethrough,
  PiListBullets,
  PiListNumbers,
  PiLink,
} from 'react-icons/pi';
import { EmojiPicker } from '../compose/emoji-picker';
import { SchedulePicker } from '../compose/schedule-picker';
import {
  AttachmentPreview,
  type EmailAttachment,
} from '../compose/attachment-preview';

export interface InlineReplyProps {
  /** Pre-filled recipient email */
  to: string;
  /** Pre-filled CC recipients */
  cc?: string[];
  /** Callback when send button is clicked */
  onSend?: (data: {
    to: string;
    cc: string[];
    bcc: string[];
    content: string;
    attachments: File[];
  }) => void;
  /** Callback when schedule button is clicked */
  onSchedule?: (data: {
    to: string;
    cc: string[];
    bcc: string[];
    content: string;
    scheduledAt: Date;
    attachments: File[];
  }) => void;
  /** Whether the reply is being sent */
  isSending?: boolean;
  /** Whether the last send was successful (triggers content clearing) */
  sendSuccess?: boolean;
  /** Custom class name */
  className?: string;
}

// Animation variants
const expandVariants = {
  collapsed: {
    height: 0,
    opacity: 0,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  },
  expanded: {
    height: 'auto',
    opacity: 1,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  },
};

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

export function InlineReply({
  to,
  cc: initialCc = [],
  onSend,
  onSchedule,
  isSending = false,
  sendSuccess = false,
  className,
}: InlineReplyProps) {
  const t = useTranslations('email');
  const [showCcBcc, setShowCcBcc] = useState(false);
  const [toField, setToField] = useState(to);
  const [ccField, setCcField] = useState(initialCc.join(', '));
  const [bccField, setBccField] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [scheduledAt, setScheduledAt] = useState<Date | null>(null);
  const [attachments, setAttachments] = useState<EmailAttachment[]>([]);
  const [hasEditorContent, setHasEditorContent] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Initialize Tiptap editor with unique extension names to avoid conflicts
  // when multiple editors are on the page
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: false,
        codeBlock: false,
        horizontalRule: false,
      }),
      Underline.extend({ name: 'replyUnderline' }),
      Link.extend({ name: 'replyLink' }).configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-primary underline',
        },
      }),
      Placeholder.configure({
        placeholder: t('compose.replyPlaceholder'),
      }),
    ],
    content: '',
    editorProps: {
      attributes: {
        class: cn(
          'prose prose-sm max-w-none focus:outline-none',
          'min-h-[80px] px-3 py-2'
        ),
      },
    },
    onFocus: () => setIsFocused(true),
    onBlur: () => setIsFocused(false),
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      const hasContent = html.trim().length > 0 && html !== '<p></p>';
      setHasEditorContent(hasContent);
    },
  });

  // Clear content when send succeeds
  useEffect(() => {
    if (sendSuccess) {
      editor?.commands.clearContent();
      // Revoke object URLs before clearing using functional update to avoid stale closure
      setAttachments((prev) => {
        prev.forEach((a) => {
          if (a.previewUrl) URL.revokeObjectURL(a.previewUrl);
        });
        return [];
      });
      setScheduledAt(null);
      setHasEditorContent(false);
    }
  }, [sendSuccess, editor]);

  // Parse comma-separated email lists
  const parseEmails = useCallback((value: string): string[] => {
    return value
      .split(',')
      .map((email) => email.trim())
      .filter((email) => email.length > 0);
  }, []);

  const handleSend = useCallback(() => {
    const content = editor?.getHTML() || '';
    if (!content.trim() || content === '<p></p>' || !toField.trim()) return;

    onSend?.({
      to: toField,
      cc: parseEmails(ccField),
      bcc: parseEmails(bccField),
      content,
      attachments: attachments.map((a) => a.file),
    });
    // Content clearing is handled by the sendSuccess prop in useEffect
  }, [toField, ccField, bccField, editor, attachments, onSend, parseEmails]);

  const handleScheduleSend = useCallback(() => {
    const content = editor?.getHTML() || '';
    if (
      !content.trim() ||
      content === '<p></p>' ||
      !toField.trim() ||
      !scheduledAt
    )
      return;

    onSchedule?.({
      to: toField,
      cc: parseEmails(ccField),
      bcc: parseEmails(bccField),
      content,
      scheduledAt,
      attachments: attachments.map((a) => a.file),
    });
    // Content clearing is handled by the sendSuccess prop in useEffect
  }, [
    toField,
    ccField,
    bccField,
    editor,
    scheduledAt,
    attachments,
    onSchedule,
    parseEmails,
  ]);

  // Handle emoji insert
  const handleInsertEmoji = useCallback(
    (emoji: string) => {
      if (editor) {
        editor.chain().focus().insertContent(emoji).run();
      }
    },
    [editor]
  );

  // Handle link insert
  const handleInsertLink = useCallback(() => {
    if (!editor) return;
    const url = window.prompt(t('compose.toolbar.linkPrompt'));
    if (url) {
      editor.chain().focus().setLink({ href: url }).run();
    }
  }, [editor, t]);

  // Handle attachment
  const handleAttachClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const addAttachments = useCallback((files: File[]) => {
    const newAttachments: EmailAttachment[] = files.map((file) => ({
      id: crypto.randomUUID(),
      file,
      name: file.name,
      size: file.size,
      type: file.type,
      previewUrl: file.type.startsWith('image/')
        ? URL.createObjectURL(file)
        : undefined,
    }));
    setAttachments((prev) => [...prev, ...newAttachments]);
  }, []);

  const removeAttachment = useCallback((id: string) => {
    setAttachments((prev) => {
      const attachment = prev.find((a) => a.id === id);
      if (attachment?.previewUrl) {
        URL.revokeObjectURL(attachment.previewUrl);
      }
      return prev.filter((a) => a.id !== id);
    });
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []);
      if (files.length > 0) {
        addAttachments(files);
      }
      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    },
    [addAttachments]
  );

  const canSend = hasEditorContent && toField.trim().length > 0;

  return (
    <div
      className={cn(
        'border-t border-gray-200 bg-gray-0 transition-shadow',
        isFocused && 'shadow-lg',
        className
      )}
    >
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={handleFileChange}
      />

      <div className="px-4 py-3">
        {/* To field */}
        <div className="mb-2 flex items-center gap-2">
          <label className="w-10 flex-shrink-0 text-sm text-gray-600">
            {t('compose.to')}:
          </label>
          <Input
            color="primary"
            type="email"
            value={toField}
            onChange={(e) => setToField(e.target.value)}
            placeholder={t('compose.recipientPlaceholder')}
            className="flex-1"
            inputClassName="h-8 border-0 bg-transparent px-2 focus:ring-0 text-sm"
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
          />
          <ActionIcon
            variant="text"
            size="sm"
            onClick={() => setShowCcBcc(!showCcBcc)}
            className="text-gray-600 hover:text-gray-800"
            aria-label={
              showCcBcc ? t('compose.hideCcBcc') : t('compose.showCcBcc')
            }
          >
            {showCcBcc ? (
              <PiCaretUp className="h-4 w-4" />
            ) : (
              <PiCaretDown className="h-4 w-4" />
            )}
          </ActionIcon>
        </div>

        {/* CC/BCC fields */}
        <AnimatePresence>
          {showCcBcc && (
            <motion.div
              initial="collapsed"
              animate="expanded"
              exit="collapsed"
              variants={expandVariants}
              className="overflow-hidden pr-1"
            >
              <div className="mb-2 mt-1 flex items-center gap-2">
                <label className="w-10 flex-shrink-0 text-sm text-gray-600">
                  {t('compose.cc')}:
                </label>
                <Input
                  color="primary"
                  type="text"
                  value={ccField}
                  onChange={(e) => setCcField(e.target.value)}
                  placeholder={t('compose.ccPlaceholder')}
                  className="flex-1"
                  inputClassName="h-8 border-0 bg-transparent px-2 focus:ring-0 text-sm"
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                />
                {ccField && (
                  <ActionIcon
                    variant="text"
                    size="sm"
                    onClick={() => setCcField('')}
                    className="text-gray-500 hover:text-gray-700"
                    aria-label={t('compose.clearCc')}
                  >
                    <PiX className="h-3 w-3" />
                  </ActionIcon>
                )}
              </div>

              <div className="mb-2 flex items-center gap-2">
                <label className="w-10 flex-shrink-0 text-sm text-gray-600">
                  {t('compose.bcc')}:
                </label>
                <Input
                  color="primary"
                  type="text"
                  value={bccField}
                  onChange={(e) => setBccField(e.target.value)}
                  placeholder={t('compose.bccPlaceholder')}
                  className="flex-1"
                  inputClassName="h-8 border-0 bg-transparent px-2 focus:ring-0 text-sm"
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                />
                {bccField && (
                  <ActionIcon
                    variant="text"
                    size="sm"
                    onClick={() => setBccField('')}
                    className="text-gray-500 hover:text-gray-700"
                    aria-label={t('compose.clearBcc')}
                  >
                    <PiX className="h-3 w-3" />
                  </ActionIcon>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Rich text editor */}
        <div
          className={cn(
            'mb-2 rounded-lg border border-gray-200 bg-gray-0',
            'focus-within:border-primary focus-within:ring-1 focus-within:ring-primary',
            'transition-opacity',
            isSending && 'pointer-events-none opacity-50'
          )}
        >
          <EditorContext.Provider value={{ editor }}>
            <EditorContent editor={editor} className="text-sm text-gray-900" />
          </EditorContext.Provider>
        </div>

        {/* Attachment preview */}
        {attachments.length > 0 && (
          <div className="mb-2">
            <AttachmentPreview
              attachments={attachments}
              onRemove={removeAttachment}
              compact
              disabled={isSending}
            />
          </div>
        )}

        {/* Toolbar and action buttons */}
        <div className="flex items-center justify-between">
          {/* Formatting toolbar */}
          <div className="flex items-center gap-0.5">
            <ToolbarButton
              icon={<PiTextB className="h-4 w-4" />}
              label={t('compose.toolbar.bold')}
              onClick={() => editor?.chain().focus().toggleBold().run()}
              isActive={editor?.isActive('bold')}
              disabled={!editor || isSending}
            />
            <ToolbarButton
              icon={<PiTextItalic className="h-4 w-4" />}
              label={t('compose.toolbar.italic')}
              onClick={() => editor?.chain().focus().toggleItalic().run()}
              isActive={editor?.isActive('italic')}
              disabled={!editor || isSending}
            />
            <ToolbarButton
              icon={<PiTextUnderline className="h-4 w-4" />}
              label={t('compose.toolbar.underline')}
              onClick={() => editor?.chain().focus().toggleUnderline().run()}
              isActive={editor?.isActive('replyUnderline')}
              disabled={!editor || isSending}
            />
            <ToolbarButton
              icon={<PiTextStrikethrough className="h-4 w-4" />}
              label={t('compose.toolbar.strikethrough')}
              onClick={() => editor?.chain().focus().toggleStrike().run()}
              isActive={editor?.isActive('strike')}
              disabled={!editor || isSending}
            />

            <div className="mx-1.5 h-5 w-px bg-gray-200" />

            <ToolbarButton
              icon={<PiListBullets className="h-4 w-4" />}
              label={t('compose.toolbar.bulletList')}
              onClick={() => editor?.chain().focus().toggleBulletList().run()}
              isActive={editor?.isActive('bulletList')}
              disabled={!editor || isSending}
            />
            <ToolbarButton
              icon={<PiListNumbers className="h-4 w-4" />}
              label={t('compose.toolbar.numberedList')}
              onClick={() => editor?.chain().focus().toggleOrderedList().run()}
              isActive={editor?.isActive('orderedList')}
              disabled={!editor || isSending}
            />

            <div className="mx-1.5 h-5 w-px bg-gray-200" />

            <ToolbarButton
              icon={<PiLink className="h-4 w-4" />}
              label={t('compose.toolbar.insertLink')}
              onClick={handleInsertLink}
              isActive={editor?.isActive('replyLink')}
              disabled={!editor || isSending}
            />
            <EmojiPicker
              onSelect={handleInsertEmoji}
              iconOnly
              size="sm"
              disabled={isSending}
            />
            <ToolbarButton
              icon={<PiPaperclip className="h-4 w-4" />}
              label={t('compose.addAttachment')}
              onClick={handleAttachClick}
              disabled={isSending}
            />
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <SchedulePicker
              value={scheduledAt}
              onChange={setScheduledAt}
              disabled={!canSend || isSending}
            />

            <Button
              variant="solid"
              color="primary"
              size="sm"
              onClick={scheduledAt ? handleScheduleSend : handleSend}
              disabled={!canSend || isSending}
              isLoading={isSending}
              className="gap-1.5"
            >
              <PiPaperPlaneTilt className="h-4 w-4" />
              {scheduledAt ? t('compose.sendScheduled') : t('compose.send')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default InlineReply;
