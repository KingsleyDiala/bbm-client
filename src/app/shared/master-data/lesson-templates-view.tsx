'use client';

import React from 'react';
import LessonTemplateTable from '@/app/shared/master-data/lesson-templates-list/table';
import HorizontalFormBlockWrapper from '@/app/shared/master-data/horiozontal-block';
import { useQuery } from '@tanstack/react-query';
import lessonTemplateApi from '@/data/api/fs-manager/stammdaten/lesson-template-api';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import { QUERY_KEYS } from '@/config/query-config';
import useLessonTemplateStore from 'store/fs-manager/master-data/lesson-template-store';
import { CreateTemplateButton } from '@/app/(dashboard)/fs-manager/master-data/lesson-templates/create-edit/open-template-modal';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

export default function LessonTemplatesView() {
  const store = useLessonTemplateStore();
  const { t } = useCommonTranslation();
  const { showError } = useFeedbackModal();

  // Fetch templates
  const templates = useQuery({
    queryKey: [QUERY_KEYS.LESSON_TEMPLATES],
    queryFn: lessonTemplateApi.getAll,
  });

  // Handle success
  React.useEffect(() => {
    if (templates.data) {
      store.setTemplates(templates.data.data.data);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [templates.data]);

  // Handle error
  React.useEffect(() => {
    if (templates.error) {
      showError(t('lessonTemplates.errors.loadFailed'), { title: t('error') });
    }
  }, [templates.error, t, showError]);

  return (
    <div className="@container">
      <HorizontalFormBlockWrapper
        childrenWrapperClassName="gap-0 @lg:gap-0"
        title={t('lessonTemplates.title')}
        description={t('lessonTemplates.description')}
        titleClassName="text-xl font-semibold"
      >
        <div className="col-span-2 flex justify-end gap-4">
          <CreateTemplateButton />
        </div>
      </HorizontalFormBlockWrapper>

      {templates.isPending ? (
        <div className="flex h-[400px] w-full items-center justify-center">
          <LoadingSpinner />
        </div>
      ) : (
        <LessonTemplateTable
          loading={templates.isPending}
          data={store.templates}
          className="mt-9 @xs:col-span-full"
        />
      )}
    </div>
  );
}
