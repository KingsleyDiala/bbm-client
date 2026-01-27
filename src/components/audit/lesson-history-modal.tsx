'use client';

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useTranslations, useLocale } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Title, Text } from '@/components/ui/text';
import { Badge } from '@/components/ui/badge';
import { auditLogsApi } from '@/data/api/audit/audit-logs-api';
import { Spinner } from '@heroui/react';
import SimpleBar from 'simplebar-react';
import { cn } from '@/lib/utils';
import { format, parseISO } from 'date-fns';
import { de, enUS } from 'date-fns/locale';
import {
  PiPlus,
  PiPencilSimple,
  PiTrash,
  PiUser,
  PiCalendar,
  PiClock,
  PiArrowsClockwise,
} from 'react-icons/pi';
import type { AuditLogEntry } from '@/types/audit-logs';

const LIMIT = 20;
const DESCRIPTION_PREVIEW_LENGTH = 150;

interface LessonHistoryModalProps {
  lessonId: string;
  onClose: () => void;
}

// Change item structure
interface ChangeItem {
  field: string;
  oldValue: string | null;
  newValue: string | null;
  rawOldValue?: string | null;
  rawNewValue?: string | null;
}

// Parsed audit entry for display
interface ParsedAuditEntry {
  id: string;
  action: 'CREATE' | 'UPDATE' | 'DELETE';
  timestamp: Date;
  userName: string;
  userEmail: string;
  changes: ChangeItem[];
}

// Field name labels
const getFieldLabel = (
  field: string,
  t: ReturnType<typeof useTranslations>
): string => {
  const fieldLabels: Record<string, string> = {
    instructor_id: t('lessonHistory.fields.instructor'),
    status: t('lessonHistory.fields.status'),
    start: t('lessonHistory.fields.startTime'),
    end: t('lessonHistory.fields.endTime'),
    students_id: t('lessonHistory.fields.students'),
    chapter_id: t('lessonHistory.fields.chapters'),
    description: t('lessonHistory.fields.description'),
    training_course_id: t('lessonHistory.fields.course'),
    archived_at: t('lessonHistory.fields.archivedAt'),
  };
  return fieldLabels[field] || field.replace(/_/g, ' ');
};

// Strip HTML tags from rich text content
const stripHtmlTags = (html: string): string => {
  if (!html || typeof html !== 'string') return '';
  // Remove HTML tags and decode common entities
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
};

// Truncate long text
const truncateText = (text: string, maxLength: number = 100): string => {
  if (!text || text.length <= maxLength) return text;
  return `${text.substring(0, maxLength)}...`;
};

// Check if text needs truncation
const needsTruncation = (
  text: string,
  maxLength: number = DESCRIPTION_PREVIEW_LENGTH
): boolean => {
  return !!text && text.length > maxLength;
};

// Get full plain text for description (for "see more" display)
const getFullPlainText = (value: any): string => {
  if (value === null || value === undefined) return '';
  const plainText = stripHtmlTags(String(value));
  return plainText;
};

// Format value for display
const formatValue = (field: string, value: any, locale: string): string => {
  if (value === null || value === undefined) return '-';

  // Handle rich text description - truncate for preview
  if (field === 'description') {
    const plainText = stripHtmlTags(String(value));
    if (!plainText) return '-';
    return truncateText(plainText, DESCRIPTION_PREVIEW_LENGTH);
  }

  // Handle dates
  if (field === 'start' || field === 'end' || field === 'archived_at') {
    try {
      const date = typeof value === 'string' ? parseISO(value) : value;
      return format(date, 'PPp', { locale: locale === 'de' ? de : enUS });
    } catch {
      return String(value);
    }
  }

  // Handle status
  if (field === 'status') {
    const statusLabels: Record<string, string> = {
      GEPLANT: locale === 'de' ? 'Geplant' : 'Scheduled',
      ABGESCHLOSSEN: locale === 'de' ? 'Abgeschlossen' : 'Completed',
      ABGESAGT: locale === 'de' ? 'Abgesagt' : 'Cancelled',
      VERSCHOBEN: locale === 'de' ? 'Verschoben' : 'Rescheduled',
      VERPASST: locale === 'de' ? 'Verpasst' : 'Missed',
      ARCHIVIERT: locale === 'de' ? 'Archiviert' : 'Archived',
    };
    return statusLabels[value] || value;
  }

  // Handle arrays
  if (Array.isArray(value)) {
    return value.length > 0 ? `${value.length} items` : '-';
  }

  // Handle objects
  if (typeof value === 'object') {
    return JSON.stringify(value);
  }

  return String(value);
};

// Parse audit log changes
const parseAuditLogChanges = (
  newValues: Record<string, any>,
  locale: string
): ChangeItem[] => {
  const changes: ChangeItem[] = [];

  if (!newValues) return changes;

  // Handle CREATE action (newData format)
  if (newValues.newData) {
    for (const [field, value] of Object.entries(newValues.newData)) {
      // Skip internal fields
      if (
        field === 'id' ||
        field === 'created_at' ||
        field === 'updated_at' ||
        field === 'tenant_id'
      ) {
        continue;
      }
      const changeItem: ChangeItem = {
        field,
        oldValue: null,
        newValue: formatValue(field, value, locale),
      };
      // Store raw value for description to enable "see more"
      if (field === 'description') {
        changeItem.rawNewValue = getFullPlainText(value);
      }
      changes.push(changeItem);
    }
    return changes;
  }

  // Handle UPDATE action (old/new format)
  for (const [field, change] of Object.entries(newValues)) {
    if (
      typeof change === 'object' &&
      change !== null &&
      'old' in change &&
      'new' in change
    ) {
      const changeItem: ChangeItem = {
        field,
        oldValue: formatValue(field, change.old, locale),
        newValue: formatValue(field, change.new, locale),
      };
      // Store raw values for description to enable "see more"
      if (field === 'description') {
        changeItem.rawOldValue = getFullPlainText(change.old);
        changeItem.rawNewValue = getFullPlainText(change.new);
      }
      changes.push(changeItem);
    }
  }

  return changes;
};

// Parse audit logs for display
const parseAuditLogs = (
  logs: AuditLogEntry[],
  locale: string
): ParsedAuditEntry[] => {
  if (!Array.isArray(logs)) return [];

  return logs
    .map((log) => ({
      id: log.id,
      action: log.action as 'CREATE' | 'UPDATE' | 'DELETE',
      timestamp: new Date(log.created_at),
      userName: log.account?.User
        ? `${log.account.User.first_name} ${log.account.User.last_name}`.trim()
        : 'Unknown User',
      userEmail: log.account?.email || '',
      changes: parseAuditLogChanges(log.new_values, locale),
    }))
    .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
};

// Action badge component
const ActionBadge = ({
  action,
  t,
}: {
  action: 'CREATE' | 'UPDATE' | 'DELETE';
  t: ReturnType<typeof useTranslations>;
}) => {
  const config = {
    CREATE: {
      label: t('lessonHistory.actions.created'),
      color: 'success' as const,
      icon: <PiPlus className="h-3 w-3" />,
    },
    UPDATE: {
      label: t('lessonHistory.actions.updated'),
      color: 'warning' as const,
      icon: <PiPencilSimple className="h-3 w-3" />,
    },
    DELETE: {
      label: t('lessonHistory.actions.deleted'),
      color: 'danger' as const,
      icon: <PiTrash className="h-3 w-3" />,
    },
  };

  const { label, color, icon } = config[action] || config.UPDATE;

  return (
    <Badge
      variant="flat"
      color={color}
      className="flex items-center gap-1 px-2 py-1"
    >
      {icon}
      <span>{label}</span>
    </Badge>
  );
};

// Expandable description value component
const ExpandableValue = ({
  value,
  fullValue,
  className,
  t,
}: {
  value: string | null;
  fullValue?: string | null;
  className?: string;
  t: ReturnType<typeof useTranslations>;
}) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const displayValue = value || '-';
  const hasMore = fullValue && needsTruncation(fullValue);

  if (!hasMore) {
    return <span className={className}>{displayValue}</span>;
  }

  return (
    <span className={cn(className, 'block')}>
      <span>{isExpanded ? fullValue : displayValue}</span>
      <button
        type="button"
        onClick={() => setIsExpanded(!isExpanded)}
        className="ml-1 text-xs font-medium text-primary hover:underline"
      >
        {isExpanded ? t('lessonHistory.seeLess') : t('lessonHistory.seeMore')}
      </button>
    </span>
  );
};

// Single history entry component
const HistoryEntry = ({
  entry,
  t,
  locale,
}: {
  entry: ParsedAuditEntry;
  t: ReturnType<typeof useTranslations>;
  locale: string;
}) => {
  const dateLocale = locale === 'de' ? de : enUS;

  return (
    <div className="border-muted-foreground/20 rounded-lg border bg-gray-30 p-4 shadow-sm transition-shadow hover:shadow-md">
      {/* Header */}
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <ActionBadge action={entry.action} t={t} />
        </div>
        <div className="text-muted-foreground flex items-center gap-4 text-xs">
          <span className="flex items-center gap-1">
            <PiCalendar className="h-3.5 w-3.5" />
            {format(entry.timestamp, 'PP', { locale: dateLocale })}
          </span>
          <span className="flex items-center gap-1">
            <PiClock className="h-3.5 w-3.5" />
            {format(entry.timestamp, 'p', { locale: dateLocale })}
          </span>
        </div>
      </div>

      {/* User info */}
      <div className="text-muted-foreground mb-3 flex items-center gap-2 text-sm">
        <PiUser className="h-4 w-4" />
        <span className="font-medium text-gray-700">{entry.userName}</span>
        {entry.userEmail && (
          <span className="text-xs">({entry.userEmail})</span>
        )}
      </div>

      {/* Changes table */}
      {entry.changes.length > 0 && (
        <div className="mt-3 overflow-hidden rounded-md border border-gray-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-3 py-2 text-left font-medium text-gray-600">
                  {t('lessonHistory.table.field')}
                </th>
                {entry.action === 'UPDATE' && (
                  <th className="px-3 py-2 text-left font-medium text-gray-600">
                    {t('lessonHistory.table.oldValue')}
                  </th>
                )}
                <th className="px-3 py-2 text-left font-medium text-gray-600">
                  {entry.action === 'UPDATE'
                    ? t('lessonHistory.table.newValue')
                    : t('lessonHistory.table.value')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {entry.changes.map((change, idx) => {
                const isDescription = change.field === 'description';
                return (
                  <tr key={idx} className="transition-colors hover:bg-gray-50">
                    <td className="px-3 py-2 font-medium text-gray-700">
                      {getFieldLabel(change.field, t)}
                    </td>
                    {entry.action === 'UPDATE' && (
                      <td className="px-3 py-2">
                        {isDescription ? (
                          <ExpandableValue
                            value={change.oldValue}
                            fullValue={change.rawOldValue}
                            className="inline-flex items-center gap-1 rounded bg-red-50 px-2 py-0.5 text-red-700"
                            t={t}
                          />
                        ) : (
                          <span className="inline-flex items-center gap-1 rounded bg-red-50 px-2 py-0.5 text-red-700">
                            {change.oldValue || '-'}
                          </span>
                        )}
                      </td>
                    )}
                    <td className="px-3 py-2">
                      {isDescription ? (
                        <ExpandableValue
                          value={change.newValue}
                          fullValue={change.rawNewValue}
                          className={cn(
                            'inline-flex items-center gap-1 rounded px-2 py-0.5',
                            entry.action === 'UPDATE'
                              ? 'bg-green-50 text-green-700'
                              : 'bg-blue-50 text-blue-700'
                          )}
                          t={t}
                        />
                      ) : (
                        <span
                          className={cn(
                            'inline-flex items-center gap-1 rounded px-2 py-0.5',
                            entry.action === 'UPDATE'
                              ? 'bg-green-50 text-green-700'
                              : 'bg-blue-50 text-blue-700'
                          )}
                        >
                          {change.newValue || '-'}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* No changes message */}
      {entry.changes.length === 0 && (
        <div className="text-muted-foreground rounded-md bg-gray-50 p-3 text-center text-sm">
          {t('lessonHistory.noChangesRecorded')}
        </div>
      )}
    </div>
  );
};

export function LessonHistoryModal({
  lessonId,
  onClose,
}: LessonHistoryModalProps) {
  const t = useTranslations('common');
  const locale = useLocale();
  const loadMoreRef = useRef<HTMLDivElement>(null);

  const {
    data,
    isLoading,
    error,
    refetch,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfiniteQuery({
    queryKey: ['lesson-audit-logs', lessonId],
    queryFn: async ({ pageParam }) => {
      const logs = await auditLogsApi.getEntityAuditLogs('Lesson', lessonId, {
        limit: LIMIT,
        offset: pageParam,
      });
      return logs;
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) => {
      // If we got less than LIMIT, there's no more data
      if (lastPage.length < LIMIT) return undefined;
      // Calculate offset for next page
      return allPages.flat().length;
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  // Flatten all pages into a single array
  const allAuditLogs = useMemo(() => {
    if (!data?.pages) return [];
    return data.pages.flat();
  }, [data?.pages]);

  const parsedEntries = useMemo(() => {
    if (!allAuditLogs.length) return [];
    return parseAuditLogs(allAuditLogs, locale);
  }, [allAuditLogs, locale]);

  // Intersection observer for infinite scroll
  const handleObserver = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const [entry] = entries;
      if (entry.isIntersecting && hasNextPage && !isFetchingNextPage) {
        fetchNextPage();
      }
    },
    [hasNextPage, isFetchingNextPage, fetchNextPage]
  );

  useEffect(() => {
    const element = loadMoreRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(handleObserver, {
      root: null,
      rootMargin: '100px',
      threshold: 0.1,
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, [handleObserver]);

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between border-b border-gray-200 pb-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
            <PiArrowsClockwise className="h-5 w-5 text-primary" />
          </div>
          <div>
            <Title as="h2" className="text-lg font-semibold">
              {t('lessonHistory.title')}
            </Title>
            <Text className="text-muted-foreground text-sm">
              {t('lessonHistory.subtitle')}
            </Text>
          </div>
        </div>
        {parsedEntries.length > 0 && (
          <Badge variant="outline" className="text-xs">
            {t('lessonHistory.entriesCount', { count: parsedEntries.length })}
          </Badge>
        )}
      </div>

      {/* Body */}
      <SimpleBar className="max-h-[65vh] flex-1">
        <div className="space-y-4 pb-4 pr-2">
          {isLoading && (
            <div className="flex items-center justify-center py-16">
              <div className="flex flex-col items-center space-y-4">
                <Spinner size="lg" color="primary" />
                <p className="text-muted-foreground text-sm">
                  {t('lessonHistory.loading')}
                </p>
              </div>
            </div>
          )}

          {!!error && (
            <div className="flex flex-col items-center justify-center space-y-4 py-16">
              <div className="rounded-lg bg-red-50 p-6 text-center">
                <p className="font-medium text-red-700">
                  {t('lessonHistory.errorLoading')}
                </p>
                <p className="text-muted-foreground mt-1 text-sm">
                  {error instanceof Error ? error.message : 'An error occurred'}
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={() => refetch()}>
                {t('lessonHistory.retry')}
              </Button>
            </div>
          )}

          {!isLoading && !error && parsedEntries.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
                <PiArrowsClockwise className="text-muted-foreground h-8 w-8" />
              </div>
              <p className="text-muted-foreground text-center text-sm">
                {t('lessonHistory.noHistory')}
              </p>
            </div>
          )}

          {!isLoading && !error && parsedEntries.length > 0 && (
            <div className="space-y-4">
              {parsedEntries.map((entry) => (
                <HistoryEntry
                  key={entry.id}
                  entry={entry}
                  t={t}
                  locale={locale}
                />
              ))}

              {/* Load more trigger element */}
              <div ref={loadMoreRef} className="h-1" />

              {/* Loading more indicator */}
              {isFetchingNextPage && (
                <div className="flex items-center justify-center py-4">
                  <Spinner size="sm" color="primary" />
                  <span className="text-muted-foreground ml-2 text-sm">
                    {t('lessonHistory.loadingMore')}
                  </span>
                </div>
              )}
            </div>
          )}
        </div>
      </SimpleBar>

      {/* Footer */}
      <div className="mt-4 flex justify-end border-t border-gray-200 pt-4">
        <Button variant="outline" onClick={onClose}>
          {t('close')}
        </Button>
      </div>
    </div>
  );
}

export default LessonHistoryModal;
