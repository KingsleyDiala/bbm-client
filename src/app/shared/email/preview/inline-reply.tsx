'use client';

import { useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ActionIcon } from '@/components/ui/action-icon';
import { Tooltip } from '@/components/ui/tooltip';
import cn from '@/utils/class-names';
import {
  PiPaperPlaneTilt,
  PiClock,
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
  PiSmiley,
  PiImage,
} from 'react-icons/pi';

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
  }) => void;
  /** Callback when schedule button is clicked */
  onSchedule?: (data: {
    to: string;
    cc: string[];
    bcc: string[];
    content: string;
  }) => void;
  /** Callback when attachment button is clicked */
  onAddAttachment?: () => void;
  /** Whether the reply is being sent */
  isSending?: boolean;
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
}

function ToolbarButton({ icon, label, onClick, isActive }: ToolbarButtonProps) {
  return (
    <Tooltip content={() => label} placement="top">
      <ActionIcon
        variant="text"
        size="sm"
        onClick={onClick}
        className={cn(
          'transition-colors',
          isActive
            ? 'bg-gray-200 text-gray-900'
            : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700'
        )}
        aria-label={label}
      >
        {icon}
      </ActionIcon>
    </Tooltip>
  );
}

export function InlineReply({
  to,
  cc: initialCc = [],
  onSend,
  onSchedule,
  onAddAttachment,
  isSending = false,
  className,
}: InlineReplyProps) {
  const t = useTranslations('email');
  const [showCcBcc, setShowCcBcc] = useState(false);
  const [toField, setToField] = useState(to);
  const [ccField, setCcField] = useState(initialCc.join(', '));
  const [bccField, setBccField] = useState('');
  const [content, setContent] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  // Parse comma-separated email lists
  const parseEmails = useCallback((value: string): string[] => {
    return value
      .split(',')
      .map((email) => email.trim())
      .filter((email) => email.length > 0);
  }, []);

  const handleSend = useCallback(() => {
    if (!content.trim() || !toField.trim()) return;

    onSend?.({
      to: toField,
      cc: parseEmails(ccField),
      bcc: parseEmails(bccField),
      content,
    });
  }, [toField, ccField, bccField, content, onSend, parseEmails]);

  const handleSchedule = useCallback(() => {
    if (!content.trim() || !toField.trim()) return;

    onSchedule?.({
      to: toField,
      cc: parseEmails(ccField),
      bcc: parseEmails(bccField),
      content,
    });
  }, [toField, ccField, bccField, content, onSchedule, parseEmails]);

  const canSend = content.trim().length > 0 && toField.trim().length > 0;

  return (
    <div
      className={cn(
        'border-t border-gray-200 bg-gray-0 transition-shadow',
        isFocused && 'shadow-lg',
        className
      )}
    >
      <div className="px-6 py-4">
        {/* To field */}
        <div className="mb-3 flex items-center gap-2">
          <label className="w-12 flex-shrink-0 text-sm text-gray-500">
            {t('compose.to')}:
          </label>
          <Input
            type="email"
            value={toField}
            onChange={(e) => setToField(e.target.value)}
            placeholder={t('compose.recipientPlaceholder')}
            className="flex-1"
            inputClassName="h-9 border-0 bg-transparent px-0 focus:ring-0"
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
          />
          <ActionIcon
            variant="text"
            size="sm"
            onClick={() => setShowCcBcc(!showCcBcc)}
            className="text-gray-500 hover:text-gray-700"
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
              className="overflow-hidden"
            >
              <div className="mb-3 flex items-center gap-2">
                <label className="w-12 flex-shrink-0 text-sm text-gray-500">
                  {t('compose.cc')}:
                </label>
                <Input
                  type="text"
                  value={ccField}
                  onChange={(e) => setCcField(e.target.value)}
                  placeholder={t('compose.ccPlaceholder')}
                  className="flex-1"
                  inputClassName="h-9 border-0 bg-transparent px-0 focus:ring-0"
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                />
                {ccField && (
                  <ActionIcon
                    variant="text"
                    size="sm"
                    onClick={() => setCcField('')}
                    className="text-gray-400 hover:text-gray-600"
                    aria-label={t('compose.clearCc')}
                  >
                    <PiX className="h-3 w-3" />
                  </ActionIcon>
                )}
              </div>

              <div className="mb-3 flex items-center gap-2">
                <label className="w-12 flex-shrink-0 text-sm text-gray-500">
                  {t('compose.bcc')}:
                </label>
                <Input
                  type="text"
                  value={bccField}
                  onChange={(e) => setBccField(e.target.value)}
                  placeholder={t('compose.bccPlaceholder')}
                  className="flex-1"
                  inputClassName="h-9 border-0 bg-transparent px-0 focus:ring-0"
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                />
                {bccField && (
                  <ActionIcon
                    variant="text"
                    size="sm"
                    onClick={() => setBccField('')}
                    className="text-gray-400 hover:text-gray-600"
                    aria-label={t('compose.clearBcc')}
                  >
                    <PiX className="h-3 w-3" />
                  </ActionIcon>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Message content */}
        <div className="mb-3">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder={t('compose.replyPlaceholder')}
            className="min-h-[120px] w-full resize-none rounded-lg border border-gray-200 bg-gray-0 p-3 text-sm text-gray-900 placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
          />
        </div>

        {/* Toolbar and action buttons */}
        <div className="flex items-center justify-between">
          {/* Formatting toolbar */}
          <div className="flex items-center gap-0.5">
            <ToolbarButton
              icon={<PiTextB className="h-4 w-4" />}
              label={t('compose.toolbar.bold')}
            />
            <ToolbarButton
              icon={<PiTextItalic className="h-4 w-4" />}
              label={t('compose.toolbar.italic')}
            />
            <ToolbarButton
              icon={<PiTextUnderline className="h-4 w-4" />}
              label={t('compose.toolbar.underline')}
            />
            <ToolbarButton
              icon={<PiTextStrikethrough className="h-4 w-4" />}
              label={t('compose.toolbar.strikethrough')}
            />

            <div className="mx-2 h-5 w-px bg-gray-200" />

            <ToolbarButton
              icon={<PiListBullets className="h-4 w-4" />}
              label={t('compose.toolbar.bulletList')}
            />
            <ToolbarButton
              icon={<PiListNumbers className="h-4 w-4" />}
              label={t('compose.toolbar.numberedList')}
            />

            <div className="mx-2 h-5 w-px bg-gray-200" />

            <ToolbarButton
              icon={<PiLink className="h-4 w-4" />}
              label={t('compose.toolbar.insertLink')}
            />
            <ToolbarButton
              icon={<PiImage className="h-4 w-4" />}
              label={t('compose.toolbar.insertImage')}
            />
            <ToolbarButton
              icon={<PiSmiley className="h-4 w-4" />}
              label={t('compose.insertEmoji')}
            />
            <ToolbarButton
              icon={<PiPaperclip className="h-4 w-4" />}
              label={t('compose.addAttachment')}
              onClick={onAddAttachment}
            />
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <Tooltip
              content={() => t('compose.scheduling.title')}
              placement="top"
            >
              <Button
                variant="outline"
                size="sm"
                onClick={handleSchedule}
                disabled={!canSend || isSending}
                className="gap-1.5"
              >
                <PiClock className="h-4 w-4" />
                <span className="hidden sm:inline">
                  {t('compose.schedule')}
                </span>
              </Button>
            </Tooltip>

            <Button
              variant="solid"
              color="primary"
              size="sm"
              onClick={handleSend}
              disabled={!canSend || isSending}
              isLoading={isSending}
              className="gap-1.5"
            >
              <PiPaperPlaneTilt className="h-4 w-4" />
              {t('compose.send')}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default InlineReply;
