'use client';

import { useState, useMemo, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import cn from '@/utils/class-names';
import { Badge } from '@/components/ui/badge';
import { ActionIcon } from '@/components/ui/action-icon';
import CheckboxComponent from '@/components/ui/checkbox-component';
import SimpleBar from '@/components/ui/simplebar';
import { PiTrash, PiArchive, PiDotsThreeVertical, PiEnvelope, PiCaretDown } from 'react-icons/pi';

import { EmailItem, type EmailItemData } from './email-item';
import { EmailFilters, type SortOption, type ReadFilter } from './email-filters';
import { EmailListSkeleton } from './email-item-skeleton';

export interface EmailListProps {
  /** List of emails to display */
  emails?: EmailItemData[];
  /** Currently selected email ID */
  selectedEmailId?: string | null;
  /** Title for the list (e.g., folder name) */
  title?: string;
  /** Unread count to display in badge */
  unreadCount?: number;
  /** Whether the list is loading */
  isLoading?: boolean;
  /** Number of skeleton items to show when loading */
  skeletonCount?: number;
  /** Whether to show the search input */
  showSearch?: boolean;
  /** Whether to show filters */
  showFilters?: boolean;
  /** Whether to show the toolbar */
  showToolbar?: boolean;
  /** Callback when an email is selected */
  onSelectEmail?: (emailId: string) => void;
  /** Callback when search query changes */
  onSearch?: (query: string) => void;
  /** Callback when star is toggled */
  onToggleStar?: (emailId: string) => void;
  /** Callback when read status is toggled */
  onToggleRead?: (emailId: string) => void;
  /** Callback when delete is clicked */
  onDelete?: (emailId: string) => void;
  /** Callback when bulk delete is triggered */
  onBulkDelete?: (emailIds: string[]) => void;
  /** Callback when archive is clicked */
  onArchive?: (emailId: string) => void;
  /** Callback when bulk archive is triggered */
  onBulkArchive?: (emailIds: string[]) => void;
  /** Callback when refresh/check for new email is clicked */
  onRefresh?: () => void;
  /** Whether a refresh is in progress */
  isRefreshing?: boolean;
  /** Custom class name */
  className?: string;
}

// Animation variants for empty state
const emptyStateVariants = {
  initial: { opacity: 0, y: 10 },
  animate: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  },
  exit: { opacity: 0, y: -10, transition: { duration: 0.15 } },
};

/**
 * Sort emails by the specified option
 */
function sortEmails(emails: EmailItemData[], sortBy: SortOption): EmailItemData[] {
  const sorted = [...emails];

  switch (sortBy) {
    case 'recent':
      return sorted.sort((a, b) => {
        const dateA = typeof a.date === 'string' ? new Date(a.date) : a.date;
        const dateB = typeof b.date === 'string' ? new Date(b.date) : b.date;
        return dateB.getTime() - dateA.getTime();
      });
    case 'oldest':
      return sorted.sort((a, b) => {
        const dateA = typeof a.date === 'string' ? new Date(a.date) : a.date;
        const dateB = typeof b.date === 'string' ? new Date(b.date) : b.date;
        return dateA.getTime() - dateB.getTime();
      });
    case 'subject':
      return sorted.sort((a, b) => a.subject.localeCompare(b.subject, 'de'));
    default:
      return sorted;
  }
}

/**
 * Filter emails by search query and read status
 */
function filterEmails(
  emails: EmailItemData[],
  searchQuery: string,
  readFilter: ReadFilter
): EmailItemData[] {
  let filtered = emails;

  // Filter by search query
  if (searchQuery) {
    const query = searchQuery.toLowerCase();
    filtered = filtered.filter(
      (email) =>
        email.subject.toLowerCase().includes(query) ||
        email.from.name.toLowerCase().includes(query) ||
        email.from.email.toLowerCase().includes(query) ||
        email.preview.toLowerCase().includes(query)
    );
  }

  // Filter by read status
  if (readFilter === 'read') {
    filtered = filtered.filter((email) => email.isRead);
  } else if (readFilter === 'unread') {
    filtered = filtered.filter((email) => !email.isRead);
  }

  return filtered;
}

export function EmailList({
  emails = [],
  selectedEmailId,
  title,
  unreadCount,
  isLoading = false,
  skeletonCount = 5,
  showSearch = true,
  showFilters = true,
  showToolbar = true,
  onSelectEmail,
  onSearch,
  onToggleStar,
  onToggleRead,
  onDelete,
  onBulkDelete,
  onArchive,
  onBulkArchive,
  onRefresh,
  isRefreshing = false,
  className,
}: EmailListProps) {
  const t = useTranslations('email');

  // Filter and sort state
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('recent');
  const [readFilter, setReadFilter] = useState<ReadFilter>('all');

  // Selection state
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [selectAll, setSelectAll] = useState(false);

  // Compute filtered and sorted emails
  const processedEmails = useMemo(() => {
    const filtered = filterEmails(emails, searchQuery, readFilter);
    return sortEmails(filtered, sortBy);
  }, [emails, searchQuery, readFilter, sortBy]);

  // Compute unread count
  const computedUnreadCount = unreadCount ?? emails.filter((e) => !e.isRead).length;
  const displayTitle = title ?? t('sidebar.inbox');

  // Handle search change
  const handleSearchChange = useCallback(
    (query: string) => {
      setSearchQuery(query);
      onSearch?.(query);
    },
    [onSearch]
  );

  // Handle checkbox change for individual email
  const handleCheckboxChange = useCallback(
    (emailId: string, checked: boolean) => {
      setSelectedIds((prev) => {
        const next = new Set(prev);
        if (checked) {
          next.add(emailId);
        } else {
          next.delete(emailId);
        }
        return next;
      });
    },
    []
  );

  // Handle select all toggle
  const handleSelectAllChange = useCallback(() => {
    if (selectAll) {
      setSelectedIds(new Set());
      setSelectAll(false);
    } else {
      setSelectedIds(new Set(processedEmails.map((e) => e.id)));
      setSelectAll(true);
    }
  }, [selectAll, processedEmails]);

  // Handle bulk delete
  const handleBulkDelete = useCallback(() => {
    if (selectedIds.size > 0) {
      onBulkDelete?.(Array.from(selectedIds));
      setSelectedIds(new Set());
      setSelectAll(false);
    }
  }, [selectedIds, onBulkDelete]);

  // Handle bulk archive
  const handleBulkArchive = useCallback(() => {
    if (selectedIds.size > 0) {
      onBulkArchive?.(Array.from(selectedIds));
      setSelectedIds(new Set());
      setSelectAll(false);
    }
  }, [selectedIds, onBulkArchive]);

  // Loading state
  if (isLoading) {
    return <EmailListSkeleton count={skeletonCount} className={className} />;
  }

  return (
    <div className={cn('flex h-full flex-col', className)}>
      {/* Header */}
      <div className="flex-shrink-0 border-b border-gray-200 px-4 py-3">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-gray-900">{displayTitle}</h2>
            {computedUnreadCount > 0 && (
              <Badge size="sm" variant="flat" className="bg-primary/10 text-primary">
                {t('list.newCount', { count: computedUnreadCount })}
              </Badge>
            )}
          </div>
        </div>

        {/* Filters */}
        {(showSearch || showFilters) && (
          <EmailFilters
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
            sortBy={sortBy}
            onSortChange={setSortBy}
            readFilter={readFilter}
            onReadFilterChange={setReadFilter}
            showSearch={showSearch}
            showSort={showFilters}
            showReadFilter={showFilters}
            onRefresh={onRefresh}
            isRefreshing={isRefreshing}
          />
        )}
      </div>

      {/* Toolbar */}
      {showToolbar && (
        <div className="flex flex-shrink-0 items-center justify-between border-b border-gray-200 px-4 py-2">
          <div className="flex items-center gap-3">
            <CheckboxComponent
              checked={selectAll}
              value={selectAll}
              onChange={handleSelectAllChange}
              size="sm"
            />
            <button
              type="button"
              onClick={handleSelectAllChange}
              className="flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900"
            >
              <span>
                {selectedIds.size > 0
                  ? t('list.selectedCount', { count: selectedIds.size })
                  : t('list.selectAll')}
              </span>
              <PiCaretDown className="h-3 w-3" />
            </button>
          </div>

          <div className="flex items-center gap-1">
            <ActionIcon
              variant="text"
              size="sm"
              title={t('list.actions.archive')}
              onClick={handleBulkArchive}
              disabled={selectedIds.size === 0}
              className={cn(
                'transition-colors',
                selectedIds.size > 0
                  ? 'text-gray-500 hover:text-gray-700'
                  : 'cursor-not-allowed text-gray-300'
              )}
            >
              <PiArchive className="h-4 w-4" />
            </ActionIcon>
            <ActionIcon
              variant="text"
              size="sm"
              title={t('list.actions.delete')}
              onClick={handleBulkDelete}
              disabled={selectedIds.size === 0}
              className={cn(
                'transition-colors',
                selectedIds.size > 0
                  ? 'text-gray-500 hover:text-red-600'
                  : 'cursor-not-allowed text-gray-300'
              )}
            >
              <PiTrash className="h-4 w-4" />
            </ActionIcon>
            <ActionIcon
              variant="text"
              size="sm"
              title={t('list.actions.moreOptions')}
              className="text-gray-500 hover:text-gray-700"
            >
              <PiDotsThreeVertical className="h-4 w-4" />
            </ActionIcon>
          </div>
        </div>
      )}

      {/* Email List */}
      <SimpleBar className="flex-1">
        <AnimatePresence mode="wait">
          {processedEmails.length > 0 ? (
            <motion.div
              key="list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {processedEmails.map((email) => (
                <EmailItem
                  key={email.id}
                  email={email}
                  isSelected={selectedEmailId === email.id}
                  isChecked={selectedIds.has(email.id)}
                  onSelect={() => onSelectEmail?.(email.id)}
                  onToggleStar={() => onToggleStar?.(email.id)}
                  onToggleRead={() => onToggleRead?.(email.id)}
                  onDelete={() => onDelete?.(email.id)}
                  onArchive={() => onArchive?.(email.id)}
                  onCheckboxChange={(checked) => handleCheckboxChange(email.id, checked)}
                />
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              variants={emptyStateVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="flex h-full min-h-[300px] flex-col items-center justify-center p-8 text-center"
            >
              <div className="mb-4 rounded-full bg-gray-100 p-4">
                <PiEnvelope className="h-10 w-10 text-gray-400" />
              </div>
              <h3 className="mb-1 font-medium text-gray-900">{t('list.noEmails')}</h3>
              <p className="text-sm text-gray-500">
                {searchQuery
                  ? t('list.noSearchResults')
                  : t('list.noEmailsDescription')}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </SimpleBar>
    </div>
  );
}

export default EmailList;
