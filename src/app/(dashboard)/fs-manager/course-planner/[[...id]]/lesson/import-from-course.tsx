'use client';

import React, { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { PiDownloadSimple, PiMagnifyingGlass, PiEye } from 'react-icons/pi';
import { useCommonTranslation } from '@/hooks/use-translation';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import { TTrainingCourse } from '@/data/api/helper/fahrschule/course';
import { Input } from '@/components/ui/input';
import { Text } from 'rizzui';
import { DateFormatUtils, SupportedLocale } from '@/utils/translation-helpers';
import { useLocale } from 'next-intl';
import AlertComponent from '@/components/alert';
import courseApi from '@/data/api/fs-manager/kursplanner-api';
import lessonApi from '@/data/api/fs-manager/lesson-api';
import toast from 'react-hot-toast';
import useTrainingCourseStore from 'store/fs-manager/course-planner';
import { LessonStatus } from '@/data/api/helper/fahrschule/lesson';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';
import { differenceInDays, addDays, parseISO } from 'date-fns';
import { Progressbar } from '@/components/ui/progressbar';
import { useMutation } from '@tanstack/react-query';
import { CourseDetailsModal } from '@/app/shared/course-planner/course-details-modal';

interface ImportLessonsDrawerProps {
  targetCourse: TTrainingCourse;
}

interface ImportModalContentProps {
  targetCourse: TTrainingCourse;
  closeModal: () => void;
}

const ImportModalContent: React.FC<ImportModalContentProps> = ({
  targetCourse,
  closeModal,
}) => {
  const { t } = useCommonTranslation();
  const { openModal, closeModal: closeConfirmModal } = useStackedModal();
  const locale = useLocale() as SupportedLocale;
  const courseStore = useTrainingCourseStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [progress, setProgress] = useState(0);
  const { showError } = useFeedbackModal();

  // Helper function to check if courses have matching classes
  const haveSameClasses = (
    course1: TTrainingCourse,
    course2: TTrainingCourse
  ): boolean => {
    if (!course1.classes || !course2.classes) return false;
    if (course1.classes.length !== course2.classes.length) return false;

    const course1ClassIds = course1.classes.map((c) => c.id).sort();
    const course2ClassIds = course2.classes.map((c) => c.id).sort();

    return course1ClassIds.every((id, index) => id === course2ClassIds[index]);
  };

  // Get all courses except the target course that have matching classes
  const availableCourses = useMemo(() => {
    return courseStore.courses.filter(
      (course) =>
        course.id !== targetCourse.id &&
        course.lessons &&
        course.lessons.length > 0 &&
        !course.archived_at &&
        !course.deleted_at &&
        haveSameClasses(course, targetCourse)
    );
  }, [courseStore.courses, targetCourse]);

  // Filter courses based on search term
  const filteredCourses = useMemo(() => {
    if (!searchTerm) return availableCourses;

    const searchLower = searchTerm.toLowerCase();
    return availableCourses.filter(
      (course) =>
        course.name.toLowerCase().includes(searchLower) ||
        course.description?.toLowerCase().includes(searchLower)
    );
  }, [availableCourses, searchTerm]);

  // Mutation for importing lessons
  const importMutation = useMutation({
    mutationFn: async (sourceCourse: TTrainingCourse) => {
      if (!sourceCourse.lessons || sourceCourse.lessons.length === 0) {
        throw new Error(t('lessons.noLessonsToImport') as string);
      }

      const lessonsToImport = sourceCourse.lessons.filter(
        (lesson) => lesson.status !== LessonStatus.ARCHIVED
      );

      if (lessonsToImport.length === 0) {
        throw new Error(t('lessons.noLessonsToImport') as string);
      }

      // Calculate date adjustment
      const sourceCourseStart = parseISO(sourceCourse.start_date);
      const targetCourseStart = parseISO(targetCourse.start_date);
      const daysDifference = differenceInDays(
        targetCourseStart,
        sourceCourseStart
      );

      let successCount = 0;
      const totalLessons = lessonsToImport.length;
      const failedLessons: number[] = [];

      // Import lessons one by one
      for (let i = 0; i < lessonsToImport.length; i++) {
        const sourceLesson = lessonsToImport[i];

        try {
          // Adjust dates to fit target course timeline
          const adjustedStart = addDays(
            parseISO(sourceLesson.start),
            daysDifference
          );
          const adjustedEnd = addDays(
            parseISO(sourceLesson.end),
            daysDifference
          );

          // Prepare lesson data
          const lessonData = {
            training_course_id: targetCourse.id,
            description: sourceLesson.description,
            start: adjustedStart.toISOString(),
            end: adjustedEnd.toISOString(),
            instructor_id: sourceLesson.instructor_id,
            status: LessonStatus.SCHEDULED,
            chapter_id: sourceLesson.chapters.map((chapter) => chapter.id),
          };

          await lessonApi.create(lessonData);
          successCount++;
        } catch (error) {
          console.error(`Failed to import lesson ${i + 1}:`, error);
          failedLessons.push(i + 1);
        } finally {
          // Update progress after each attempt (success or failure)
          const currentProgress = Math.round(((i + 1) / totalLessons) * 100);
          setProgress(currentProgress);
        }
      }

      // If no lessons were successfully imported, throw error
      if (successCount === 0) {
        throw new Error(
          (t('lessons.importError') as string) +
            ` (${failedLessons.length} failed)`
        );
      }

      // Refresh the target course only if there were successful imports
      if (successCount > 0) {
        const updatedCourse = await courseApi.getOne(targetCourse.id);
        if (updatedCourse.data?.data) {
          courseStore.updateCourse(updatedCourse.data.data);
        }
      }

      return { successCount, failedCount: failedLessons.length, totalLessons };
    },
    onSuccess: (data) => {
      setProgress(0);
      closeModal();

      // Show appropriate message based on results
      if (data.failedCount > 0) {
        toast.success(
          `${t('lessons.importSuccess', { count: data.successCount })} (${
            data.failedCount
          } failed)` as string
        );
      } else {
        toast.success(
          t('lessons.importSuccess', { count: data.successCount }) as string
        );
      }
    },
    onError: (error: unknown) => {
      console.error('Import error:', error);
      setProgress(0);
      const message = error instanceof Error ? error.message : undefined;
      showError(message || (t('lessons.importError') as string), {
        title: t('error'),
      });
    },
  });

  const handleImportClick = (sourceCourse: TTrainingCourse) => {
    const lessonsCount = sourceCourse.lessons?.length || 0;

    openModal(
      <AlertComponent
        title={t('lessons.importConfirmTitle') as string}
        description={
          t('lessons.importConfirmDescription', {
            count: lessonsCount,
            courseName: sourceCourse.name,
          }) as string
        }
        actionButton={{
          label: t('dialogs.buttons.continue') as string,
          color: 'primary',
          isLoading: importMutation.isPending,
          isDisabled: importMutation.isPending,
          onClick: () => {
            // Close confirmation modal immediately
            closeConfirmModal();
            // Start import
            importMutation.mutate(sourceCourse);
          },
        }}
        cancelButton={{
          label: t('dialogs.buttons.cancel') as string,
          onClick: () => closeConfirmModal(),
        }}
      />,
      {}
    );
  };

  const handleViewDetails = (course: TTrainingCourse) => {
    openModal(
      <CourseDetailsModal course={course} closeModal={closeConfirmModal} />,
      { size: '5xl' }
    );
  };

  return (
    <div className="w-full rounded-lg">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900">
          {t('lessons.importLessons') as string}
        </h2>
        <Text className="mt-1 text-sm text-gray-500">
          {t('lessons.selectCourseToImport') as string}
        </Text>
      </div>

      {/* Search Input */}
      <div className="mb-4">
        <Input
          type="text"
          placeholder={t('lessons.searchCourses') as string}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          prefix={<PiMagnifyingGlass className="h-4 w-4 text-gray-400" />}
          clearable
          color="primary"
          onClear={() => setSearchTerm('')}
        />
      </div>

      {/* Progress Bar (shown during import) */}
      {importMutation.isPending && (
        <div className="mb-4">
          <div className="mb-2 flex items-center justify-between">
            <Text className="text-sm font-medium text-gray-700">
              {t('lessons.importingLessons') as string}
            </Text>
            <Text className="text-sm text-gray-600">{progress}%</Text>
          </div>
          <Progressbar value={progress} color="primary" />
        </div>
      )}

      {/* Course List */}
      <div className="h-[500px] space-y-3 overflow-y-auto">
        {filteredCourses.length === 0 ? (
          <div className="rounded-lg border border-gray-200 p-8 text-center">
            {searchTerm ? (
              <Text className="text-gray-500">
                {t('emptyStates.noResultsFound') as string}
              </Text>
            ) : availableCourses.length === 0 ? (
              <div>
                <Text className="mb-2 text-gray-500">
                  {t('lessons.noCompatibleCourses') as string}
                </Text>
                <Text className="text-xs text-gray-600">
                  {t('lessons.requiredClasses') as string}:{' '}
                  <span className="font-medium">
                    {targetCourse.classes.map((c) => c.name).join(', ')}
                  </span>
                </Text>
              </div>
            ) : (
              <Text className="text-gray-500">
                {t('lessons.noLessonsToImport') as string}
              </Text>
            )}
          </div>
        ) : (
          filteredCourses.map((course) => (
            <div
              key={course.id}
              className="flex items-center justify-between rounded-lg border border-gray-200 p-4 hover:border-primary hover:bg-gray-50"
            >
              <div className="flex-1">
                <h3 className="font-medium text-gray-900">{course.name}</h3>
                <div className="mt-1 flex items-center gap-4 text-sm text-gray-500">
                  <span>
                    {DateFormatUtils.formatDate(
                      course.start_date,
                      'd MMM yyyy',
                      locale
                    )}{' '}
                    -{' '}
                    {DateFormatUtils.formatDate(
                      course.end_date,
                      'd MMM yyyy',
                      locale
                    )}
                  </span>
                  <span>•</span>
                  <span>
                    {
                      t('lessons.lessonsFound', {
                        count: course.lessons?.length || 0,
                      }) as string
                    }
                  </span>
                </div>
                {course.classes && course.classes.length > 0 && (
                  <div className="mt-2 flex items-center gap-1.5 text-xs text-gray-600">
                    <span className="font-medium">
                      {t('lessons.classes') as string}:
                    </span>
                    <span>{course.classes.map((c) => c.name).join(', ')}</span>
                  </div>
                )}
              </div>
              <div className="ml-4 flex gap-2">
                <Button
                  onClick={() => handleViewDetails(course)}
                  disabled={importMutation.isPending}
                  variant="outline"
                >
                  <PiEye className="h-5 w-5" />
                </Button>
                <Button
                  onClick={() => handleImportClick(course)}
                  disabled={importMutation.isPending}
                  color="primary"
                >
                  <PiDownloadSimple className="mr-1.5 h-5 w-5" />
                  {t('import') as string}
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer */}
      <div className="mt-6 flex justify-end gap-3 border-t border-gray-200 pt-4">
        <Button variant="outline" onClick={() => closeModal()}>
          {t('close')}
        </Button>
      </div>
    </div>
  );
};

const ImportLessonsDrawer: React.FC<ImportLessonsDrawerProps> = ({
  targetCourse,
}) => {
  const { t } = useCommonTranslation();
  const { openModal, closeModal } = useStackedModal();

  const openImportModal = () => {
    openModal(
      <ImportModalContent
        targetCourse={targetCourse}
        closeModal={closeModal}
      />,
      { size: '5xl' }
    );
  };

  return (
    <Button variant="outline" onClick={openImportModal} className="">
      <PiDownloadSimple className="mr-1.5 h-[18px] w-[18px]" />
      {t('import') as string}
    </Button>
  );
};

export default ImportLessonsDrawer;
