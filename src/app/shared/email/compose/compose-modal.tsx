'use client';

import { useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslations } from 'next-intl';
import {
  PiX,
  PiArrowsOutSimple,
  PiArrowsInSimple,
  PiMinus,
} from 'react-icons/pi';
import cn from '@/utils/class-names';
import { useMedia } from '@/hooks/use-media';
import { ActionIcon } from '@/components/ui/action-icon';
import { useStackedModal } from '../../modal-views/modal-stack';
import { ComposeForm, type ComposeMode, type EmailDraft } from './compose-form';
import type { SuggestedContact } from './recipient-input';
import type { EmailTemplate } from './template-selector';
import type { EmailRecipient } from './recipient-input';

/**
 * Modal size state
 */
type ModalSize = 'minimized' | 'normal' | 'maximized';

/**
 * Original email data for reply/forward
 */
export interface OriginalEmail {
  id: string;
  from: EmailRecipient;
  to: EmailRecipient[];
  cc?: EmailRecipient[];
  subject: string;
  body: string;
}

interface ComposeModalProps {
  /** Initial draft data */
  initialDraft?: Partial<EmailDraft>;
  /** Compose mode */
  mode?: ComposeMode;
  /** Original email (for reply/forward) */
  originalEmail?: OriginalEmail;
  /** Suggested contacts for autocomplete */
  suggestedContacts?: SuggestedContact[];
  /** Available email templates */
  templates?: EmailTemplate[];
  /** Loading templates */
  isLoadingTemplates?: boolean;
  /** Callback when email is sent */
  onSend: (draft: EmailDraft) => Promise<void>;
  /** Callback when draft is saved */
  onSaveDraft?: (draft: EmailDraft) => Promise<void>;
  /** Callback when modal is closed */
  onClose?: () => void;
  /** Default size */
  defaultSize?: ModalSize;
  /** Allow minimizing */
  allowMinimize?: boolean;
  /** Allow maximizing */
  allowMaximize?: boolean;
}

/**
 * Modal header with controls
 */
function ComposeModalHeader({
  mode,
  size,
  onMinimize,
  onMaximize,
  onRestore,
  onClose,
  allowMinimize,
  allowMaximize,
  isMobile,
}: {
  mode: ComposeMode;
  size: ModalSize;
  onMinimize: () => void;
  onMaximize: () => void;
  onRestore: () => void;
  onClose: () => void;
  allowMinimize: boolean;
  allowMaximize: boolean;
  isMobile: boolean;
}) {
  const t = useTranslations('email.compose');

  const getModeTitle = () => {
    switch (mode) {
      case 'reply':
        return 'Antworten';
      case 'replyAll':
        return 'Allen antworten';
      case 'forward':
        return 'Weiterleiten';
      default:
        return t('newMessage');
    }
  };

  return (
    <div
      className={cn(
        'flex items-center justify-between border-b border-gray-200 px-4 py-3',
        'bg-gray-50'
      )}
    >
      <h2 className="text-base font-semibold text-gray-900">
        {getModeTitle()}
      </h2>

      <div className="flex items-center gap-1">
        {/* Minimize (desktop only) */}
        {allowMinimize && !isMobile && size !== 'minimized' && (
          <ActionIcon
            variant="text"
            size="sm"
            onClick={onMinimize}
            className="text-gray-500 hover:text-gray-700"
            title="Minimieren"
          >
            <PiMinus className="h-4 w-4" />
          </ActionIcon>
        )}

        {/* Maximize/Restore (desktop only) */}
        {allowMaximize && !isMobile && (
          <ActionIcon
            variant="text"
            size="sm"
            onClick={size === 'maximized' ? onRestore : onMaximize}
            className="text-gray-500 hover:text-gray-700"
            title={size === 'maximized' ? 'Wiederherstellen' : 'Maximieren'}
          >
            {size === 'maximized' ? (
              <PiArrowsInSimple className="h-4 w-4" />
            ) : (
              <PiArrowsOutSimple className="h-4 w-4" />
            )}
          </ActionIcon>
        )}

        {/* Close */}
        <ActionIcon
          variant="text"
          size="sm"
          onClick={onClose}
          className="text-gray-500 hover:text-gray-700"
          title="Schließen"
        >
          <PiX className="h-5 w-5" />
        </ActionIcon>
      </div>
    </div>
  );
}

/**
 * Minimized compose bar
 */
function MinimizedBar({
  mode,
  subject,
  onRestore,
  onClose,
}: {
  mode: ComposeMode;
  subject: string;
  onRestore: () => void;
  onClose: () => void;
}) {
  const t = useTranslations('email.compose');

  const getModeTitle = () => {
    switch (mode) {
      case 'reply':
        return 'Antworten';
      case 'replyAll':
        return 'Allen antworten';
      case 'forward':
        return 'Weiterleiten';
      default:
        return t('newMessage');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.95 }}
      className={cn(
        'fixed bottom-4 right-4 z-50 flex items-center gap-3 rounded-lg border border-gray-200 bg-gray-0 shadow-lg',
        'cursor-pointer px-4 py-3 transition-shadow hover:shadow-xl'
      )}
      onClick={onRestore}
    >
      <div className="min-w-0 flex-1">
        <div className="text-sm font-medium text-gray-900">
          {getModeTitle()}
        </div>
        <div className="truncate text-xs text-gray-500">
          {subject || 'Kein Betreff'}
        </div>
      </div>
      <div className="flex items-center gap-1">
        <ActionIcon
          variant="text"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            onRestore();
          }}
          className="text-gray-500 hover:text-gray-700"
        >
          <PiArrowsOutSimple className="h-4 w-4" />
        </ActionIcon>
        <ActionIcon
          variant="text"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          className="text-gray-500 hover:text-gray-700"
        >
          <PiX className="h-4 w-4" />
        </ActionIcon>
      </div>
    </motion.div>
  );
}

/**
 * ComposeModal - Full compose modal/drawer for new emails and replies/forwards
 */
export function ComposeModal({
  initialDraft,
  mode = 'new',
  originalEmail,
  suggestedContacts = [],
  templates = [],
  isLoadingTemplates = false,
  onSend,
  onSaveDraft,
  onClose,
  defaultSize = 'normal',
  allowMinimize = true,
  allowMaximize = true,
}: ComposeModalProps) {
  const { closeModal } = useStackedModal();
  const isMobile = useMedia('(max-width: 767px)', false);

  const [size, setSize] = useState<ModalSize>(
    isMobile ? 'maximized' : defaultSize
  );
  const [subject, setSubject] = useState(initialDraft?.subject || '');
  const [isSending, setIsSending] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);

  // Update subject state for minimized bar
  useEffect(() => {
    if (initialDraft?.subject) {
      setSubject(initialDraft.subject);
    }
  }, [initialDraft?.subject]);

  // Force maximized on mobile
  useEffect(() => {
    if (isMobile && size !== 'minimized') {
      setSize('maximized');
    }
  }, [isMobile, size]);

  const handleMinimize = useCallback(() => {
    setSize('minimized');
  }, []);

  const handleMaximize = useCallback(() => {
    setSize('maximized');
  }, []);

  const handleRestore = useCallback(() => {
    setSize('normal');
  }, []);

  const handleClose = useCallback(() => {
    closeModal();
    onClose?.();
  }, [closeModal, onClose]);

  const handleSend = useCallback(
    async (draft: EmailDraft) => {
      setIsSending(true);
      try {
        await onSend(draft);
        handleClose();
      } finally {
        setIsSending(false);
      }
    },
    [onSend, handleClose]
  );

  const handleSaveDraft = useCallback(
    async (draft: EmailDraft) => {
      if (!onSaveDraft) return;
      setIsSavingDraft(true);
      try {
        await onSaveDraft(draft);
        // Update subject for minimized bar
        setSubject(draft.subject);
      } finally {
        setIsSavingDraft(false);
      }
    },
    [onSaveDraft]
  );

  // Get size classes
  const getSizeClasses = () => {
    if (isMobile) {
      return 'fixed inset-0 z-50';
    }

    switch (size) {
      case 'maximized':
        return 'fixed inset-4 z-50';
      case 'normal':
      default:
        return 'fixed bottom-4 right-4 z-50 w-[600px] max-w-[calc(100vw-2rem)]';
    }
  };

  // Render minimized bar
  if (size === 'minimized') {
    return (
      <MinimizedBar
        mode={mode}
        subject={subject}
        onRestore={handleRestore}
        onClose={handleClose}
      />
    );
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.95 }}
        transition={{ duration: 0.2 }}
        className={cn(
          getSizeClasses(),
          'flex flex-col overflow-hidden rounded-lg border border-gray-200 bg-gray-0 shadow-2xl'
        )}
      >
        {/* Header */}
        <ComposeModalHeader
          mode={mode}
          size={size}
          onMinimize={handleMinimize}
          onMaximize={handleMaximize}
          onRestore={handleRestore}
          onClose={handleClose}
          allowMinimize={allowMinimize}
          allowMaximize={allowMaximize}
          isMobile={isMobile}
        />

        {/* Form */}
        <div className="min-h-0 flex-1 overflow-hidden">
          <ComposeForm
            initialDraft={{
              ...initialDraft,
              subject: initialDraft?.subject || subject,
            }}
            mode={mode}
            originalEmail={originalEmail}
            suggestedContacts={suggestedContacts}
            templates={templates}
            isLoadingTemplates={isLoadingTemplates}
            onSend={handleSend}
            onSaveDraft={onSaveDraft ? handleSaveDraft : undefined}
            onDiscard={handleClose}
            isSending={isSending}
            isSavingDraft={isSavingDraft}
            className="h-full border-0"
            minEditorHeight={size === 'maximized' ? 400 : 200}
          />
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

/**
 * ComposeModalContent - Use this as content for useStackedModal
 *
 * @example
 * const { openModal, closeModal } = useStackedModal();
 *
 * openModal(
 *   <ComposeModalContent
 *     mode="new"
 *     onSend={async (draft) => { ... }}
 *     onClose={closeModal}
 *   />,
 *   { size: 'full', className: 'p-0 max-w-none' }
 * );
 */
export function ComposeModalContent({
  onClose,
  ...props
}: Omit<ComposeModalProps, 'onClose'> & { onClose: () => void }) {
  return <ComposeModal {...props} onClose={onClose} />;
}

export default ComposeModal;
