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
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { useQueryClient } from '@tanstack/react-query';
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

interface CreateUpdateLessonDrawerProps {
  course: TTrainingCourse;
  lesson?: TLesson;
  isOpen?: boolean;
  buttonIcon?: React.ReactNode;
}
const CreateUpdateLessonDrawer: React.FC<CreateUpdateLessonDrawerProps> = (
  props
) => {
  const { t } = useCommonTranslation();
  const tForm = useTranslations('forms');
  const { openModal, closeModal } = useStackedModal();
  const courseStore = useTrainingCourseStore();
  const queryClient = useQueryClient();
  const { showError } = useFeedbackModal();

  // Always use the latest course data from the store to ensure chapter filtering works correctly
  const currentCourse = React.useMemo(() => {
    return (
      courseStore.courses.find((c) => c.id === props.course.id) || props.course
    );
  }, [courseStore.courses, props.course.id, props.course]);

  const defaultValues = props.lesson
    ? {
        chapter_id: props.lesson.chapters.map((x) => x.id),
        description: props.lesson.description || '',
        end: parseISO(props.lesson.end),
        instructor_id: props.lesson.instructor_id,
        start: parseISO(props.lesson.start),
        students_id: props.lesson.students.map((x) => x.id),
        date: parseISO(props.lesson.start),
      }
    : { date: new Date() };

  // Fetch lesson-related data
  const {
    chapters,
    isLoadingChapters,
    instructors,
    students,
    templates,
    isLoadingTemplates,
  } = useLessonData(currentCourse);

  const methods = useForm<AddUpdateTrainingLessonInput>({
    resolver: zodResolver(createAddUpdateTrainingLessonSchema(tForm)),
    defaultValues: defaultValues,
    mode: 'all',
  });

  const onSubmit: SubmitHandler<AddUpdateTrainingLessonInput> = async (
    data
  ) => {
    const isUpdate = !!props.lesson;

    // Validation: Check if trying to remove a signed student
    if (isUpdate && props.lesson?.attendances) {
      const signedStudentIds = props.lesson.attendances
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
            description={t('dialogs.errors.cannotRemoveSignedStudents' as any)}
            title={t('dialogs.titles.cannotRemoveStudent' as any)}
          />,
          {}
        );
        return;
      }
    }

    try {
      const courseData = await handleLessonSubmit(data, {
        courseId: props.course.id,
        lesson: props.lesson,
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
    () => buildChapterOptions(chapters, currentCourse, props.lesson),
    [chapters, props.lesson, currentCourse]
  );

  const studentOptions = React.useMemo(
    () => buildStudentOptions(students, currentCourse),
    [students, currentCourse]
  );

  const handleOpenLessonModal = () => {
    // Create a wrapper component to manage lesson state updates
    const ModalWrapper = () => {
      const [currentLesson, setCurrentLesson] = React.useState(props.lesson);

      return (
        <LessonFormModalContent
          course={props.course}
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

    openModal(<ModalWrapper />, { size: '2xl' });
  };

  return (
    <>
      {props.buttonIcon ? (
        <div
          onClick={handleOpenLessonModal}
          className="inline-flex cursor-pointer"
        >
          {props.buttonIcon}
        </div>
      ) : (
        <Button
          variant="solid"
          color={'primary'}
          className="z-20000 flex items-center justify-center gap-3"
          onClick={handleOpenLessonModal}
        >
          <PiPlus size={20} />
          {t('lessons.createLesson')}
        </Button>
      )}
    </>
  );
};

export default CreateUpdateLessonDrawer;
