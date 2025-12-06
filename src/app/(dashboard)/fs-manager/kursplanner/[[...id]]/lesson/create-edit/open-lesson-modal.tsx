'use client';

import { Button } from '@/components/ui/button';
import { TTrainingCourse } from '@/data/api/helper/fahrschule/course';
import { useTranslations } from 'next-intl';
import {
  AddUpdateTrainingLessonInput,
  createAddUpdateTrainingLessonSchema,
} from '@/utils/validators/create-update-lesson.schema';
import { zodResolver } from '@hookform/resolvers/zod';
import React from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { useCommonTranslation } from '@/hooks/use-translation';
import toast from 'react-hot-toast';
import { PiPlus } from 'react-icons/pi';
import { useQuery, useQueryClient } from 'react-query';
import useTrainingCourseStore from 'store/fs-manager/kursplanner';
import { parseISO } from 'date-fns';
import { isAxiosError } from 'axios';
import AlertComponent from '@/components/alert';
import { TLesson } from '@/data/api/helper/fahrschule/lesson';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { useLessonData } from './hooks/use-lesson-data';
import {
  buildInstructorOptions,
  buildStudentOptions,
  buildChapterOptions,
} from './utils/build-options';
import { handleLessonSubmit } from './utils/submit-handler';
import { LessonFormModalContent } from './lesson-form-modal-content';
import { QUERY_KEYS } from '@/config/query-config';
import lessonTemplateApi from '@/data/api/fs-manager/stammdaten/lesson-template-api';

interface OpenLessonModalOptions {
  course: TTrainingCourse;
  lesson?: TLesson;
}

// Hook to open lesson modal
export const useOpenLessonModal = () => {
  const { t } = useCommonTranslation();
  const tForm = useTranslations('forms');
  const { openModal, closeModal } = useStackedModal();
  const courseStore = useTrainingCourseStore();
  const queryClient = useQueryClient();

  const openLessonModal = React.useCallback(
    (options: OpenLessonModalOptions) => {
      const { course, lesson } = options;

      // Get current course from store
      const currentCourse =
        courseStore.courses.find((c) => c.id === course.id) || course;

      const defaultValues = lesson
        ? {
            chapter_id: lesson.chapters.map((x) => x.id),
            description: lesson.description || '',
            end: parseISO(lesson.end),
            instructor_id: lesson.instructor_id,
            start: parseISO(lesson.start),
            students_id: lesson.students.map((x) => x.id),
            date: parseISO(lesson.start),
          }
        : { date: new Date() };

      // Create a wrapper component that uses hooks
      const ModalWrapper = () => {
        // Fetch lesson-related data
        const { chapters, isLoadingChapters, instructors, students } =
          useLessonData(currentCourse);

        // Fetch lesson templates
        const { data: templatesData, isLoading: isLoadingTemplates } = useQuery(
          QUERY_KEYS.LESSON_TEMPLATES,
          lessonTemplateApi.getAll,
          {
            staleTime: 5 * 60 * 1000, // 5 minutes
          }
        );

        const templates = templatesData?.data?.data || [];

        const methods = useForm<AddUpdateTrainingLessonInput>({
          resolver: zodResolver(createAddUpdateTrainingLessonSchema(tForm)),
          defaultValues: defaultValues,
          mode: 'all',
        });

        const onSubmit: SubmitHandler<AddUpdateTrainingLessonInput> = async (
          data
        ) => {
          const isUpdate = !!lesson;

          try {
            const courseData = await handleLessonSubmit(data, {
              courseId: course.id,
              lesson: lesson,
              defaultValues,
              queryClient,
              onSuccess: () => {
                toast.success(
                  isUpdate
                    ? t('lessons.lessonUpdatedSuccess')
                    : t('lessons.lessonCreatedSuccess')
                );
                if (!isUpdate) methods.reset();
                closeModal();
              },
              onError: (error) => {
                throw error;
              },
            });

            // Validate course data before updating store
            if (courseData && typeof courseData === 'object') {
              courseStore.updateCourse(courseData);
            }
          } catch (error) {
            if (isAxiosError(error)) {
              const errorData = error.response?.data;
              // Handle API response with success: false structure
              if (errorData?.message) {
                openModal(
                  <AlertComponent
                    cancelButton={{
                      onClick: () => closeModal(),
                      label: t('dialogs.buttons.close'),
                      variant: 'solid',
                      color: 'primary',
                    }}
                    description={errorData.message}
                    title={
                      errorData.details?.title ||
                      (error.response?.status === 409
                        ? t('lessons.databaseConflict')
                        : t('dialogs.titles.error'))
                    }
                  />,
                  {}
                );
              } else {
                toast.error(
                  isUpdate
                    ? t('lessons.lessonUpdateError')
                    : t('lessons.lessonCreateError')
                );
              }
            } else {
              toast.error(
                isUpdate
                  ? t('lessons.lessonUpdateError')
                  : t('lessons.lessonCreateError')
              );
            }
          }
        };

        // Build options using extracted utilities
        const instructorOptions = React.useMemo(
          () => buildInstructorOptions(instructors),
          [instructors]
        );

        const chapterOptions = React.useMemo(
          () => buildChapterOptions(chapters, currentCourse, lesson),
          [chapters, currentCourse, lesson]
        );

        const studentOptions = React.useMemo(
          () => buildStudentOptions(students, currentCourse),
          [students]
        );

        return (
          <LessonFormModalContent
            course={course}
            lesson={lesson}
            methods={methods}
            instructorOptions={instructorOptions}
            studentOptions={studentOptions}
            chapterOptions={chapterOptions}
            isLoadingChapters={isLoadingChapters}
            templates={templates}
            isLoadingTemplates={isLoadingTemplates}
            onSubmit={() => methods.handleSubmit(onSubmit)()}
            onCancel={() => {
              closeModal();
              methods.reset();
            }}
            t={t}
          />
        );
      };

      openModal(<ModalWrapper />, { size: '2xl' });
    },
    [t, tForm, openModal, closeModal, courseStore, queryClient]
  );

  return openLessonModal;
};

// Optional: Button component for convenience
interface CreateLessonButtonProps {
  course: TTrainingCourse;
  lesson?: TLesson;
  buttonIcon?: React.ReactNode;
  children?: React.ReactNode;
}

export const CreateLessonButton: React.FC<CreateLessonButtonProps> = ({
  course,
  lesson,
  buttonIcon,
  children,
}) => {
  const { t } = useCommonTranslation();
  const openLessonModal = useOpenLessonModal();

  const handleClick = () => {
    openLessonModal({ course, lesson });
  };

  if (buttonIcon) {
    return (
      <div onClick={handleClick} className="inline-flex cursor-pointer">
        {buttonIcon}
      </div>
    );
  }

  if (children) {
    return <div onClick={handleClick}>{children}</div>;
  }

  return (
    <Button
      variant="solid"
      color={'primary'}
      className="z-20000 flex items-center justify-center gap-3"
      onClick={handleClick}
    >
      <PiPlus size={20} />
      {t('lessons.createLesson')}
    </Button>
  );
};

// For backward compatibility - will be removed
export default CreateLessonButton;
