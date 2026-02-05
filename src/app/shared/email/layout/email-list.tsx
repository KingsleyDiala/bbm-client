'use client';

import { useState, useCallback, useMemo, forwardRef } from 'react';
import { useTranslations } from 'next-intl';
import cn from '@/utils/class-names';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { ActionIcon } from '@/components/ui/action-icon';
import { Input } from '@/components/ui/input';
import { Popover } from '@/components/ui/popover';
import CheckboxComponent from '@/components/ui/checkbox-component';
import SimpleBar from '@/components/ui/simplebar';
import {
  PiMagnifyingGlass,
  PiStar,
  PiStarFill,
  PiPaperclip,
  PiDotsThreeVertical,
  PiTrash,
  PiArchive,
  PiEnvelopeOpen,
  PiEnvelope,
  PiFunnel,
  PiArrowsClockwise,
  PiSortAscending,
  PiCheckSquare,
  PiX,
  PiCheck,
} from 'react-icons/pi';
import { useEmailLayout } from './email-layout';

// Email item interface
export interface EmailItem {
  id: string;
  from: {
    name: string;
    email: string;
    avatar?: string;
  };
  subject: string;
  preview: string;
  date: Date;
  isRead: boolean;
  isStarred: boolean;
  hasAttachment: boolean;
  labels?: string[];
}

type SortOption = 'recent' | 'oldest' | 'unread';

// Animation variants for list items
const listItemVariants = {
  initial: {
    opacity: 0,
    y: 8,
  },
  animate: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring',
      stiffness: 400,
      damping: 30,
      delay: index * 0.03,
    },
  }),
  exit: {
    opacity: 0,
    x: -30,
    transition: {
      duration: 0.15,
    },
  },
};

interface EmailListItemProps {
  email: EmailItem;
  index: number;
  selectMode: boolean;
  isChecked: boolean;
  onCheckChange: (checked: boolean) => void;
  onSelect: () => void;
  onToggleStar: () => void;
  onToggleRead: () => void;
  onDelete: () => void;
  onArchive: () => void;
}

const EmailListItem = forwardRef<HTMLDivElement, EmailListItemProps>(function EmailListItem({
  email,
  index,
  selectMode,
  isChecked,
  onCheckChange,
  onSelect,
  onToggleStar,
  onToggleRead,
  onDelete,
  onArchive,
}, ref) {
  const t = useTranslations('email');
  const { selectedEmailId } = useEmailLayout();
  const [isHover, setIsHover] = useState(false);

  const isActive = selectedEmailId === email.id;

  const handleClick = () => {
    if (selectMode) {
      onCheckChange(!isChecked);
    } else {
      onSelect();
    }
  };

  const formatDate = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (days === 0) {
      return date.toLocaleTimeString('de-DE', {
        hour: '2-digit',
        minute: '2-digit',
      });
    } else if (days === 1) {
      return t('list.dateFormat.yesterday');
    } else if (days < 7) {
      return date.toLocaleDateString('de-DE', { weekday: 'short' });
    } else {
      return date.toLocaleDateString('de-DE', {
        day: '2-digit',
        month: '2-digit',
      });
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <motion.div
      ref={ref}
      variants={listItemVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      custom={index}
      layout
      onClick={handleClick}
      onMouseEnter={() => setIsHover(true)}
      onMouseLeave={() => setIsHover(false)}
      className={cn(
        'group relative flex cursor-pointer gap-3 border-b border-gray-200 px-3 py-2.5 transition-colors',
        isActive && !selectMode && 'border-l-2 border-l-primary bg-primary/15',
        isChecked && selectMode && 'bg-primary/10',
        !isActive && !isChecked && 'hover:bg-gray-50',
        !email.isRead && !isActive && !isChecked && 'bg-gray-50/80'
      )}
    >
      {/* Checkbox (select mode) or Unread indicator dot */}
      <div className="flex flex-shrink-0 items-center">
        <AnimatePresence mode="wait">
          {selectMode ? (
            <motion.div
              key="checkbox"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              transition={{ duration: 0.15 }}
              onClick={(e) => e.stopPropagation()}
            >
              <CheckboxComponent
                checked={isChecked}
                value={isChecked}
                onChange={() => onCheckChange(!isChecked)}
                size="sm"
              />
            </motion.div>
          ) : (
            <motion.div
              key="dot"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              transition={{ duration: 0.15 }}
              className={cn(
                'h-2 w-2 rounded-full transition-colors',
                !email.isRead ? 'bg-primary' : 'bg-transparent'
              )}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Avatar */}
      <div className="flex-shrink-0">
        {email.from.avatar ? (
          <img
            src={email.from.avatar}
            alt={email.from.name}
            className="h-9 w-9 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-200 text-xs font-medium text-gray-600">
            {getInitials(email.from.name)}
          </div>
        )}
      </div>

      {/* Email content */}
      <div className="min-w-0 flex-1">
        <div className="mb-0.5 flex items-center justify-between gap-2">
          <span
            className={cn(
              'truncate text-sm',
              !email.isRead ? 'font-semibold text-gray-900' : 'text-gray-800'
            )}
          >
            {email.from.name}
          </span>
          <div className="flex flex-shrink-0 items-center gap-1.5">
            {email.hasAttachment && (
              <PiPaperclip className="h-3.5 w-3.5 text-gray-500" />
            )}
            <span className="text-xs text-gray-500">
              {formatDate(email.date)}
            </span>
          </div>
        </div>

        <div className="mb-0.5">
          <span
            className={cn(
              'line-clamp-1 text-sm',
              !email.isRead ? 'font-medium text-gray-900' : 'text-gray-700'
            )}
          >
            {email.subject}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <p className="line-clamp-1 text-xs text-gray-500">{email.preview}</p>

          {/* Labels */}
          {email.labels && email.labels.length > 0 && (
            <div className="flex flex-shrink-0 gap-1">
              {email.labels.slice(0, 2).map((label) => (
                <Badge key={label} size="sm" variant="flat" className="text-xs">
                  {label}
                </Badge>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Star button (hidden in select mode) */}
      {!selectMode && (
        <div className="flex flex-shrink-0 items-start pt-0.5">
          <ActionIcon
            variant="text"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onToggleStar();
            }}
            className={cn(
              'text-gray-400 hover:text-yellow-500',
              email.isStarred && 'text-yellow-500'
            )}
          >
            {email.isStarred ? (
              <PiStarFill className="h-4 w-4" />
            ) : (
              <PiStar className="h-4 w-4" />
            )}
          </ActionIcon>
        </div>
      )}

      {/* Hover actions (hidden in select mode) */}
      {!selectMode && (
        <AnimatePresence>
          {isHover && (
            <motion.div
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.12 }}
              className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-0.5 rounded-lg bg-gray-0 px-1.5 py-1 shadow-md"
              onClick={(e) => e.stopPropagation()}
            >
              <ActionIcon
                variant="text"
                size="sm"
                onClick={onArchive}
                title={t('list.actions.archive')}
                className="text-gray-600 hover:text-gray-800"
              >
                <PiArchive className="h-3.5 w-3.5" />
              </ActionIcon>
              <ActionIcon
                variant="text"
                size="sm"
                onClick={onDelete}
                title={t('list.actions.delete')}
                className="text-gray-600 hover:text-red-600"
              >
                <PiTrash className="h-3.5 w-3.5" />
              </ActionIcon>
              <ActionIcon
                variant="text"
                size="sm"
                onClick={onToggleRead}
                title={
                  email.isRead
                    ? t('preview.markUnread')
                    : t('preview.markRead')
                }
                className="text-gray-600 hover:text-gray-800"
              >
                {email.isRead ? (
                  <PiEnvelope className="h-3.5 w-3.5" />
                ) : (
                  <PiEnvelopeOpen className="h-3.5 w-3.5" />
                )}
              </ActionIcon>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </motion.div>
  );
});

export interface EmailListProps {
  emails?: EmailItem[];
  title?: string;
  showSearch?: boolean;
  showFilters?: boolean;
  onSearch?: (query: string) => void;
  onToggleStar?: (emailId: string) => void;
  onToggleRead?: (emailId: string) => void;
  onDelete?: (emailId: string) => void;
  onArchive?: (emailId: string) => void;
  /** Called when an email is opened/selected (for auto-marking as read) */
  onEmailOpen?: (email: EmailItem) => void;
  /** Callback when refresh/check for new email is clicked */
  onRefresh?: () => void;
  /** Whether a refresh is in progress */
  isRefreshing?: boolean;
  className?: string;
}

export function EmailList({
  emails = [],
  title,
  showSearch = true,
  showFilters = true,
  onSearch,
  onToggleStar,
  onToggleRead,
  onDelete,
  onArchive,
  onEmailOpen,
  onRefresh,
  isRefreshing = false,
  className,
}: EmailListProps) {
  const t = useTranslations('email');
  const [searchQuery, setSearchQuery] = useState('');
  const [isMoreMenuOpen, setIsMoreMenuOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('recent');
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const { setSelectedEmailId, selectedEmailId } = useEmailLayout();

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    onSearch?.(value);
  };

  const filteredEmails = useMemo(() => {
    let result = searchQuery
      ? emails.filter(
          (email) =>
            email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
            email.from.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            email.preview.toLowerCase().includes(searchQuery.toLowerCase())
        )
      : [...emails];

    switch (sortBy) {
      case 'recent':
        result.sort((a, b) => b.date.getTime() - a.date.getTime());
        break;
      case 'oldest':
        result.sort((a, b) => a.date.getTime() - b.date.getTime());
        break;
      case 'unread':
        result.sort((a, b) => {
          if (a.isRead === b.isRead) return b.date.getTime() - a.date.getTime();
          return a.isRead ? 1 : -1;
        });
        break;
    }

    return result;
  }, [emails, searchQuery, sortBy]);

  const unreadCount = emails.filter((e) => !e.isRead).length;
  const displayTitle = title ?? t('sidebar.inbox');

  // Select mode handlers
  const handleEnterSelectMode = useCallback(() => {
    setSelectMode(true);
    setSelectedIds(new Set());
    setIsMoreMenuOpen(false);
  }, []);

  const handleExitSelectMode = useCallback(() => {
    setSelectMode(false);
    setSelectedIds(new Set());
  }, []);

  const handleCheckChange = useCallback(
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

  const selectAll = useMemo(
    () =>
      filteredEmails.length > 0 &&
      filteredEmails.every((e) => selectedIds.has(e.id)),
    [filteredEmails, selectedIds]
  );

  const handleSelectAll = useCallback(() => {
    if (selectAll) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredEmails.map((e) => e.id)));
    }
  }, [selectAll, filteredEmails]);

  // Toolbar actions — operate on selected IDs in select mode, or the active email otherwise
  const handleToolbarArchive = useCallback(() => {
    if (selectMode && selectedIds.size > 0) {
      selectedIds.forEach((id) => onArchive?.(id));
      handleExitSelectMode();
    } else if (selectedEmailId) {
      onArchive?.(selectedEmailId);
    }
  }, [selectMode, selectedIds, selectedEmailId, onArchive, handleExitSelectMode]);

  const handleToolbarDelete = useCallback(() => {
    if (selectMode && selectedIds.size > 0) {
      selectedIds.forEach((id) => onDelete?.(id));
      handleExitSelectMode();
    } else if (selectedEmailId) {
      onDelete?.(selectedEmailId);
    }
  }, [selectMode, selectedIds, selectedEmailId, onDelete, handleExitSelectMode]);

  const handleToolbarToggleRead = useCallback(() => {
    if (selectMode && selectedIds.size > 0) {
      selectedIds.forEach((id) => onToggleRead?.(id));
      handleExitSelectMode();
    } else if (selectedEmailId) {
      onToggleRead?.(selectedEmailId);
    }
    setIsMoreMenuOpen(false);
  }, [
    selectMode,
    selectedIds,
    selectedEmailId,
    onToggleRead,
    handleExitSelectMode,
  ]);

  // Determine if toolbar actions should be enabled
  const hasToolbarTarget = selectMode
    ? selectedIds.size > 0
    : !!selectedEmailId;

  // Check if the selected email is read (for the more options menu in non-select mode)
  const selectedEmail = useMemo(
    () => emails.find((e) => e.id === selectedEmailId),
    [emails, selectedEmailId]
  );

  return (
    <div className={cn('flex h-full min-h-0 flex-col', className)}>
      {/* Header */}
      <div className="flex-shrink-0 border-b border-gray-200 px-4 py-3">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-semibold text-gray-900">
              {displayTitle}
            </h2>
            {unreadCount > 0 && (
              <Badge
                size="sm"
                variant="flat"
                className="bg-primary/10 text-primary"
              >
                {t('list.newCount', { count: unreadCount })}
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-1">
            {onRefresh && (
              <ActionIcon
                variant="text"
                size="sm"
                onClick={onRefresh}
                disabled={isRefreshing}
                className={cn(
                  'transition-colors',
                  isRefreshing
                    ? 'text-primary'
                    : 'text-gray-500 hover:text-gray-700'
                )}
                title={t('list.refresh')}
              >
                <PiArrowsClockwise
                  className={cn('h-4 w-4', isRefreshing && 'animate-spin')}
                />
              </ActionIcon>
            )}
            {showFilters && (
              <Popover
                isOpen={isFilterOpen}
                setIsOpen={setIsFilterOpen}
                placement="bottom-end"
                shadow="sm"
                content={() => (
                  <div className="min-w-[160px] py-1">
                    {(['recent', 'oldest', 'unread'] as SortOption[]).map(
                      (option) => (
                        <button
                          key={option}
                          type="button"
                          onClick={() => {
                            setSortBy(option);
                            setIsFilterOpen(false);
                          }}
                          className={cn(
                            'flex w-full items-center justify-between gap-3 px-4 py-2 text-left text-sm transition-colors hover:bg-gray-100',
                            sortBy === option
                              ? 'font-medium text-primary'
                              : 'text-gray-700'
                          )}
                        >
                          <span>{t(`list.sort.${option}`)}</span>
                          {sortBy === option && (
                            <PiCheck className="h-4 w-4 text-primary" />
                          )}
                        </button>
                      )
                    )}
                  </div>
                )}
              >
                <span>
                  <ActionIcon
                    variant="text"
                    size="sm"
                    className={cn(
                      'transition-colors',
                      sortBy !== 'recent'
                        ? 'text-primary'
                        : 'text-gray-600 hover:text-gray-800'
                    )}
                  >
                    <PiFunnel className="h-4 w-4" />
                  </ActionIcon>
                </span>
              </Popover>
            )}
          </div>
        </div>

        {/* Search */}
        {showSearch && (
          <Input
            color="primary"
            type="search"
            placeholder={t('list.search')}
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            prefix={<PiMagnifyingGlass className="h-4 w-4 text-gray-600" />}
            className="w-full"
            inputClassName="h-9"
            clearable
            onClear={() => handleSearch('')}
          />
        )}
      </div>

      {/* Toolbar */}
      <div className="flex flex-shrink-0 items-center justify-between border-b border-gray-200 px-4 py-1.5">
        <div className="flex items-center gap-1.5">
          <AnimatePresence mode="wait">
            {selectMode ? (
              <motion.div
                key="select-all"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.15 }}
                className="flex items-center gap-2"
              >
                <div onClick={(e) => e.stopPropagation()}>
                  <CheckboxComponent
                    checked={selectAll}
                    value={selectAll}
                    onChange={handleSelectAll}
                    size="sm"
                  />
                </div>
                <span className="text-xs text-gray-500">
                  {selectedIds.size > 0
                    ? t('list.actions.selectedCount', {
                        count: selectedIds.size,
                      })
                    : t('list.selectAll')}
                </span>
              </motion.div>
            ) : (
              <motion.div
                key="email-count"
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.15 }}
                className="flex items-center gap-1"
              >
                <PiSortAscending className="h-4 w-4 text-gray-500" />
                <span className="text-xs text-gray-500">
                  {t('list.emailCount', { count: filteredEmails.length })}
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-0.5">
          {/* Cancel select mode button */}
          <AnimatePresence>
            {selectMode && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.12 }}
              >
                <ActionIcon
                  variant="text"
                  size="sm"
                  title={t('list.actions.cancelSelection')}
                  onClick={handleExitSelectMode}
                  className="text-gray-600 hover:text-gray-800"
                >
                  <PiX className="h-4 w-4" />
                </ActionIcon>
              </motion.div>
            )}
          </AnimatePresence>

          <ActionIcon
            variant="text"
            size="sm"
            title={t('list.actions.archive')}
            onClick={handleToolbarArchive}
            disabled={!hasToolbarTarget}
            className={cn(
              'transition-colors',
              hasToolbarTarget
                ? 'text-gray-600 hover:text-gray-800'
                : 'text-gray-300'
            )}
          >
            <PiArchive className="h-4 w-4" />
          </ActionIcon>
          <ActionIcon
            variant="text"
            size="sm"
            title={t('list.actions.delete')}
            onClick={handleToolbarDelete}
            disabled={!hasToolbarTarget}
            className={cn(
              'transition-colors',
              hasToolbarTarget
                ? 'text-gray-600 hover:text-red-600'
                : 'text-gray-300'
            )}
          >
            <PiTrash className="h-4 w-4" />
          </ActionIcon>

          {/* More Options dropdown */}
          <Popover
            isOpen={isMoreMenuOpen}
            setIsOpen={setIsMoreMenuOpen}
            placement="bottom-end"
            shadow="sm"
            content={() => (
              <div className="min-w-[180px] py-1">
                {/* Select mode toggle */}
                {!selectMode && (
                  <button
                    type="button"
                    onClick={handleEnterSelectMode}
                    className="flex w-full items-center gap-3 px-4 py-2 text-left text-sm text-gray-700 transition-colors hover:bg-gray-100"
                  >
                    <PiCheckSquare className="h-4 w-4 text-gray-500" />
                    <span>{t('list.actions.select')}</span>
                  </button>
                )}

                {/* Mark as read/unread */}
                <button
                  type="button"
                  onClick={handleToolbarToggleRead}
                  disabled={!hasToolbarTarget}
                  className={cn(
                    'flex w-full items-center gap-3 px-4 py-2 text-left text-sm transition-colors',
                    hasToolbarTarget
                      ? 'text-gray-700 hover:bg-gray-100'
                      : 'cursor-not-allowed text-gray-300'
                  )}
                >
                  {selectedEmail?.isRead ? (
                    <PiEnvelope className="h-4 w-4 text-gray-500" />
                  ) : (
                    <PiEnvelopeOpen className="h-4 w-4 text-gray-500" />
                  )}
                  <span>
                    {selectedEmail?.isRead
                      ? t('preview.markUnread')
                      : t('preview.markRead')}
                  </span>
                </button>
              </div>
            )}
          >
            <span>
              <ActionIcon
                variant="text"
                size="sm"
                title={t('list.actions.moreOptions')}
                className="text-gray-600 hover:text-gray-800"
              >
                <PiDotsThreeVertical className="h-4 w-4" />
              </ActionIcon>
            </span>
          </Popover>
        </div>
      </div>

      {/* Email List */}
      <div className="min-h-0 flex-1 overflow-hidden">
        <SimpleBar className="h-full">
          <AnimatePresence mode="popLayout">
            {filteredEmails.length > 0 ? (
              filteredEmails.map((email, index) => (
                <EmailListItem
                  key={email.id}
                  email={email}
                  index={index}
                  selectMode={selectMode}
                  isChecked={selectedIds.has(email.id)}
                  onCheckChange={(checked) =>
                    handleCheckChange(email.id, checked)
                  }
                  onSelect={() => {
                    setSelectedEmailId(email.id);
                    onEmailOpen?.(email);
                  }}
                  onToggleStar={() => onToggleStar?.(email.id)}
                  onToggleRead={() => onToggleRead?.(email.id)}
                  onDelete={() => onDelete?.(email.id)}
                  onArchive={() => onArchive?.(email.id)}
                />
              ))
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex h-full items-center justify-center p-8 text-center"
              >
                <div>
                  <PiEnvelope className="mx-auto mb-3 h-12 w-12 text-gray-300" />
                  <p className="font-medium text-gray-700">
                    {t('list.noEmails')}
                  </p>
                  <p className="mt-1 text-sm text-gray-600">
                    {searchQuery
                      ? t('list.noSearchResults')
                      : t('list.noEmailsDescription')}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </SimpleBar>
      </div>
    </div>
  );
}

export default EmailList;
