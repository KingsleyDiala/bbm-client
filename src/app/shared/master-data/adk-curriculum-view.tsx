'use client';

import { PiPlusBold } from 'react-icons/pi';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import adkApi, { AdkCurriculumTopic, AdkTopicWithRatings } from '@/data/api/fs-manager/adk-api';
import HorizontalFormBlockWrapper from './horiozontal-block';
import AdkCurriculumTable from './adk-curriculum/table';
import ModalButton from '../modal-button';
import CreateUpdateAdkTopicForm from './modal/adk-curriculum/create-update-topic';
import { useStackedModal } from '../modal-views/modal-stack/use-modal-stack';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { useMemo } from 'react';

const ADK_QUERY_KEY = 'adk-curriculum';

export default function AdkCurriculumView() {
  const t = useTranslations('common');
  const { closeModal } = useStackedModal();
  const { showError } = useFeedbackModal();

  const { data, isPending, isError } = useQuery({
    queryKey: [ADK_QUERY_KEY],
    queryFn: async () => {
      const res = await adkApi.getCurriculum();
      return res.data;
    },
    retry: 1,
  });

  // Flatten grouped topics into a flat array for the table
  // API returns camelCase (AdkTopicWithRatings), table expects snake_case (AdkCurriculumTopic)
  const flatTopics = useMemo((): AdkCurriculumTopic[] => {
    if (!data) return [];
    return Object.values(data)
      .flat()
      .map((topic: AdkTopicWithRatings): AdkCurriculumTopic => ({
        id: topic.id,
        stage: topic.stage,
        topic_number: topic.topicNumber,
        name_de: topic.nameDe,
        name_en: topic.nameEn,
        description_de: topic.descriptionDe,
        description_en: topic.descriptionEn,
        is_official: topic.isOfficial,
        is_grundfahraufgabe: topic.isGrundfahraufgabe,
        applicable_classes: topic.applicableClasses,
        created_at: '',
        updated_at: '',
        deleted_at: null,
      }));
  }, [data]);

  if (isError) {
    showError(t('adk.curriculum.loadError'), { title: t('error') });
  }

  return (
    <div className="@container">
      <HorizontalFormBlockWrapper
        childrenWrapperClassName="gap-0 @lg:gap-0"
        title={t('adk.curriculum.title')}
        description={t('adk.curriculum.description')}
        titleClassName="text-xl font-semibold"
      >
        <div className="col-span-2 flex justify-end gap-4">
          <ModalButton
            title={t('adk.curriculum.addTopic')}
            label={t('adk.curriculum.addTopic')}
            modalClassName="max-w-[600px]"
            icon={<PiPlusBold className="me-1.5" />}
            color="primary"
            noPadding={false}
            view={<CreateUpdateAdkTopicForm onClose={closeModal} />}
          />
        </div>
      </HorizontalFormBlockWrapper>

      <AdkCurriculumTable
        isDataLoading={isPending}
        data={isError ? [] : flatTopics}
        className="mt-9 @xs:col-span-full"
      />
    </div>
  );
}
