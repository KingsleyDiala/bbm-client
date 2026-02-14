'use client';

import { useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslations } from 'next-intl';
import cn from '@/utils/class-names';
import { PiX } from 'react-icons/pi';
import { ActionIcon } from '@/components/ui/action-icon';
import { EmailSidebar, EmailLabel } from './email-sidebar';

// Animation variants for the drawer
const drawerVariants = {
  open: {
    x: 0,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  },
  closed: {
    x: '-100%',
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  },
};

// Animation variants for the backdrop
const backdropVariants = {
  visible: {
    opacity: 1,
    transition: {
      duration: 0.2,
    },
  },
  hidden: {
    opacity: 0,
    transition: {
      duration: 0.2,
    },
  },
};

export interface MobileDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeFolder?: string;
  activeLabel?: string;
  labels?: EmailLabel[];
  onFolderSelect?: (folderId: string) => void;
  onLabelSelect?: (labelId: string) => void;
  onAddLabel?: () => void;
  storageUsed?: number;
  storageTotal?: number;
  className?: string;
}

export function MobileDrawer({
  isOpen,
  onClose,
  activeFolder = 'inbox',
  activeLabel,
  labels,
  onFolderSelect,
  onLabelSelect,
  onAddLabel,
  storageUsed,
  storageTotal,
  className,
}: MobileDrawerProps) {
  const t = useTranslations('email');

  // Handle folder selection - close drawer after selection
  const handleFolderSelect = useCallback(
    (folderId: string) => {
      onFolderSelect?.(folderId);
      onClose();
    },
    [onFolderSelect, onClose]
  );

  // Handle label selection - close drawer after selection
  const handleLabelSelect = useCallback(
    (labelId: string) => {
      onLabelSelect?.(labelId);
      onClose();
    },
    [onLabelSelect, onClose]
  );

  // Handle escape key to close drawer
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  // Prevent body scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="backdrop"
            initial="hidden"
            animate="visible"
            exit="hidden"
            variants={backdropVariants}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-gray-1000/50"
            aria-hidden="true"
          />

          {/* Drawer */}
          <motion.div
            key="drawer"
            initial="closed"
            animate="open"
            exit="closed"
            variants={drawerVariants}
            className={cn(
              'fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col bg-gray-0 shadow-xl',
              className
            )}
            role="dialog"
            aria-modal="true"
            aria-label={t('sidebar.folders')}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
              <span className="text-base font-semibold text-gray-900">
                {t('title')}
              </span>
              <ActionIcon
                variant="text"
                size="sm"
                onClick={onClose}
                className="text-gray-500 hover:text-gray-700"
                aria-label={t('common.close')}
              >
                <PiX className="h-5 w-5" />
              </ActionIcon>
            </div>

            {/* Sidebar content */}
            <div className="flex-1 overflow-auto bg-gray-50">
              <EmailSidebar
                activeFolder={activeFolder}
                activeLabel={activeLabel}
                labels={labels}
                onFolderSelect={handleFolderSelect}
                onLabelSelect={handleLabelSelect}
                onAddLabel={onAddLabel}
                storageUsed={storageUsed}
                storageTotal={storageTotal}
              />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default MobileDrawer;
