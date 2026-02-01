'use client';

import { useState, useRef } from 'react';
import { useTranslations } from 'next-intl';
import cn from '@/utils/class-names';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { ActionIcon } from '@/components/ui/action-icon';
import { Input } from '@/components/ui/input';
import CheckboxComponent from '@/components/ui/checkbox-component';
import SimpleBar from '@/components/ui/simplebar';
import { useHover } from '@/hooks/use-hover';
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
  PiCaretDown,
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

interface EmailListItemProps {
  email: EmailItem;
  onSelect: () => void;
  onToggleStar: () => void;
  onToggleRead: () => void;
  onDelete: () => void;
  onArchive: () => void;
}

function EmailListItem({
  email,
  onSelect,
  onToggleStar,
  onToggleRead,
  onDelete,
  onArchive,
}: EmailListItemProps) {
  const t = useTranslations('email');
  const hoverRef = useRef<HTMLDivElement>(null);
  const isHover = useHover(hoverRef);
  const [isChecked, setIsChecked] = useState(false);
  const { setSelectedEmailId, selectedEmailId } = useEmailLayout();

  const isActive = selectedEmailId === email.id;

  const handleClick = () => {
    onSelect();
    setSelectedEmailId(email.id);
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
    <div
      ref={hoverRef}
      onClick={handleClick}
      className={cn(
        'group relative flex cursor-pointer gap-3 border-b border-gray-200 px-4 py-3 transition-colors',
        isActive && 'border-l-2 border-l-primary bg-primary/5',
        !isActive && 'hover:bg-gray-50',
        !email.isRead && 'bg-gray-50'
      )}
    >
      {/* Checkbox and Avatar column */}
      <div className="flex flex-shrink-0 items-start gap-3">
        {/* Checkbox - show on hover or when checked */}
        <div
          className={cn(
            'flex h-10 w-6 items-center justify-center',
            !isHover && !isChecked && 'opacity-0'
          )}
          onClick={(e) => e.stopPropagation()}
        >
          <CheckboxComponent
            checked={isChecked}
            value={isChecked}
            onChange={() => setIsChecked(!isChecked)}
            size="sm"
          />
        </div>

        {/* Avatar */}
        {email.from.avatar ? (
          <img
            src={email.from.avatar}
            alt={email.from.name}
            className="h-10 w-10 rounded-full object-cover"
          />
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-200 text-sm font-medium text-gray-600">
            {getInitials(email.from.name)}
          </div>
        )}
      </div>

      {/* Email content */}
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center justify-between gap-2">
          <span
            className={cn(
              'truncate text-sm',
              !email.isRead ? 'font-semibold text-gray-900' : 'text-gray-700'
            )}
          >
            {email.from.name}
          </span>
          <div className="flex flex-shrink-0 items-center gap-2">
            {email.hasAttachment && (
              <PiPaperclip className="h-4 w-4 text-gray-500" />
            )}
            <span className="text-xs text-gray-500">
              {formatDate(email.date)}
            </span>
          </div>
        </div>

        <div className="mb-1">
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
          <p className="line-clamp-1 text-sm text-gray-500">{email.preview}</p>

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

      {/* Star button */}
      <div className="flex flex-shrink-0 items-start pt-1">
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

      {/* Hover actions */}
      <AnimatePresence>
        {isHover && (
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }}
            className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1 rounded-lg bg-gray-0 px-2 py-1 shadow-md"
            onClick={(e) => e.stopPropagation()}
          >
            <ActionIcon
              variant="text"
              size="sm"
              onClick={onArchive}
              title={t('list.actions.archive')}
              className="text-gray-500 hover:text-gray-700"
            >
              <PiArchive className="h-4 w-4" />
            </ActionIcon>
            <ActionIcon
              variant="text"
              size="sm"
              onClick={onDelete}
              title={t('list.actions.delete')}
              className="text-gray-500 hover:text-red-600"
            >
              <PiTrash className="h-4 w-4" />
            </ActionIcon>
            <ActionIcon
              variant="text"
              size="sm"
              onClick={onToggleRead}
              title={
                email.isRead ? t('preview.markUnread') : t('preview.markRead')
              }
              className="text-gray-500 hover:text-gray-700"
            >
              {email.isRead ? (
                <PiEnvelope className="h-4 w-4" />
              ) : (
                <PiEnvelopeOpen className="h-4 w-4" />
              )}
            </ActionIcon>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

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
  className,
}: EmailListProps) {
  const t = useTranslations('email');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectAll, setSelectAll] = useState(false);
  const { setSelectedEmailId } = useEmailLayout();

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    onSearch?.(value);
  };

  const filteredEmails = searchQuery
    ? emails.filter(
        (email) =>
          email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
          email.from.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          email.preview.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : emails;

  const unreadCount = emails.filter((e) => !e.isRead).length;
  const displayTitle = title ?? t('sidebar.inbox');

  return (
    <div className={cn('flex h-full flex-col', className)}>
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
          {showFilters && (
            <ActionIcon
              variant="text"
              size="sm"
              className="text-gray-500 hover:text-gray-700"
            >
              <PiFunnel className="h-4 w-4" />
            </ActionIcon>
          )}
        </div>

        {/* Search */}
        {showSearch && (
          <Input
            color="primary"
            type="search"
            placeholder={t('list.search')}
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            prefix={<PiMagnifyingGlass className="h-4 w-4 text-gray-500" />}
            className="w-full"
            inputClassName="h-9"
            clearable
            onClear={() => handleSearch('')}
          />
        )}
      </div>

      {/* Toolbar */}
      <div className="flex flex-shrink-0 items-center justify-between border-b border-gray-200 px-4 py-2">
        <div className="flex items-center gap-3">
          <CheckboxComponent
            checked={selectAll}
            value={selectAll}
            onChange={() => setSelectAll(!selectAll)}
            size="sm"
          />
          <button className="flex items-center gap-1 text-sm text-gray-600 hover:text-gray-900">
            <span>{t('list.selectAll')}</span>
            <PiCaretDown className="h-3 w-3" />
          </button>
        </div>

        <div className="flex items-center gap-1">
          <ActionIcon
            variant="text"
            size="sm"
            title={t('list.actions.archive')}
            className="text-gray-500 hover:text-gray-700"
          >
            <PiArchive className="h-4 w-4" />
          </ActionIcon>
          <ActionIcon
            variant="text"
            size="sm"
            title={t('list.actions.delete')}
            className="text-gray-500 hover:text-red-600"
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

      {/* Email List */}
      <SimpleBar className="flex-1">
        {filteredEmails.length > 0 ? (
          filteredEmails.map((email) => (
            <EmailListItem
              key={email.id}
              email={email}
              onSelect={() => setSelectedEmailId(email.id)}
              onToggleStar={() => onToggleStar?.(email.id)}
              onToggleRead={() => onToggleRead?.(email.id)}
              onDelete={() => onDelete?.(email.id)}
              onArchive={() => onArchive?.(email.id)}
            />
          ))
        ) : (
          <div className="flex h-full items-center justify-center p-8 text-center">
            <div>
              <PiEnvelope className="mx-auto mb-3 h-12 w-12 text-gray-300" />
              <p className="font-medium text-gray-700">{t('list.noEmails')}</p>
              <p className="mt-1 text-sm text-gray-500">
                {searchQuery
                  ? t('list.noSearchResults')
                  : t('list.noEmailsDescription')}
              </p>
            </div>
          </div>
        )}
      </SimpleBar>
    </div>
  );
}

export default EmailList;
