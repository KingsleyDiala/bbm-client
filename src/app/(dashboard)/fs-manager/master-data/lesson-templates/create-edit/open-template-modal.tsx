'use client';

import { Button } from '@/components/ui/button';
import { TLessonTemplate } from '@/data/api/helper/fahrschule/lesson-template';
import {
  CreateUpdateLessonTemplateInput,
  createUpdateLessonTemplateSchema,
} from '@/utils/validators/create-update-lesson-template.schema';
import { zodResolver } from '@hookform/resolvers/zod';
import React from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import { PiPlus } from 'react-icons/pi';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import AlertComponent from '@/components/alert';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import lessonTemplateApi from '@/data/api/fs-manager/stammdaten/lesson-template-api';
import useLessonTemplateStore from 'store/fs-manager/master-data/lesson-template-store';
import { TemplateFormModalContent } from './template-form-modal-content';
import courseApi from '@/data/api/fs-manager/kursplanner-api';
import instructorApi from '@/data/api/fs-manager/instructor-api';
import { QUERY_KEYS } from '@/config/query-config';
import useInstructorStore from 'store/fs-manager/instructors';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useTranslations } from 'next-intl';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

interface OpenTemplateModalOptions {
  template?: TLessonTemplate;
}

export const useOpenTemplateModal = () => {
  const { openModal, closeModal } = useStackedModal();
  const templateStore = useLessonTemplateStore();
  const instructorStore = useInstructorStore();
  const queryClient = useQueryClient();
  const { t } = useCommonTranslation();
  const tForm = useTranslations('forms');
  const { showError } = useFeedbackModal();

  const openTemplateModal = React.useCallback(
    (options: OpenTemplateModalOptions = {}) => {
      const { template } = options;

      const defaultValues: CreateUpdateLessonTemplateInput = template
        ? {
            name: template.name,
            description: template.description || '',
            duration_minutes: template.duration_minutes,
            chapter_ids: template.chapters?.map((ch) => ch.id) || [],
            instructor_id: template.instructor_id || undefined,
          }
        : {
            name: '',
            description: '',
            duration_minutes: 90,
            chapter_ids: [],
            instructor_id: undefined,
          };

      const ModalWrapper = () => {
        const [chapters, setChapters] = React.useState<any[]>([]);

        const methods = useForm<CreateUpdateLessonTemplateInput>({
          resolver: zodResolver(createUpdateLessonTemplateSchema(tForm)),
          defaultValues: defaultValues,
          mode: 'all',
        });

        // Fetch instructors
        const instructorsQuery = useQuery({
          queryKey: [QUERY_KEYS.INSTRUCTORS],
          queryFn: instructorApi.getAll,
          refetchOnMount: true,
          enabled: !!!instructorStore.instructors.length,
        });

        // Handle instructors success (v5 pattern)
        React.useEffect(() => {
          if (instructorsQuery.data) {
            instructorStore.setInstructor(instructorsQuery.data.data);
          }
        }, [instructorsQuery.data]);

        // Handle instructors error (v5 pattern)
        React.useEffect(() => {
          if (instructorsQuery.error) {
            showError(t('lessonTemplates.errors.loadInstructors'), {
              title: t('error'),
            });
          }
        }, [instructorsQuery.error]);

        // Fetch chapters
        const chaptersQuery = useQuery({
          queryKey: [QUERY_KEYS.CHAPTERS],
          queryFn: () => courseApi.getLessonChapters({}),
          refetchOnMount: 'always' as const,
          staleTime: 0,
        });

        // Handle chapters success (v5 pattern)
        React.useEffect(() => {
          if (chaptersQuery.data) {
            setChapters(chaptersQuery.data.data.data);
          }
        }, [chaptersQuery.data]);

        const instructorOptions = React.useMemo(() => {
          return instructorStore.instructors
            .filter((i) => i.status === 'ACTIVE')
            .map((instructor) => ({
              name: `${instructor.first_name} ${instructor.last_name}`,
              id: instructor.id,
              value: instructor.id,
              email: instructor.email,
              avatar: instructor.image?.url || '',
            }));
        }, [instructorStore.instructors]);

        const chapterOptions = React.useMemo(() => {
          return chapters.map((chapter) => {
            // Format class names for display (comma-separated list)
            const classNames = Array.isArray(chapter.classes)
              ? chapter.classes.map((c: any) => c.name).join(', ')
              : '';
            return {
              name: chapter.name,
              id: chapter.id,
              description: chapter.description
                ? `${chapter.description} - ${classNames}`
                : classNames,
              value: chapter.id,
            };
          });
        }, [chapters]);

        const onSubmit: SubmitHandler<CreateUpdateLessonTemplateInput> = async (
          data
        ) => {
          const isUpdate = !!template;

          try {
            // Clean payload - remove empty strings
            const payload: any = {
              name: data.name,
              duration_minutes: data.duration_minutes,
              description: data.description || undefined,
              chapter_ids: data.chapter_ids?.length ? data.chapter_ids : [],
              instructor_id: data.instructor_id || undefined,
            };

            if (isUpdate && template) {
              // Update template
              const response = await lessonTemplateApi.update(
                template.id,
                payload
              );
              templateStore.updateTemplate(response.data.data);
              toast.success(t('lessonTemplates.success.updated'));
            } else {
              // Create template
              const response = await lessonTemplateApi.create(payload);
              templateStore.addTemplate(response.data.data);
              toast.success(t('lessonTemplates.success.created'));
              methods.reset();
            }

            // Invalidate queries
            queryClient.invalidateQueries({
              queryKey: [QUERY_KEYS.LESSON_TEMPLATES],
            });
            closeModal();
          } catch (error) {
            console.error('Template submission error:', error);

            if (isAxiosError(error) && error.response?.status === 409) {
              const errData = error.response?.data as any;
              toast.custom((toastProps) => (
                <AlertComponent
                  {...toastProps}
                  description={errData.message ?? ''}
                  title={
                    errData.details?.title ||
                    t('lessonTemplates.errors.conflictError')
                  }
                />
              ));
            } else {
              showError(t('lessonTemplates.errors.updateFailed'), {
                title: t('error'),
              });
            }
          }
        };

        const handleCancel = () => {
          methods.reset();
          closeModal();
        };

        return (
          <div className="m-auto w-full">
            <form onSubmit={methods.handleSubmit(onSubmit)}>
              <TemplateFormModalContent
                template={template}
                methods={methods}
                instructorOptions={instructorOptions}
                chapterOptions={chapterOptions}
                isLoadingChapters={chaptersQuery.isLoading}
                onCancel={handleCancel}
              />
            </form>
          </div>
        );
      };

      openModal(<ModalWrapper />, {
        className: 'max-w-[750px]',
      });
    },
    [openModal, closeModal, templateStore, queryClient, t, tForm]
  );

  return openTemplateModal;
};

// Convenience component for creating templates
export const CreateTemplateButton: React.FC = () => {
  const openTemplateModal = useOpenTemplateModal();
  const { t } = useCommonTranslation();

  return (
    <Button
      onClick={() => openTemplateModal()}
      color="primary"
      className="w-full @lg:w-auto"
    >
      <PiPlus className="me-1.5 h-[17px] w-[17px]" />
      {t('lessonTemplates.createNew')}
    </Button>
  );
};
