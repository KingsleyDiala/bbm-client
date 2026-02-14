'use client';

import React from 'react';
import toast from 'react-hot-toast';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import { QUERY_KEYS } from '@/config/query-config';
import { documentLayoutConfigApi } from '@/data/api/fs-manager/finSuite/document-layout-config-api';
import type { UpdateLayoutConfigRequest } from '@/types/document-layout-config';
import { isAxiosError } from 'axios';
import ApiError from '@/components/ui/api-error';
import DocumentLayoutConfigForm from './form';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { useTranslations } from 'next-intl';

interface DocumentLayoutConfigFormViewProps {
  className?: string;
}

const DocumentLayoutConfigFormView = ({
  className,
}: DocumentLayoutConfigFormViewProps) => {
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();
  const t = useTranslations('common');

  // Fetch existing global configuration
  const {
    isLoading: isConfigLoading,
    error: configError,
    refetch: refetchConfig,
  } = useQuery({
    queryKey: [QUERY_KEYS.DOCUMENT_LAYOUT_CONFIGS],
    queryFn: () => documentLayoutConfigApi.getCurrent(),
    placeholderData: (previousData) => previousData,
    refetchOnWindowFocus: false,
  });

  // Update mutation for global configuration
  const saveMutation = useMutation({
    mutationFn: (data: UpdateLayoutConfigRequest & { logo?: File }) => {
      return documentLayoutConfigApi.updateGlobal(data);
    },
    onSuccess: (response) => {
      if (response.success) {
        // Use API's translated success message
        toast.success(response.message || 'Configuration saved successfully');

        /**
         * Optimization: Update cache with response data instead of refetching
         * The API response already contains the updated configuration,
         * so we can update the cache directly without making another API call
         */
        if (response.data) {
          // Update the cache with the new data
          queryClient.setQueryData(
            [QUERY_KEYS.DOCUMENT_LAYOUT_CONFIGS],
            response
          );
          // Also invalidate to trigger re-renders in components watching this query
          queryClient.invalidateQueries({
            queryKey: [QUERY_KEYS.DOCUMENT_LAYOUT_CONFIGS],
          });
        }
      } else {
        throw new Error(response.message || 'Unknown error');
      }
    },
    onError: (error) => {
      const errorMessage =
        isAxiosError(error) && error.response?.data?.message
          ? error.response.data.message
          : 'Error saving configuration';
      showError(errorMessage, { title: t('error') });
    },
  });

  const handleSave = async (
    data: UpdateLayoutConfigRequest & { logo?: File }
  ) => {
    await saveMutation.mutateAsync(data);
  };

  // Show error if config failed to load
  if (configError) {
    const apiError = isAxiosError(configError)
      ? {
          status: configError.response?.status || 500,
          message: configError.response?.data?.message || configError.message,
        }
      : configError instanceof Error
      ? configError
      : { status: 500, message: 'Error loading configuration' };

    return (
      <div className={className}>
        <ApiError
          error={apiError}
          retry={refetchConfig}
          className="min-h-[400px]"
        />
      </div>
    );
  }

  return (
    <div className={className}>
      <div className="space-y-6">
        {/* Loading State */}
        {isConfigLoading ? (
          <div className="py-8 text-center">
            <LoadingSpinner />
          </div>
        ) : (
          /* Global Configuration Form */
          <DocumentLayoutConfigForm
            onSave={handleSave}
            onCancel={() => {}} // No cancel needed in this context
            isLoading={saveMutation.isPending}
            onSaveSuccess={() => {
              // Trigger after successful save to help form detect updates
              queryClient.invalidateQueries({
                queryKey: [QUERY_KEYS.DOCUMENT_LAYOUT_CONFIGS],
              });
            }}
          />
        )}
      </div>
    </div>
  );
};

export default DocumentLayoutConfigFormView;
