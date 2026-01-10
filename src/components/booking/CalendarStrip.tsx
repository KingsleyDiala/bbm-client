'use client';

/**
 * CalendarStrip - Horizontal Scrolling Date Picker
 *
 * A horizontal scrolling calendar showing days with availability indicators.
 * Supports auto-scrolling to selected date and keyboard navigation.
 */

import React, { useRef, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { format, parseISO, isToday, isTomorrow } from 'date-fns';
import { de, enUS } from 'date-fns/locale';
import { useLocale, useTranslations } from 'next-intl';
import { PiCaretLeft, PiCaretRight } from 'react-icons/pi';
import cn from '@/utils/class-names';

import { AvailableDay, DayBlockReason } from '@/store/booking';
import { dayCellVariants } from './animations';

// ============================================================================
// Types
// ============================================================================

interface CalendarStripProps {
  /** Available days data */
  days: AvailableDay[];
  /** Currently selected date (YYYY-MM-DD) */
  selectedDate: string | null;
  /** Date selection handler */
  onDateSelect: (date: string) => void;
  /** Custom class name */
  className?: string;
  /** Whether data is loading */
  isLoading?: boolean;
}

// ============================================================================
// Block Reason Icons
// ============================================================================

const BLOCK_REASON_ICONS: Record<DayBlockReason, string> = {
  vacation: '🏖️',
  sick_leave: '🤒',
  training: '📚',
  holiday: '🎄',
  no_availability: '—',
  past: '—',
  booking_window: '🚫',
};

// ============================================================================
// Day Cell Component
// ============================================================================

interface DayCellProps {
  day: AvailableDay;
  isSelected: boolean;
  onSelect: () => void;
  locale: string;
}

function DayCell({ day, isSelected, onSelect, locale }: DayCellProps) {
  const t = useTranslations('booking');
  const localeObj = locale === 'de' ? de : enUS;
  const date = parseISO(day.date);

  const isBlocked = !!day.blockedReason || !day.hasAvailability;
  const isTodayDate = isToday(date);

  // Get day label
  let dayLabel = format(date, 'EEE', { locale: localeObj });
  if (isTodayDate) {
    dayLabel = locale === 'de' ? 'Heute' : 'Today';
  } else if (isTomorrow(date)) {
    dayLabel = locale === 'de' ? 'Morgen' : 'Tomorrow';
  }

  const dayNumber = format(date, 'd');

  return (
    <motion.button
      type="button"
      variants={dayCellVariants}
      initial="initial"
      animate={isSelected ? 'selected' : 'animate'}
      whileTap={!isBlocked ? 'tap' : undefined}
      onClick={onSelect}
      disabled={isBlocked}
      className={cn(
        'group flex min-w-[72px] flex-col items-center gap-1 rounded-xl px-3 py-3 transition-all duration-200 ease-in-out',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
        isSelected && 'bg-primary text-gray-0 dark:text-gray-800',
        !isSelected && !isBlocked && 'hover:border hover:border-primary',
        // Highlight today with a ring when not selected (show even when blocked)
        !isSelected && isTodayDate && 'ring-1 ring-primary/50',
        isBlocked && 'cursor-not-allowed opacity-50'
      )}
      title={
        isBlocked
          ? day.blockedReason
            ? t(`calendar.blocked.${day.blockedReason}`)
            : t('calendar.noAvailability')
          : t('calendar.slotsAvailable', { count: day.availableSlotCount })
      }
    >
      {/* Day name */}
      <span
        className={cn(
          'text-xs font-medium',
          isSelected ? 'text-gray-0 dark:text-gray-800' : 'text-gray-500'
        )}
      >
        {dayLabel}
      </span>

      {/* Day number */}
      <span
        className={cn(
          'text-lg font-semibold',
          isSelected ? 'text-gray-0 dark:text-gray-800' : 'text-gray-900'
        )}
      >
        {dayNumber}
      </span>

      {/* Availability indicator */}
      <div className="h-5">
        {isBlocked ? (
          <span className="text-sm">
            {BLOCK_REASON_ICONS[day.blockedReason || 'no_availability']}
          </span>
        ) : (
          <span
            className={cn(
              'rounded-full px-2 py-0.5 text-xs font-medium',
              isSelected
                ? 'bg-gray-0/20 text-gray-0 dark:text-gray-800'
                : day.availableSlotCount > 10
                ? 'bg-green-100 text-green-700'
                : day.availableSlotCount > 5
                ? 'bg-yellow-100 text-yellow-700'
                : 'bg-red-100 text-red-700'
            )}
          >
            {day.availableSlotCount}
          </span>
        )}
      </div>
    </motion.button>
  );
}

// ============================================================================
// Skeleton Component
// ============================================================================

function CalendarStripSkeleton() {
  return (
    <div className="flex gap-2 overflow-hidden px-4">
      {Array.from({ length: 7 }).map((_, i) => (
        <div
          key={i}
          className="flex min-w-[72px] animate-pulse flex-col items-center gap-1 rounded-xl bg-gray-100 px-3 py-3"
        >
          <div className="h-4 w-10 rounded bg-gray-200" />
          <div className="h-6 w-6 rounded bg-gray-200" />
          <div className="h-4 w-8 rounded bg-gray-200" />
        </div>
      ))}
    </div>
  );
}

// ============================================================================
// Main Component
// ============================================================================

export default function CalendarStrip({
  days,
  selectedDate,
  onDateSelect,
  className,
  isLoading = false,
}: CalendarStripProps) {
  const t = useTranslations('booking');
  const locale = useLocale();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to selected date
  useEffect(() => {
    if (selectedDate && scrollContainerRef.current) {
      const selectedElement = scrollContainerRef.current.querySelector(
        `[data-date="${selectedDate}"]`
      );
      if (selectedElement) {
        selectedElement.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
          inline: 'center',
        });
      }
    }
  }, [selectedDate]);

  // Scroll handlers
  const scrollBy = useCallback((direction: 'left' | 'right') => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === 'left' ? -200 : 200;
      scrollContainerRef.current.scrollBy({
        left: scrollAmount,
        behavior: 'smooth',
      });
    }
  }, []);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedDate) return;

      const currentIndex = days.findIndex((d) => d.date === selectedDate);
      if (currentIndex === -1) return;

      if (e.key === 'ArrowLeft' && currentIndex > 0) {
        const prevDay = days[currentIndex - 1];
        if (!prevDay.blockedReason && prevDay.hasAvailability) {
          onDateSelect(prevDay.date);
        }
      } else if (e.key === 'ArrowRight' && currentIndex < days.length - 1) {
        const nextDay = days[currentIndex + 1];
        if (!nextDay.blockedReason && nextDay.hasAvailability) {
          onDateSelect(nextDay.date);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [days, selectedDate, onDateSelect]);

  if (isLoading) {
    return <CalendarStripSkeleton />;
  }

  return (
    <div className={cn('relative', className)}>
      {/* Left scroll button */}
      <button
        type="button"
        onClick={() => scrollBy('left')}
        className={cn(
          'absolute left-0 top-1/2 z-10 -translate-y-1/2 rounded-full bg-gray-0 p-2 shadow-md',
          'hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
          'transition-opacity'
        )}
        aria-label={t('calendar.scrollLeft')}
      >
        <PiCaretLeft className="h-5 w-5" />
      </button>

      {/* Scrollable container */}
      <div
        ref={scrollContainerRef}
        className="flex gap-2 overflow-x-auto scroll-smooth px-10 py-2 scrollbar-hide"
      >
        {days.map((day) => (
          <div key={day.date} data-date={day.date}>
            <DayCell
              day={day}
              isSelected={day.date === selectedDate}
              onSelect={() => onDateSelect(day.date)}
              locale={locale}
            />
          </div>
        ))}
      </div>

      {/* Right scroll button */}
      <button
        type="button"
        onClick={() => scrollBy('right')}
        className={cn(
          'absolute right-0 top-1/2 z-10 -translate-y-1/2 rounded-full bg-gray-0 p-2 shadow-md',
          'hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
          'transition-opacity'
        )}
        aria-label={t('calendar.scrollRight')}
      >
        <PiCaretRight className="h-5 w-5" />
      </button>
    </div>
  );
}

// ============================================================================
// Styles for hiding scrollbar
// ============================================================================

// Add to your global CSS:
// .scrollbar-hide::-webkit-scrollbar { display: none; }
// .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
