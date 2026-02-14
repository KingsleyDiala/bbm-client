'use client';

import { useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { motion, AnimatePresence } from 'framer-motion';
import cn from '@/utils/class-names';
import { Input } from '@/components/ui/input';
import { ActionIcon } from '@/components/ui/action-icon';
import {
  PiMagnifyingGlass,
  PiFunnel,
  PiCaretDown,
  PiCheck,
  PiX,
  PiArrowsClockwise,
} from 'react-icons/pi';

export type SortOption = 'recent' | 'oldest' | 'subject';
export type ReadFilter = 'all' | 'read' | 'unread';

export interface EmailFiltersProps {
  /** Current search query */
  searchQuery?: string;
  /** Callback when search query changes */
  onSearchChange?: (query: string) => void;
  /** Current sort option */
  sortBy?: SortOption;
  /** Callback when sort option changes */
  onSortChange?: (sort: SortOption) => void;
  /** Current read filter */
  readFilter?: ReadFilter;
  /** Callback when read filter changes */
  onReadFilterChange?: (filter: ReadFilter) => void;
  /** Whether to show the search input */
  showSearch?: boolean;
  /** Whether to show the sort dropdown */
  showSort?: boolean;
  /** Whether to show the read filter toggle */
  showReadFilter?: boolean;
  /** Callback when refresh/check for new email is clicked */
  onRefresh?: () => void;
  /** Whether a refresh is in progress */
  isRefreshing?: boolean;
  /** Custom class name */
  className?: string;
}

// Animation variants for dropdown
const dropdownVariants = {
  initial: {
    opacity: 0,
    y: -8,
    scale: 0.95,
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: 'spring',
      stiffness: 300,
      damping: 30,
    },
  },
  exit: {
    opacity: 0,
    y: -8,
    scale: 0.95,
    transition: { duration: 0.15 },
  },
};

/**
 * Sort dropdown component
 */
function SortDropdown({
  value,
  onChange,
}: {
  value: SortOption;
  onChange: (value: SortOption) => void;
}) {
  const t = useTranslations('email');
  const [isOpen, setIsOpen] = useState(false);

  const sortOptions: { value: SortOption; label: string }[] = [
    { value: 'recent', label: t('list.sort.recent') },
    { value: 'oldest', label: t('list.sort.oldest') },
    { value: 'subject', label: t('list.sort.subject') },
  ];

  const selectedOption = sortOptions.find((opt) => opt.value === value);

  const handleSelect = useCallback(
    (sortValue: SortOption) => {
      onChange(sortValue);
      setIsOpen(false);
    },
    [onChange]
  );

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex items-center gap-1 rounded-md px-2 py-1.5 text-sm transition-colors',
          'text-gray-600 hover:bg-gray-100 hover:text-gray-900',
          isOpen && 'bg-gray-100 text-gray-900'
        )}
      >
        <span>{selectedOption?.label}</span>
        <PiCaretDown
          className={cn(
            'h-3 w-3 transition-transform',
            isOpen && 'rotate-180'
          )}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 z-10"
              onClick={() => setIsOpen(false)}
            />

            {/* Dropdown */}
            <motion.div
              variants={dropdownVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className="absolute right-0 top-full z-20 mt-1 min-w-[140px] overflow-hidden rounded-lg border border-gray-200 bg-gray-0 py-1 shadow-lg"
            >
              {sortOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleSelect(option.value)}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 px-3 py-2 text-sm transition-colors',
                    option.value === value
                      ? 'bg-primary/5 text-primary'
                      : 'text-gray-700 hover:bg-gray-50'
                  )}
                >
                  <span>{option.label}</span>
                  {option.value === value && (
                    <PiCheck className="h-4 w-4 text-primary" />
                  )}
                </button>
              ))}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

/**
 * Read filter toggle component
 */
function ReadFilterToggle({
  value,
  onChange,
}: {
  value: ReadFilter;
  onChange: (value: ReadFilter) => void;
}) {
  const t = useTranslations('email');

  const filters: { value: ReadFilter; label: string }[] = [
    { value: 'all', label: t('list.filter.all') },
    { value: 'unread', label: t('list.filter.unread') },
    { value: 'read', label: t('list.filter.read') },
  ];

  return (
    <div className="flex items-center rounded-md border border-gray-200 bg-gray-50 p-0.5">
      {filters.map((filter) => (
        <button
          key={filter.value}
          type="button"
          onClick={() => onChange(filter.value)}
          className={cn(
            'rounded px-2.5 py-1 text-xs font-medium transition-all',
            filter.value === value
              ? 'bg-gray-0 text-gray-900 shadow-sm'
              : 'text-gray-500 hover:text-gray-700'
          )}
        >
          {filter.label}
        </button>
      ))}
    </div>
  );
}

export function EmailFilters({
  searchQuery = '',
  onSearchChange,
  sortBy = 'recent',
  onSortChange,
  readFilter = 'all',
  onReadFilterChange,
  showSearch = true,
  showSort = true,
  showReadFilter = true,
  onRefresh,
  isRefreshing = false,
  className,
}: EmailFiltersProps) {
  const t = useTranslations('email');
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchQuery);

  const handleSearchChange = useCallback(
    (value: string) => {
      setLocalSearch(value);
      onSearchChange?.(value);
    },
    [onSearchChange]
  );

  const handleClearSearch = useCallback(() => {
    setLocalSearch('');
    onSearchChange?.('');
  }, [onSearchChange]);

  const hasActiveFilters = readFilter !== 'all' || localSearch.length > 0;

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {/* Main filter row */}
      <div className="flex items-center gap-2">
        {/* Search input */}
        {showSearch && (
          <div className="flex-1">
            <Input
              color="primary"
              type="search"
              placeholder={t('list.search')}
              value={localSearch}
              onChange={(e) => handleSearchChange(e.target.value)}
              prefix={<PiMagnifyingGlass className="h-4 w-4 text-gray-400" />}
              suffix={
                localSearch && (
                  <ActionIcon
                    variant="text"
                    size="sm"
                    onClick={handleClearSearch}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <PiX className="h-3.5 w-3.5" />
                  </ActionIcon>
                )
              }
              className="w-full"
              inputClassName="h-9"
            />
          </div>
        )}

        {/* Sort dropdown */}
        {showSort && onSortChange && (
          <SortDropdown value={sortBy} onChange={onSortChange} />
        )}

        {/* Check for new email button */}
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

        {/* Filter toggle button */}
        {showReadFilter && (
          <ActionIcon
            variant="text"
            size="sm"
            onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
            className={cn(
              'transition-colors',
              showAdvancedFilters || hasActiveFilters
                ? 'text-primary hover:text-primary/80'
                : 'text-gray-500 hover:text-gray-700'
            )}
            title={t('list.filter.toggle')}
          >
            <PiFunnel className="h-4 w-4" />
            {hasActiveFilters && (
              <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-primary" />
            )}
          </ActionIcon>
        )}
      </div>

      {/* Advanced filters row */}
      <AnimatePresence>
        {showAdvancedFilters && showReadFilter && onReadFilterChange && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{
              opacity: 1,
              height: 'auto',
              transition: {
                height: { type: 'spring', stiffness: 300, damping: 30 },
                opacity: { duration: 0.2 },
              },
            }}
            exit={{
              opacity: 0,
              height: 0,
              transition: {
                height: { type: 'spring', stiffness: 300, damping: 30 },
                opacity: { duration: 0.15 },
              },
            }}
            className="overflow-hidden"
          >
            <div className="flex items-center justify-between gap-3 rounded-lg bg-gray-50 p-2">
              <span className="text-sm text-gray-600">
                {t('list.filter.status')}:
              </span>
              <ReadFilterToggle
                value={readFilter}
                onChange={onReadFilterChange}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default EmailFilters;
