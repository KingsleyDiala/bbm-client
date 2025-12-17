'use client';

import LessonTemplateTable from '@/app/shared/stammdaten/lesson-templates-list/table';
import HorizontalFormBlockWrapper from '@/app/shared/stammdaten/horiozontal-block';
import { useQuery } from 'react-query';
import lessonTemplateApi from '@/data/api/fs-manager/stammdaten/lesson-template-api';
import toast from 'react-hot-toast';
import { LoadingSpinner } from '@/components/ui/file-upload/upload-zone';
import { QUERY_KEYS } from '@/config/query-config';
import useLessonTemplateStore from 'store/fs-manager/stammdaten/lesson-template-store';
import { CreateTemplateButton } from '@/app/(dashboard)/fs-manager/stammdaten/lesson-templates/create-edit/open-template-modal';
import { useCommonTranslation } from '@/hooks/use-translation';

export default function LessonTemplatesView() {
  const store = useLessonTemplateStore();
  const { t } = useCommonTranslation();

  // Fetch templates
  const templates = useQuery(
    QUERY_KEYS.LESSON_TEMPLATES,
    lessonTemplateApi.getAll,
    {
      onSuccess: (data) => {
        store.setTemplates(data.data.data);
      },
      onError: () => {
        toast.error(t('lessonTemplates.errors.loadFailed'));
      },
    }
  );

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

      {templates.isLoading ? (
        <div className="flex h-[400px] w-full items-center justify-center">
          <LoadingSpinner />
        </div>
      ) : (
        <LessonTemplateTable
          loading={templates.isLoading}
          data={store.templates}
          className="mt-9 @xs:col-span-full"
        />
      )}
    </div>
  );
}
