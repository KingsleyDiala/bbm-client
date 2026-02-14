'use client';

import { useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import { format, isToday, isYesterday } from 'date-fns';
import { de } from 'date-fns/locale';
import cn from '@/utils/class-names';
import { ActionIcon } from '@/components/ui/action-icon';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { useHover } from '@/hooks/use-hover';
import {
  PiStar,
  PiStarFill,
  PiPaperclip,
  PiTrash,
  PiArchive,
  PiEnvelopeOpen,
  PiEnvelope,
} from 'react-icons/pi';

// Label colors mapping
const labelColors: Record<string, string> = {
  personal: 'bg-orange-500',
  work: 'bg-blue-500',
  friends: 'bg-green-500',
  family: 'bg-yellow-500',
  social: 'bg-purple-500',
  important: 'bg-red-500',
  default: 'bg-gray-400',
};

export interface EmailItemData {
  id: string;
  from: {
    name: string;
    email: string;
    avatar?: string;
  };
  subject: string;
  preview: string;
  date: Date | string;
  isRead: boolean;
  isStarred: boolean;
  hasAttachment: boolean;
  labels?: Array<{ id: string; name: string; color?: string }>;
}

export interface EmailItemProps {
  /** Email data to display */
  email: EmailItemData;
  /** Whether this item is currently selected */
  isSelected?: boolean;
  /** Callback when the item is clicked */
  onSelect?: () => void;
  /** Callback when star is toggled */
  onToggleStar?: () => void;
  /** Callback when read status is toggled */
  onToggleRead?: () => void;
  /** Callback when delete is clicked */
  onDelete?: () => void;
  /** Callback when archive is clicked */
  onArchive?: () => void;
  /** Callback when checkbox state changes */
  onCheckboxChange?: (checked: boolean) => void;
  /** Whether the checkbox is checked */
  isChecked?: boolean;
  /** Custom class name */
  className?: string;
}

// Animation variants for hover actions
const hoverActionsVariants = {
  initial: { opacity: 0, x: 10 },
  animate: {
    opacity: 1,
    x: 0,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  },
  exit: {
    opacity: 0,
    x: 10,
    transition: { duration: 0.15 },
  },
};

// Selection scale animation
const selectionVariants = {
  initial: { scale: 1 },
  selected: {
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  },
};

/**
 * Get initials from a name
 */
function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

/**
 * Format the email date for display
 */
function formatEmailDate(date: Date | string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;

  if (isToday(dateObj)) {
    return format(dateObj, 'HH:mm');
  }

  if (isYesterday(dateObj)) {
    return 'Gestern';
  }

  // Within last 7 days, show day name
  const daysDiff = Math.floor(
    (Date.now() - dateObj.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (daysDiff < 7) {
    return format(dateObj, 'EEEE', { locale: de });
  }

  // Otherwise show date
  return format(dateObj, 'dd.MM.yy');
}

/**
 * Get label color class
 */
function getLabelColor(label: { id: string; name: string; color?: string }): string {
  if (label.color) {
    return label.color;
  }
  const lowerName = label.name.toLowerCase();
  return labelColors[lowerName] || labelColors.default;
}

export function EmailItem({
  email,
  isSelected = false,
  onSelect,
  onToggleStar,
  onToggleRead,
  onDelete,
  onArchive,
  onCheckboxChange,
  isChecked = false,
  className,
}: EmailItemProps) {
  const t = useTranslations('email');
  const hoverRef = useRef<HTMLDivElement>(null);
  const isHover = useHover(hoverRef);
  const [localChecked, setLocalChecked] = useState(isChecked);

  const handleCheckboxChange = () => {
    const newValue = !localChecked;
    setLocalChecked(newValue);
    onCheckboxChange?.(newValue);
  };

  const handleClick = (e: React.MouseEvent) => {
    // Prevent selection when clicking on action buttons
    if ((e.target as HTMLElement).closest('[data-action-button]')) {
      return;
    }
    onSelect?.();
  };

  return (
    <motion.div
      ref={hoverRef}
      variants={selectionVariants}
      initial="initial"
      animate={isSelected ? 'selected' : 'initial'}
      onClick={handleClick}
      className={cn(
        'group relative flex cursor-pointer gap-3 border-b border-gray-200 px-4 py-3 transition-all duration-150',
        isSelected && 'border-l-2 border-l-primary bg-primary/5',
        !isSelected && 'hover:bg-gray-50',
        !email.isRead && !isSelected && 'bg-gray-50/80',
        className
      )}
    >
      {/* Checkbox and Avatar column */}
      <div className="flex flex-shrink-0 items-start gap-3">
        {/* Checkbox - show on hover or when checked */}
        <div
          className={cn(
            'flex h-10 w-6 items-center justify-center transition-opacity duration-150',
            !isHover && !localChecked && 'opacity-0'
          )}
          data-action-button
          onClick={(e) => e.stopPropagation()}
        >
          <CheckboxComponent
            checked={localChecked}
            value={localChecked}
            onChange={handleCheckboxChange}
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
          <div
            className={cn(
              'flex h-10 w-10 items-center justify-center rounded-full text-sm font-medium',
              !email.isRead
                ? 'bg-primary/10 text-primary'
                : 'bg-gray-200 text-gray-600'
            )}
          >
            {getInitials(email.from.name)}
          </div>
        )}
      </div>

      {/* Email content */}
      <div className="min-w-0 flex-1">
        {/* First row: Sender name + meta */}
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
              <PiPaperclip className="h-4 w-4 text-gray-400" />
            )}
            <span className="text-xs text-gray-500">
              {formatEmailDate(email.date)}
            </span>
          </div>
        </div>

        {/* Second row: Subject */}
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

        {/* Third row: Preview + labels */}
        <div className="flex items-center justify-between gap-2">
          <p className="line-clamp-1 text-sm text-gray-500">{email.preview}</p>

          {/* Label dots */}
          {email.labels && email.labels.length > 0 && (
            <div className="flex flex-shrink-0 gap-1">
              {email.labels.slice(0, 3).map((label) => (
                <span
                  key={label.id}
                  className={cn(
                    'h-2 w-2 rounded-full',
                    getLabelColor(label)
                  )}
                  title={label.name}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Star button */}
      <div className="flex flex-shrink-0 items-start pt-1" data-action-button>
        <ActionIcon
          variant="text"
          size="sm"
          onClick={(e) => {
            e.stopPropagation();
            onToggleStar?.();
          }}
          className={cn(
            'transition-colors',
            email.isStarred
              ? 'text-yellow-500 hover:text-yellow-600'
              : 'text-gray-400 hover:text-yellow-500'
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
            variants={hoverActionsVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1 rounded-lg bg-gray-0 px-2 py-1 shadow-md"
            data-action-button
            onClick={(e) => e.stopPropagation()}
          >
            <ActionIcon
              variant="text"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onArchive?.();
              }}
              title={t('list.actions.archive')}
              className="text-gray-500 hover:text-gray-700"
            >
              <PiArchive className="h-4 w-4" />
            </ActionIcon>
            <ActionIcon
              variant="text"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onDelete?.();
              }}
              title={t('list.actions.delete')}
              className="text-gray-500 hover:text-red-600"
            >
              <PiTrash className="h-4 w-4" />
            </ActionIcon>
            <ActionIcon
              variant="text"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                onToggleRead?.();
              }}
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
    </motion.div>
  );
}

export default EmailItem;
