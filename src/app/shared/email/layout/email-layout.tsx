'use client';

import { useState, useCallback, createContext, useContext } from 'react';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { useMedia } from '@/hooks/use-media';
import cn from '@/utils/class-names';
import { PiCaretLeft, PiList } from 'react-icons/pi';
import { ActionIcon } from '@/components/ui/action-icon';

// Animation variants for smooth transitions
const sidebarVariants = {
  open: {
    width: 'auto',
    opacity: 1,
    x: 0,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  },
  collapsed: {
    width: 0,
    opacity: 0,
    x: -20,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  },
};

const listVariants = {
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  },
  hidden: {
    opacity: 0,
    x: -20,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  },
};

const previewVariants = {
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  },
  hidden: {
    opacity: 0,
    x: 20,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  },
};

// Context for managing email layout state
interface EmailLayoutContextType {
  selectedEmailId: string | null;
  setSelectedEmailId: (id: string | null) => void;
  /** Ordered list of email IDs in current view (for prev/next navigation) */
  emailIds: string[];
  setEmailIds: (ids: string[]) => void;
  isSidebarOpen: boolean;
  toggleSidebar: () => void;
  showPreview: boolean;
  setShowPreview: (show: boolean) => void;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
}

const EmailLayoutContext = createContext<EmailLayoutContextType | undefined>(
  undefined
);

export function useEmailLayout() {
  const context = useContext(EmailLayoutContext);
  if (!context) {
    throw new Error(
      'useEmailLayout must be used within an EmailLayoutProvider'
    );
  }
  return context;
}

export interface EmailLayoutProps {
  sidebar?: React.ReactNode;
  list?: React.ReactNode;
  preview?: React.ReactNode;
  children?: React.ReactNode;
  className?: string;
}

export function EmailLayout({
  sidebar,
  list,
  preview,
  children,
  className,
}: EmailLayoutProps) {
  const t = useTranslations('email');
  const isMobile = useMedia('(max-width: 767px)', false);
  const isTablet = useMedia(
    '(min-width: 768px) and (max-width: 1023px)',
    false
  );
  const isDesktop = useMedia('(min-width: 1024px)', false);

  const [selectedEmailId, setSelectedEmailId] = useState<string | null>(null);
  const [emailIds, setEmailIds] = useState<string[]>([]);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [showPreview, setShowPreview] = useState(false);

  const toggleSidebar = useCallback(() => {
    setIsSidebarOpen((prev) => !prev);
  }, []);

  const handleSelectEmail = useCallback((id: string | null) => {
    setSelectedEmailId(id);
    if (id) {
      setShowPreview(true);
    }
  }, []);

  const handleClosePreview = useCallback(() => {
    setShowPreview(false);
    setSelectedEmailId(null);
  }, []);

  const contextValue: EmailLayoutContextType = {
    selectedEmailId,
    setSelectedEmailId: handleSelectEmail,
    emailIds,
    setEmailIds,
    isSidebarOpen,
    toggleSidebar,
    showPreview,
    setShowPreview,
    isMobile,
    isTablet,
    isDesktop,
  };

  // Mobile Layout: Show list or preview (not both)
  if (isMobile) {
    return (
      <EmailLayoutContext.Provider value={contextValue}>
        <div
          className={cn(
            'relative flex h-[calc(100vh-180px)] w-full flex-col overflow-hidden rounded-lg border border-gray-200 bg-gray-0',
            className
          )}
        >
          <AnimatePresence mode="wait">
            {showPreview && selectedEmailId ? (
              <motion.div
                key="preview"
                initial="hidden"
                animate="visible"
                exit="hidden"
                variants={previewVariants}
                className="flex h-full flex-col"
              >
                {/* Mobile preview header with back button */}
                <div className="flex items-center gap-2 border-b border-gray-200 px-4 py-3">
                  <ActionIcon
                    variant="text"
                    size="sm"
                    onClick={handleClosePreview}
                    className="text-gray-600 hover:text-gray-900"
                  >
                    <PiCaretLeft className="h-5 w-5" />
                  </ActionIcon>
                  <span className="text-sm font-medium text-gray-700">
                    {t('preview.backToList')}
                  </span>
                </div>
                <div className="flex-1 overflow-hidden">{preview}</div>
              </motion.div>
            ) : (
              <motion.div
                key="list"
                initial="hidden"
                animate="visible"
                exit="hidden"
                variants={listVariants}
                className="h-full overflow-auto"
              >
                {list}
              </motion.div>
            )}
          </AnimatePresence>
          {children}
        </div>
      </EmailLayoutContext.Provider>
    );
  }

  // Tablet Layout: Two columns (list + preview), collapsible sidebar
  if (isTablet) {
    return (
      <EmailLayoutContext.Provider value={contextValue}>
        <div
          className={cn(
            'relative flex h-[calc(100vh-180px)] w-full overflow-hidden rounded-lg border border-gray-200 bg-gray-0',
            className
          )}
        >
          {/* Collapsible Sidebar */}
          <AnimatePresence mode="wait">
            {isSidebarOpen && (
              <motion.div
                initial="collapsed"
                animate="open"
                exit="collapsed"
                variants={sidebarVariants}
                className="flex h-full w-56 flex-shrink-0 flex-col border-r border-gray-200 bg-gray-50"
              >
                <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
                  <span className="text-sm font-semibold text-gray-900">
                    {t('sidebar.folders')}
                  </span>
                  <ActionIcon
                    variant="text"
                    size="sm"
                    onClick={toggleSidebar}
                    className="text-gray-600 hover:text-gray-900"
                  >
                    <PiCaretLeft className="h-4 w-4" />
                  </ActionIcon>
                </div>
                <div className="flex-1 overflow-auto">{sidebar}</div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Toggle sidebar button when collapsed */}
          {!isSidebarOpen && (
            <div className="flex h-full w-12 flex-shrink-0 items-start justify-center border-r border-gray-200 bg-gray-50 pt-4">
              <ActionIcon
                variant="text"
                size="sm"
                onClick={toggleSidebar}
                className="text-gray-600 hover:text-gray-900"
              >
                <PiList className="h-5 w-5" />
              </ActionIcon>
            </div>
          )}

          {/* Email List */}
          <div className="flex h-full w-80 flex-shrink-0 flex-col overflow-hidden border-r border-gray-200">
            {list}
          </div>

          {/* Preview Pane */}
          <div className="flex h-full flex-1 flex-col overflow-hidden">
            <AnimatePresence mode="wait">
              {selectedEmailId ? (
                <motion.div
                  key="preview"
                  initial="hidden"
                  animate="visible"
                  exit="hidden"
                  variants={previewVariants}
                  className="h-full overflow-hidden"
                >
                  {preview}
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex h-full items-center justify-center text-gray-500"
                >
                  {t('preview.selectEmailToView')}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          {children}
        </div>
      </EmailLayoutContext.Provider>
    );
  }

  // Desktop Layout: Three columns (sidebar + list + preview)
  return (
    <EmailLayoutContext.Provider value={contextValue}>
      <div
        className={cn(
          'relative flex h-[calc(100vh-180px)] w-full overflow-hidden rounded-lg border border-gray-200 bg-gray-0',
          className
        )}
      >
        {/* Sidebar */}
        <AnimatePresence mode="wait">
          {isSidebarOpen && (
            <motion.div
              initial="collapsed"
              animate="open"
              exit="collapsed"
              variants={sidebarVariants}
              className="flex h-full w-60 flex-shrink-0 flex-col border-r border-gray-200 bg-gray-50"
            >
              <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
                <span className="text-sm font-semibold text-gray-900">
                  Ordner
                </span>
                <ActionIcon
                  variant="text"
                  size="sm"
                  onClick={toggleSidebar}
                  className="text-gray-600 hover:text-gray-900"
                >
                  <PiCaretLeft className="h-4 w-4" />
                </ActionIcon>
              </div>
              <div className="flex-1 overflow-auto">{sidebar}</div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Toggle sidebar button when collapsed */}
        {!isSidebarOpen && (
          <div className="flex h-full w-12 flex-shrink-0 items-start justify-center border-r border-gray-200 bg-gray-50 pt-4">
            <ActionIcon
              variant="text"
              size="sm"
              onClick={toggleSidebar}
              className="text-gray-600 hover:text-gray-900"
            >
              <PiList className="h-5 w-5" />
            </ActionIcon>
          </div>
        )}

        {/* Email List */}
        <div className="flex h-full w-96 flex-shrink-0 flex-col overflow-hidden border-r border-gray-200">
          {list}
        </div>

        {/* Preview Pane */}
        <div className="flex h-full flex-1 flex-col overflow-hidden">
          <AnimatePresence mode="wait">
            {selectedEmailId ? (
              <motion.div
                key="preview"
                initial="hidden"
                animate="visible"
                exit="hidden"
                variants={previewVariants}
                className="h-full overflow-hidden"
              >
                {preview}
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex h-full items-center justify-center text-gray-500"
              >
                {t('preview.selectEmailToView')}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        {children}
      </div>
    </EmailLayoutContext.Provider>
  );
}

export default EmailLayout;
