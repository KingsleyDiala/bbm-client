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
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import useTrainingCourseStore from 'store/fs-manager/course-planner';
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
        // Track lesson state to allow UI updates when attendance changes
        const [currentLesson, setCurrentLesson] = React.useState(lesson);
        const { showError, showWarning } = useFeedbackModal();

        // Fetch lesson-related data
        const { chapters, isLoadingChapters, instructors, students } =
          useLessonData(currentCourse);

        // Fetch lesson templates
        const { data: templatesData, isLoading: isLoadingTemplates } = useQuery(
          {
            queryKey: [QUERY_KEYS.LESSON_TEMPLATES],
            queryFn: lessonTemplateApi.getAll,
            staleTime: 5 * 60 * 1000, // 5 minutes
          }
        );

        const templates = (templatesData?.data as any)?.data || [];

        const methods = useForm<AddUpdateTrainingLessonInput>({
          resolver: zodResolver(createAddUpdateTrainingLessonSchema(tForm)),
          defaultValues: defaultValues,
          mode: 'all',
        });

        const onSubmit: SubmitHandler<AddUpdateTrainingLessonInput> = async (
          data
        ) => {
          const isUpdate = !!lesson;

          // Validation: Check if trying to remove a signed student
          if (isUpdate && currentLesson?.attendances) {
            const signedStudentIds = currentLesson.attendances
              .filter((attendance) => attendance.signature)
              .map((attendance) => attendance.student.id);

            const removedSignedStudents = signedStudentIds.filter(
              (id) => !data.students_id?.includes(id)
            );

            if (removedSignedStudents.length > 0) {
              openModal(
                <AlertComponent
                  cancelButton={{
                    onClick: () => closeModal(),
                    label: t('dialogs.buttons.close'),
                    variant: 'solid',
                    color: 'primary',
                  }}
                  description={t(
                    'dialogs.errors.cannotRemoveSignedStudents' as any
                  )}
                  title={t('dialogs.titles.cannotRemoveStudent' as any)}
                />,
                {}
              );
              return;
            }
          }

          // Branch mismatch warning: check instructor branch vs course branch
          if (data.instructor_id && currentCourse.branch) {
            const selectedInstructor = instructors.find(
              (i: { id: string }) => i.id === data.instructor_id
            );
            const instructorBranches: Array<{ id: string; name: string }> = selectedInstructor?.branches ?? [];
            const matchesCourse = instructorBranches.some(
              (b) => b.id === currentCourse.branch?.id
            );
            if (
              instructorBranches.length > 0 &&
              !matchesCourse
            ) {
              const warningMsg = `${t('branchWarnings.courseInstructorMismatch', {
                courseName: currentCourse.name,
                courseBranch: currentCourse.branch.name,
                instructorBranch: instructorBranches.map((b) => b.name).join(', '),
              })}\n\n${t('branchWarnings.confirmProceed')}`;
              const confirmed = await new Promise<boolean>((resolve) => {
                showWarning(warningMsg, {
                  title: t('branchWarnings.title'),
                  primaryButtonText: t('branchWarnings.proceedAnyway'),
                  secondaryButtonText: t('cancel'),
                  onPrimaryClick: () => resolve(true),
                  onSecondaryClick: () => resolve(false),
                });
              });
              if (!confirmed) return;
            }
          }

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
                showError(
                  isUpdate
                    ? t('lessons.lessonUpdateError')
                    : t('lessons.lessonCreateError'),
                  { title: t('error') }
                );
              }
            } else {
              showError(
                isUpdate
                  ? t('lessons.lessonUpdateError')
                  : t('lessons.lessonCreateError'),
                { title: t('error') }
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
          () => buildChapterOptions(chapters, currentCourse, currentLesson),
          [chapters, currentCourse, currentLesson]
        );

        const studentOptions = React.useMemo(
          () => buildStudentOptions(students, currentCourse),
          [students]
        );

        return (
          <LessonFormModalContent
            course={course}
            lesson={currentLesson}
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
            onAttendanceUpdate={(updatedAttendances) => {
              // Update local state to trigger immediate UI update
              if (currentLesson) {
                const updatedLesson = {
                  ...currentLesson,
                  attendances: updatedAttendances,
                };
                setCurrentLesson(updatedLesson);

                // Also update the course in the store for persistence
                const updatedCourse = {
                  ...currentCourse,
                  lessons: currentCourse.lessons?.map((l) =>
                    l.id === currentLesson.id ? updatedLesson : l
                  ),
                };
                courseStore.updateCourse(updatedCourse);
              }
              // Also invalidate queries for background sync
              queryClient.invalidateQueries({ queryKey: [QUERY_KEYS.COURSES] });
            }}
          />
        );
      };

      openModal(<ModalWrapper />, { size: '3xl' });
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
