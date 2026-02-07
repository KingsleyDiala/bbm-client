'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useDropzone } from 'react-dropzone';
import DOMPurify from 'dompurify';
import { EditorContent, EditorContext, useEditor } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';
import { Link } from '@tiptap/extension-link';
import { Placeholder } from '@tiptap/extension-placeholder';
import { Underline } from '@tiptap/extension-underline';
import { TextAlign } from '@tiptap/extension-text-align';
import {
  PiPaperPlaneTilt,
  PiTrash,
  PiPaperclip,
  PiCaretDown,
  PiCaretUp,
  PiTextB,
  PiTextItalic,
  PiTextUnderline,
  PiListBullets,
  PiListNumbers,
  PiLink,
  PiTextAlignLeft,
  PiTextAlignCenter,
  PiTextAlignRight,
  PiFileText,
} from 'react-icons/pi';
import cn from '@/utils/class-names';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ActionIcon } from '@/components/ui/action-icon';
import {
  RecipientInput,
  type EmailRecipient,
  type SuggestedContact,
} from './recipient-input';
import { AttachmentPreview, type EmailAttachment } from './attachment-preview';
import { SchedulePicker } from './schedule-picker';
import { EmojiPicker } from './emoji-picker';
import { type EmailTemplate } from './template-selector';
import { useRouter } from 'next/navigation';
import { routes } from '@/config/routes';

/**
 * Compose mode types
 */
export type ComposeMode = 'new' | 'reply' | 'replyAll' | 'forward';

/**
 * Draft email data
 */
export interface EmailDraft {
  to: EmailRecipient[];
  cc: EmailRecipient[];
  bcc: EmailRecipient[];
  subject: string;
  body: string;
  attachments: EmailAttachment[];
  scheduledAt?: Date | null;
  inReplyTo?: string;
  forwardOf?: string;
}

interface ComposeFormProps {
  /** Initial draft data */
  initialDraft?: Partial<EmailDraft>;
  /** Compose mode */
  mode?: ComposeMode;
  /** Original email data (for reply/forward) */
  originalEmail?: {
    id: string;
    from: EmailRecipient;
    to: EmailRecipient[];
    cc?: EmailRecipient[];
    subject: string;
    body: string;
  };
  /** Suggested contacts for autocomplete */
  suggestedContacts?: SuggestedContact[];
  /** Available templates */
  templates?: EmailTemplate[];
  /** Loading templates */
  isLoadingTemplates?: boolean;
  /** Callback when sending */
  onSend: (draft: EmailDraft) => Promise<void>;
  /** Callback when saving draft */
  onSaveDraft?: (draft: EmailDraft) => Promise<void>;
  /** Callback when discarding */
  onDiscard: () => void;
  /** Loading state for send */
  isSending?: boolean;
  /** Loading state for save draft */
  isSavingDraft?: boolean;
  /** CSS class name */
  className?: string;
  /** Minimum height for editor */
  minEditorHeight?: number;
  /** Show CC/BCC initially */
  showCcBccInitially?: boolean;
}

/**
 * Editor toolbar button
 */
function ToolbarButton({
  onClick,
  isActive,
  disabled,
  title,
  children,
}: {
  onClick: () => void;
  isActive?: boolean;
  disabled?: boolean;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={cn(
        'flex h-8 w-8 items-center justify-center rounded-md transition-colors',
        isActive
          ? 'bg-primary/10 text-primary'
          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
        disabled && 'cursor-not-allowed opacity-50'
      )}
    >
      {children}
    </button>
  );
}

/**
 * Toolbar translations type
 */
interface ToolbarTranslations {
  bold: string;
  italic: string;
  underline: string;
  bulletList: string;
  numberedList: string;
  alignLeft: string;
  alignCenter: string;
  alignRight: string;
  insertLink: string;
  linkPrompt: string;
  addAttachment: string;
}

/**
 * Email compose editor toolbar
 */
function EditorToolbar({
  editor,
  onAttach,
  onInsertEmoji,
  translations,
}: {
  editor: ReturnType<typeof useEditor> | null;
  onAttach: () => void;
  onInsertEmoji: (emoji: string) => void;
  translations: ToolbarTranslations;
}) {
  if (!editor) return null;

  return (
    <div className="flex flex-wrap items-center gap-0.5 border-b border-gray-200 px-2 py-1.5">
      {/* Text formatting */}
      <div className="flex items-center gap-0.5 border-r border-gray-200 pr-2">
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBold().run()}
          isActive={editor.isActive('bold')}
          title={translations.bold}
        >
          <PiTextB className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleItalic().run()}
          isActive={editor.isActive('italic')}
          title={translations.italic}
        >
          <PiTextItalic className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          isActive={editor.isActive('underline')}
          title={translations.underline}
        >
          <PiTextUnderline className="h-4 w-4" />
        </ToolbarButton>
      </div>

      {/* Lists */}
      <div className="flex items-center gap-0.5 border-r border-gray-200 px-2">
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          isActive={editor.isActive('bulletList')}
          title={translations.bulletList}
        >
          <PiListBullets className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          isActive={editor.isActive('orderedList')}
          title={translations.numberedList}
        >
          <PiListNumbers className="h-4 w-4" />
        </ToolbarButton>
      </div>

      {/* Alignment */}
      <div className="flex items-center gap-0.5 border-r border-gray-200 px-2">
        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign('left').run()}
          isActive={editor.isActive({ textAlign: 'left' })}
          title={translations.alignLeft}
        >
          <PiTextAlignLeft className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign('center').run()}
          isActive={editor.isActive({ textAlign: 'center' })}
          title={translations.alignCenter}
        >
          <PiTextAlignCenter className="h-4 w-4" />
        </ToolbarButton>
        <ToolbarButton
          onClick={() => editor.chain().focus().setTextAlign('right').run()}
          isActive={editor.isActive({ textAlign: 'right' })}
          title={translations.alignRight}
        >
          <PiTextAlignRight className="h-4 w-4" />
        </ToolbarButton>
      </div>

      {/* Link */}
      <div className="flex items-center gap-0.5 border-r border-gray-200 px-2">
        <ToolbarButton
          onClick={() => {
            const url = window.prompt(translations.linkPrompt);
            if (url) {
              editor.chain().focus().setLink({ href: url }).run();
            }
          }}
          isActive={editor.isActive('link')}
          title={translations.insertLink}
        >
          <PiLink className="h-4 w-4" />
        </ToolbarButton>
      </div>

      {/* Attachments */}
      <div className="flex items-center gap-0.5 px-2">
        <ToolbarButton onClick={onAttach} title={translations.addAttachment}>
          <PiPaperclip className="h-4 w-4" />
        </ToolbarButton>
        <EmojiPicker onSelect={onInsertEmoji} iconOnly size="sm" />
      </div>
    </div>
  );
}

/**
 * Generate unique ID for attachments
 */
function generateAttachmentId(): string {
  return `att-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * ComposeForm - The main email compose form
 */
export function ComposeForm({
  initialDraft,
  mode = 'new',
  originalEmail,
  suggestedContacts = [],
  templates = [],
  isLoadingTemplates = false,
  onSend,
  onSaveDraft,
  onDiscard,
  isSending = false,
  isSavingDraft = false,
  className,
  minEditorHeight = 200,
  showCcBccInitially = false,
}: ComposeFormProps) {
  const t = useTranslations('email.compose');
  const router = useRouter();

  // Form state
  const [to, setTo] = useState<EmailRecipient[]>(initialDraft?.to || []);
  const [cc, setCc] = useState<EmailRecipient[]>(initialDraft?.cc || []);
  const [bcc, setBcc] = useState<EmailRecipient[]>(initialDraft?.bcc || []);
  const [subject, setSubject] = useState(initialDraft?.subject || '');
  const [attachments, setAttachments] = useState<EmailAttachment[]>(
    initialDraft?.attachments || []
  );
  const [scheduledAt, setScheduledAt] = useState<Date | null>(
    initialDraft?.scheduledAt || null
  );
  const [showCcBcc, setShowCcBcc] = useState(
    showCcBccInitially || cc.length > 0 || bcc.length > 0
  );

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cleanup Object URLs on unmount to prevent memory leaks
  useEffect(() => {
    return () => {
      attachments.forEach((attachment) => {
        if (attachment.previewUrl) {
          URL.revokeObjectURL(attachment.previewUrl);
        }
      });
    };
  }, [attachments]);

  // Initialize values based on mode and original email
  useEffect(() => {
    if (!originalEmail) return;

    switch (mode) {
      case 'reply':
        setTo([originalEmail.from]);
        setSubject(
          originalEmail.subject.startsWith('Re:')
            ? originalEmail.subject
            : `Re: ${originalEmail.subject}`
        );
        break;
      case 'replyAll':
        setTo([originalEmail.from]);
        setCc([
          ...originalEmail.to.filter(
            (r) => r.email !== originalEmail.from.email
          ),
          ...(originalEmail.cc || []),
        ]);
        setShowCcBcc(true);
        setSubject(
          originalEmail.subject.startsWith('Re:')
            ? originalEmail.subject
            : `Re: ${originalEmail.subject}`
        );
        break;
      case 'forward':
        setSubject(
          originalEmail.subject.startsWith('Fwd:')
            ? originalEmail.subject
            : `Fwd: ${originalEmail.subject}`
        );
        break;
    }
  }, [mode, originalEmail]);

  // Initialize editor
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: false,
        codeBlock: false,
        horizontalRule: false,
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-primary underline',
        },
      }),
      TextAlign.configure({
        types: ['paragraph'],
      }),
      Placeholder.configure({
        placeholder: t('body'),
      }),
    ],
    content: initialDraft?.body || '',
    editorProps: {
      attributes: {
        class: cn(
          'prose prose-sm max-w-none focus:outline-none',
          'min-h-[200px] px-4 py-3'
        ),
        style: `min-height: ${minEditorHeight}px`,
      },
    },
  });

  // Set initial content for reply/forward
  useEffect(() => {
    if (!editor || !originalEmail) return;

    // Sanitize the original email body to prevent XSS attacks
    const sanitizedBody = DOMPurify.sanitize(originalEmail.body, {
      ALLOWED_TAGS: [
        'p', 'br', 'b', 'i', 'u', 'strong', 'em', 'a', 'ul', 'ol', 'li',
        'blockquote', 'div', 'span', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
        'img', 'table', 'thead', 'tbody', 'tr', 'td', 'th',
      ],
      ALLOWED_ATTR: ['href', 'src', 'alt', 'style', 'class', 'target'],
      ALLOW_DATA_ATTR: false,
    });

    if (mode === 'reply' || mode === 'replyAll') {
      const senderName = originalEmail.from.name || originalEmail.from.email;
      const dateStr = new Date().toLocaleDateString();
      const wroteText = t('forward.wrote', {
        date: dateStr,
        sender: senderName,
      });
      const quotedContent = `
        <br><br>
        <div style="border-left: 2px solid #ccc; padding-left: 12px; margin-left: 0; color: #666;">
          <p>${wroteText}</p>
          ${sanitizedBody}
        </div>
      `;
      editor.commands.setContent(quotedContent);
      editor.commands.focus('start');
    } else if (mode === 'forward') {
      const senderName = originalEmail.from.name || originalEmail.from.email;
      const forwardedContent = `
        <br><br>
        <div>
          <p>${t('forward.header')}</p>
          <p>${t('forward.from')} ${senderName}</p>
          <p>${t('forward.subject')} ${originalEmail.subject}</p>
          <br>
          ${sanitizedBody}
        </div>
      `;
      editor.commands.setContent(forwardedContent);
      editor.commands.focus('start');
    }
  }, [editor, mode, originalEmail, t]);

  // Handle file drop
  const onDrop = useCallback((acceptedFiles: File[]) => {
    const newAttachments: EmailAttachment[] = acceptedFiles.map((file) => ({
      id: generateAttachmentId(),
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

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    noClick: true,
    noKeyboard: true,
  });

  // Handle attach button click
  const handleAttachClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  // Handle file input change
  const handleFileInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []);
      onDrop(files);
      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    },
    [onDrop]
  );

  // Handle remove attachment
  const handleRemoveAttachment = useCallback((id: string) => {
    setAttachments((prev) => {
      const attachment = prev.find((a) => a.id === id);
      if (attachment?.previewUrl) {
        URL.revokeObjectURL(attachment.previewUrl);
      }
      return prev.filter((a) => a.id !== id);
    });
  }, []);

  // Handle emoji insert
  const handleInsertEmoji = useCallback(
    (emoji: string) => {
      if (editor) {
        editor.chain().focus().insertContent(emoji).run();
      }
    },
    [editor]
  );

  // Handle template select
  const handleTemplateSelect = useCallback(
    (template: EmailTemplate) => {
      if (template.subject) {
        setSubject(template.subject);
      }
      if (editor && template.body) {
        editor.commands.setContent(template.body);
      }
    },
    [editor]
  );

  // Build draft object
  const buildDraft = useCallback((): EmailDraft => {
    return {
      to,
      cc,
      bcc,
      subject,
      body: editor?.getHTML() || '',
      attachments,
      scheduledAt,
      inReplyTo:
        mode === 'reply' || mode === 'replyAll' ? originalEmail?.id : undefined,
      forwardOf: mode === 'forward' ? originalEmail?.id : undefined,
    };
  }, [
    to,
    cc,
    bcc,
    subject,
    editor,
    attachments,
    scheduledAt,
    mode,
    originalEmail,
  ]);

  // Handle send
  const handleSend = useCallback(async () => {
    const draft = buildDraft();
    await onSend(draft);
  }, [buildDraft, onSend]);

  // Handle save draft
  const handleSaveDraft = useCallback(async () => {
    if (onSaveDraft) {
      const draft = buildDraft();
      await onSaveDraft(draft);
    }
  }, [buildDraft, onSaveDraft]);

  // Validation
  const canSend = to.length > 0 && subject.trim().length > 0;

  return (
    <div
      {...getRootProps()}
      className={cn(
        'flex flex-col rounded-lg border border-gray-200 bg-gray-0',
        isDragActive && 'ring-2 ring-primary ring-offset-2',
        className
      )}
    >
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={handleFileInputChange}
        {...getInputProps()}
      />

      {/* Recipients */}
      <div className="space-y-2 border-b border-gray-200 p-4">
        {/* To */}
        <div className="flex items-start gap-3">
          <label className="w-10 flex-shrink-0 pt-2.5 text-sm font-medium text-gray-500">
            {t('to')}
          </label>
          <div className="min-w-0 flex-1">
            <RecipientInput
              value={to}
              onChange={setTo}
              suggestions={suggestedContacts}
              autoFocus={mode === 'new'}
            />
          </div>
          <button
            type="button"
            onClick={() => setShowCcBcc(!showCcBcc)}
            className="flex-shrink-0 px-2 py-2 text-sm text-gray-500 hover:text-gray-700"
          >
            {showCcBcc ? (
              <PiCaretUp className="h-4 w-4" />
            ) : (
              <PiCaretDown className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Cc/Bcc */}
        <AnimatePresence>
          {showCcBcc && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="space-y-2 overflow-hidden"
            >
              {/* Cc */}
              <div className="flex items-start gap-3">
                <label className="w-10 flex-shrink-0 pt-2.5 text-sm font-medium text-gray-500">
                  {t('cc')}
                </label>
                <div className="min-w-0 flex-1">
                  <RecipientInput
                    value={cc}
                    onChange={setCc}
                    suggestions={suggestedContacts}
                  />
                </div>
              </div>

              {/* Bcc */}
              <div className="flex items-start gap-3">
                <label className="w-10 flex-shrink-0 pt-2.5 text-sm font-medium text-gray-500">
                  {t('bcc')}
                </label>
                <div className="min-w-0 flex-1">
                  <RecipientInput
                    value={bcc}
                    onChange={setBcc}
                    suggestions={suggestedContacts}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Subject */}
        <div className="flex items-center gap-3">
          <label className="w-10 flex-shrink-0 text-sm font-medium text-gray-500">
            {t('subject')}
          </label>
          <Input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder={t('subject')}
            className="flex-1"
            variant="flat"
          />
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1">
        <EditorContext.Provider value={{ editor }}>
          <EditorToolbar
            editor={editor}
            onAttach={handleAttachClick}
            onInsertEmoji={handleInsertEmoji}
            translations={{
              bold: t('toolbar.bold'),
              italic: t('toolbar.italic'),
              underline: t('toolbar.underline'),
              bulletList: t('toolbar.bulletList'),
              numberedList: t('toolbar.numberedList'),
              alignLeft: t('toolbar.alignLeft'),
              alignCenter: t('toolbar.alignCenter'),
              alignRight: t('toolbar.alignRight'),
              insertLink: t('toolbar.insertLink'),
              linkPrompt: t('toolbar.linkPrompt'),
              addAttachment: t('addAttachment'),
            }}
          />
          <EditorContent
            editor={editor}
            className="overflow-y-auto"
            style={{ minHeight: minEditorHeight }}
          />
        </EditorContext.Provider>
      </div>

      {/* Attachments */}
      {attachments.length > 0 && (
        <div className="border-t border-gray-200 p-4">
          <AttachmentPreview
            attachments={attachments}
            onRemove={handleRemoveAttachment}
            compact
          />
        </div>
      )}

      {/* Drag overlay */}
      <AnimatePresence>
        {isDragActive && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex items-center justify-center rounded-lg bg-primary/10 backdrop-blur-sm"
          >
            <div className="text-center">
              <PiPaperclip className="mx-auto h-12 w-12 text-primary" />
              <p className="mt-2 text-lg font-medium text-primary">
                {t('dropFilesHere')}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Actions */}
      <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3">
        <div className="flex items-center gap-2">
          {/* Send button */}
          <Button
            color="primary"
            onClick={handleSend}
            disabled={!canSend || isSending}
            isLoading={isSending}
            className="gap-2"
          >
            <PiPaperPlaneTilt className="h-4 w-4" />
            {scheduledAt ? (
              <span>{t('sendScheduled')}</span>
            ) : (
              <span>{t('send')}</span>
            )}
          </Button>

          {/* Schedule */}
          <SchedulePicker value={scheduledAt} onChange={setScheduledAt} />

          {/* Templates - Navigate to dedicated page */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => router.push(`${routes.email.templates}?mode=select`)}
            className="gap-1.5"
            title={t('insertTemplate')}
          >
            <PiFileText className="h-4 w-4" />
            <span>{t('useTemplate')}</span>
          </Button>
        </div>

        <div className="flex items-center gap-2">
          {/* Save draft */}
          {onSaveDraft && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleSaveDraft}
              disabled={isSavingDraft}
              isLoading={isSavingDraft}
            >
              {t('saveDraft')}
            </Button>
          )}

          {/* Discard */}
          <ActionIcon
            variant="text"
            size="lg"
            onClick={onDiscard}
            className="text-gray-500 hover:text-red-600"
            title={t('discard')}
          >
            <PiTrash className="h-5 w-5" />
          </ActionIcon>
        </div>
      </div>
    </div>
  );
}

export default ComposeForm;
