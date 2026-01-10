'use client';

import React, { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslations, useLocale } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Title } from '@/components/ui/text';
import { auditLogsApi } from '@/data/api/audit/audit-logs-api';
import { convertAuditLogsToTimelineData } from '@/types/audit-logs';
import { Spinner } from '@heroui/react';
import SimpleBar from 'simplebar-react';
import TimelineComponent from '../ui/timeline-component';
import type { SupportedLocale } from '@/utils/translation-helpers';

interface AuditHistoryModalProps {
  entityType: string;
  entityId: string;
  entityName?: string;
  onClose: () => void;
}

export function AuditHistoryModal({
  entityType,
  entityId,
  entityName,
  onClose,
}: AuditHistoryModalProps) {
  const t = useTranslations('common');
  const locale = useLocale() as SupportedLocale;

  const {
    data: auditLogs,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ['audit-logs', entityType, entityId],
    queryFn: () => auditLogsApi.getEntityAuditLogs(entityType, entityId),
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  const timelineData = useMemo(() => {
    if (!auditLogs || !Array.isArray(auditLogs)) {
      return [];
    }
    return convertAuditLogsToTimelineData(auditLogs, t, locale);
  }, [auditLogs, t, locale]);

  const handleRetry = () => {
    refetch();
  };

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <Title as="h2" className="text-xl font-semibold">
          {t('audit.historyTitle')}
          {entityName && (
            <span className="text-muted-foreground ml-2 text-sm font-normal">
              - {entityName}
            </span>
          )}
        </Title>
      </div>

      {/* Body */}
      <SimpleBar className="max-h-[70vh]">
        <div className="mb-6">
          {isLoading && (
            <div className="flex items-center justify-center py-12">
              <div className="flex flex-col items-center space-y-4">
                <Spinner size="lg" color="primary" />
                <p className="text-muted-foreground text-sm">
                  {t('audit.loadingHistory')}
                </p>
              </div>
            </div>
          )}

          {!!error && (
            <div className="flex flex-col items-center justify-center space-y-4 py-12">
              <div className="bg-destructive/10 rounded-lg p-4 text-center">
                <p className="text-destructive text-sm font-medium">
                  {t('audit.errorLoadingHistory')}
                </p>
                <p className="text-muted-foreground mt-1 text-xs">
                  {error instanceof Error ? error.message : 'An error occurred'}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleRetry}
                className="mt-4"
              >
                {t('audit.retryLoading')}
              </Button>
            </div>
          )}

          {!isLoading && !error && timelineData.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12">
              <p className="text-muted-foreground text-center text-sm">
                {t('audit.noHistoryFound')}
              </p>
            </div>
          )}

          {!isLoading && !error && timelineData.length > 0 && (
            <div className="flex justify-center py-4">
              <div className="w-full max-w-2xl">
                <TimelineComponent data={timelineData} />
              </div>
            </div>
          )}
        </div>
      </SimpleBar>

      {/* Footer */}
      <div className="flex justify-end">
        <Button variant="outline" onClick={onClose}>
          {t('close')}
        </Button>
      </div>
    </div>
  );
}
